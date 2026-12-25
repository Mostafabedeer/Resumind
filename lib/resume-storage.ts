export const MAX_RESUME_SUBMISSIONS = 5;

type ResumeList = (
  pattern: string,
  returnValues?: boolean,
) => Promise<string[] | KVItem[] | undefined>;
type ResumeFileDelete = (path: string) => Promise<void>;
type ResumeRecordDelete = (key: string) => Promise<boolean | undefined>;

export async function listStoredResumes(list: ResumeList): Promise<Resume[]> {
  const records = await list("resume:*", true);
  if (!Array.isArray(records)) {
    throw new Error("Could not load saved resume submissions from Puter.");
  }

  return records.flatMap((record) => {
    if (typeof record === "string") return [];

    try {
      const resume = JSON.parse(record.value) as Partial<Resume>;
      return typeof resume.id === "string" ? [resume as Resume] : [];
    } catch {
      return [];
    }
  });
}

export function sortResumesNewestFirst(resumes: Resume[]): Resume[] {
  return [...resumes].sort((a, b) => {
    const dateDifference = getSubmissionTime(b) - getSubmissionTime(a);
    return dateDifference || a.id.localeCompare(b.id);
  });
}

export function hasCompletedFeedback(resume: Resume): boolean {
  return Boolean(
    resume.feedback &&
      typeof resume.feedback === "object" &&
      typeof resume.feedback.overallScore === "number",
  );
}

export async function deleteStoredResume(
  resume: Resume,
  deleteFile: ResumeFileDelete,
  deleteRecord: ResumeRecordDelete,
): Promise<void> {
  const paths = [...new Set([resume.resumePath, resume.imagePath])].filter(
    (path): path is string => typeof path === "string" && path.length > 0,
  );
  let fileDeleteFailed = false;

  for (const path of paths) {
    try {
      await deleteFile(path);
    } catch (error) {
      if (isMissingStoredFileError(error)) continue;

      fileDeleteFailed = true;
      console.error(`Failed to delete stored resume file ${path}:`, error);
    }
  }

  if (fileDeleteFailed) {
    throw new Error(`Could not remove all files for resume ${resume.id}.`);
  }

  const deleted = await deleteRecord(`resume:${resume.id}`);
  if (deleted !== true) {
    throw new Error(`Could not remove the saved record for resume ${resume.id}.`);
  }
}

export async function clearStoredResumes(
  list: ResumeList,
  deleteFile: ResumeFileDelete,
  deleteRecord: ResumeRecordDelete,
): Promise<{ deletedCount: number; failedResumes: Resume[] }> {
  const resumes = await listStoredResumes(list);
  const failedResumes: Resume[] = [];
  let deletedCount = 0;

  for (const resume of resumes) {
    try {
      await deleteStoredResume(resume, deleteFile, deleteRecord);
      deletedCount += 1;
    } catch (error) {
      console.error(`Failed to clear stored resume ${resume.id}:`, error);
      failedResumes.push(resume);
    }
  }

  return { deletedCount, failedResumes };
}

export async function keepLatestResumes(
  resumes: Resume[],
  deleteFile: ResumeFileDelete,
  deleteRecord: ResumeRecordDelete,
): Promise<Resume[]> {
  const ordered = sortResumesNewestFirst(resumes);
  const completedResumes = ordered.filter(hasCompletedFeedback);
  const incompleteResumes = ordered.filter(
    (resume) => !hasCompletedFeedback(resume),
  );
  const olderResumes = [
    ...incompleteResumes,
    ...completedResumes.slice(MAX_RESUME_SUBMISSIONS),
  ];

  for (const resume of olderResumes) {
    await deleteStoredResume(resume, deleteFile, deleteRecord);
  }

  return completedResumes.slice(0, MAX_RESUME_SUBMISSIONS);
}

export function isStorageQuotaError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : String(error);

  return /quota|storage.{0,30}(?:full|limit|space)|(?:not enough|insufficient).{0,20}storage|no space left/i.test(
    message,
  );
}

function getSubmissionTime(resume: Resume): number {
  if (!resume.createdAt) return 0;
  const timestamp = Date.parse(resume.createdAt);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function isMissingStoredFileError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const code = "code" in error ? String(error.code) : "";
  const message = "message" in error ? String(error.message) : "";

  return (
    code === "subject_does_not_exist" ||
    /(?:file|directory).{0,30}(?:not found|does not exist)|(?:not found|does not exist).{0,30}(?:file|directory)/i.test(
      message,
    )
  );
}