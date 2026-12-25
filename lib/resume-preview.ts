type PreviewReader = (path: string) => Promise<Blob | undefined>;

const MAX_CONCURRENT_READS = 2;
const MAX_RATE_LIMIT_RETRIES = 3;
const MAX_RETRY_AFTER_MS = 30_000;
const MAX_CACHED_PREVIEWS = 50;
const activeWaiters: Array<() => void> = [];
const inFlightReads = new Map<string, Promise<Blob | undefined>>();
const previewCache = new Map<string, Blob>();
let activeReads = 0;

async function acquireReadSlot() {
  if (activeReads < MAX_CONCURRENT_READS) {
    activeReads += 1;
    return;
  }

  await new Promise<void>((resolve) => activeWaiters.push(resolve));
}

function releaseReadSlot() {
  const nextWaiter = activeWaiters.shift();
  if (nextWaiter) {
    nextWaiter();
  } else {
    activeReads -= 1;
  }
}

async function readWithLimit(reader: PreviewReader, path: string) {
  await acquireReadSlot();
  try {
    return await reader(path);
  } finally {
    releaseReadSlot();
  }
}

function getErrorDetails(error: unknown) {
  const details: Record<string, unknown>[] = [];
  const pending: unknown[] = [error];

  while (pending.length > 0 && details.length < 6) {
    const current = pending.shift();
    if (!current || typeof current !== "object") continue;

    const record = current as Record<string, unknown>;
    details.push(record);
    pending.push(record.response, record.cause, record.error, record.data);
  }

  return details;
}

function isRateLimitError(error: unknown) {
  const details = getErrorDetails(error);
  const statusCodes = details.flatMap((detail) => [
    detail.status,
    detail.statusCode,
    detail.code,
  ]);
  const messages = [
    ...(typeof error === "string" ? [error] : []),
    ...details.flatMap((detail) => [
      detail.message,
      detail.code,
      detail.name,
      detail.error,
      detail.data,
    ]),
  ];

  return (
    statusCodes.some((code) => String(code) === "429") ||
    messages
      .filter((value): value is string => typeof value === "string")
      .some((value) => /429|too[-_ ]many[-_ ]requests|rate.?limit/i.test(value))
  );
}

function parseRetryAfter(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return Math.min(value * 1000, MAX_RETRY_AFTER_MS);
  }
  if (typeof value !== "string") return undefined;

  const seconds = Number(value);
  if (value.trim() !== "" && Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, MAX_RETRY_AFTER_MS);
  }

  const date = Date.parse(value);
  return Number.isNaN(date)
    ? undefined
    : Math.min(Math.max(0, date - Date.now()), MAX_RETRY_AFTER_MS);
}

function getRetryAfterMs(error: unknown) {
  for (const detail of getErrorDetails(error)) {
    const directValue = parseRetryAfter(detail.retryAfter ?? detail.retry_after);
    if (directValue !== undefined) return directValue;

    const response = detail.response;
    const headers =
      detail.headers ??
      (response && typeof response === "object"
        ? (response as Record<string, unknown>).headers
        : undefined);
    if (headers && typeof headers === "object" && "get" in headers) {
      const getHeader = (headers as { get?: (name: string) => unknown }).get;
      if (typeof getHeader === "function") {
        const headerValue = parseRetryAfter(getHeader.call(headers, "Retry-After"));
        if (headerValue !== undefined) return headerValue;
      }
    }
  }

  return undefined;
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
}

async function readWithRateLimitRetry(reader: PreviewReader, path: string) {
  for (let retry = 0; ; retry += 1) {
    try {
      return await readWithLimit(reader, path);
    } catch (error) {
      if (!isRateLimitError(error) || retry >= MAX_RATE_LIMIT_RETRIES) {
        throw error;
      }

      const retryAfter = getRetryAfterMs(error);
      const backoff = Math.min(500 * 2 ** retry, 4_000);
      const delay =
        retryAfter ?? Math.round(backoff * (0.75 + Math.random() * 0.5));
      await wait(delay);
    }
  }
}

export function loadResumePreview(path: string, reader: PreviewReader) {
  const cachedPreview = previewCache.get(path);
  if (cachedPreview) {
    previewCache.delete(path);
    previewCache.set(path, cachedPreview);
    return Promise.resolve(cachedPreview);
  }

  const existingRead = inFlightReads.get(path);
  if (existingRead) return existingRead;

  const read = readWithRateLimitRetry(reader, path)
    .then((preview) => {
      if (!preview) return undefined;

      previewCache.set(path, preview);
      if (previewCache.size > MAX_CACHED_PREVIEWS) {
        const oldestPath = previewCache.keys().next().value;
        if (oldestPath) previewCache.delete(oldestPath);
      }
      return preview;
    })
    .finally(() => inFlightReads.delete(path));

  inFlightReads.set(path, read);
  return read;
}

export function clearResumePreview(path: string) {
  previewCache.delete(path);
}