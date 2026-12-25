import { Link } from "react-router";
import ScoreCircle from "../components/ScoreCircle";
import { usePuterStore } from "../lib/puter";
import { useEffect, useRef, useState } from "react";
import { clearResumePreview, loadResumePreview } from "../lib/resume-preview";

function ResumeCard({
  resume: { id, createdAt, companyName, jobTitle, imagePath, feedback },
}: {
  resume: Resume;
}) {
  const { fs } = usePuterStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [imageStatus, setImageStatus] = useState<
    "loading" | "loaded" | "error"
  >("loading");
  const submittedAt = createdAt ? new Date(createdAt) : null;
  const hasSubmittedAt = submittedAt && Number.isFinite(submittedAt.getTime());

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    if (!("IntersectionObserver" in window)) {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" },
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isNearViewport) return;

    let cancelled = false;
    let objectUrl = "";

    const loadImage = async () => {
      setImageUrl("");
      setImageStatus("loading");

      try {
        const imageBlob = await loadResumePreview(imagePath, fs.read);
        if (cancelled) return;
        if (!imageBlob) {
          setImageStatus("error");
          return;
        }

        objectUrl = URL.createObjectURL(imageBlob);
        setImageUrl(objectUrl);
      } catch {
        if (!cancelled) setImageStatus("error");
      }
    };

    void loadImage();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fs.read, imagePath, isNearViewport, retryCount]);

  return (
    <div
      ref={cardRef}
      className='resume-card relative animate-in fade-in duration-100'
    >
      <Link
        to={`/resume/${encodeURIComponent(id)}`}
        className='flex min-h-0 flex-1 flex-col gap-4'
      >
        <div className='resume-card-header'>
          <div className='flex flex-col gap-2'>
            {companyName && (
              <h2 className='text-dark-blue-100 text-xl font-semibold sm:text-2xl tracking-[-2%] ml-0.5 sm:ml-1'>
                {companyName}
              </h2>
            )}
            {jobTitle && (
              <h3 className='text-sm sm:text-lg text-dark-200'>{jobTitle}</h3>
            )}
            <p className='text-xs text-dark-200 sm:text-sm'>
              {hasSubmittedAt ? (
                <time dateTime={createdAt}>
                  Submitted {submittedAt.toLocaleString()}
                </time>
              ) : (
                "Submission date unavailable"
              )}
            </p>
            <p
              className='inline-flex w-fit items-center gap-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface-background)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]'
              aria-label={`ATS score: ${feedback.ATS.score} out of 100`}
            >
              <span>ATS score</span>
              <span>{feedback.ATS.score}/100</span>
            </p>
          </div>
          <div className='shrink-0'>
            <ScoreCircle score={feedback.overallScore} />
          </div>
        </div>
        <div className='relative flex-1 min-h-0 w-full gradient-border overflow-hidden'>
          {imageUrl && (
            <img
              className={`block w-full h-full object-cover object-top ${imageStatus === "loaded" ? "" : "opacity-0"}`}
              src={imageUrl}
              alt={`${companyName}/${jobTitle} resume`}
              onLoad={() => setImageStatus("loaded")}
              onError={() => {
                clearResumePreview(imagePath);
                setImageStatus("error");
              }}
            />
          )}
          {imageStatus === "loading" && (
            <div
              className='absolute inset-0 flex items-center justify-center'
              role='status'
            >
              <img
                src='/images/resume-scan.gif'
                alt='Loading resume preview'
                className='h-full w-full object-contain'
              />
            </div>
          )}
          {imageStatus === "error" && (
            <div
              className='absolute inset-0 flex items-center justify-center text-sm text-dark-200'
              role='status'
            >
              Resume preview unavailable
            </div>
          )}
        </div>
      </Link>
      {imageStatus === "error" && (
        <button
          type='button'
          className='absolute bottom-8 left-1/2 z-10 -translate-x-1/2 rounded-md border border-[var(--surface-border)] bg-[var(--surface-background)] px-3 py-1 text-sm font-medium text-[var(--brand-primary)] shadow'
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Retry preview
        </button>
      )}
    </div>
  );
}

export default ResumeCard;
