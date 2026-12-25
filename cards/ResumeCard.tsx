import ScoreCircle from "../components/ScoreCircle";
import { usePuterStore } from "../lib/puter";
import { useEffect, useRef, useState } from "react";
import { clearResumePreview, loadResumePreview } from "../lib/resume-preview";

function ResumeCard({
  resume: { id, companyName, jobTitle, imagePath, resumePath, feedback },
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

  async function handleOpenResume(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();

    const pdfWindow = window.open("", "_blank");
    if (!pdfWindow) {
      window.location.assign(`/resume/${encodeURIComponent(id)}`);
      return;
    }

    pdfWindow.document.title = "Loading resume PDF...";
    pdfWindow.document.body.textContent = "Loading resume PDF...";

    try {
      const resumeBlob = await fs.read(resumePath);
      if (!resumeBlob) throw new Error("Resume PDF is unavailable");

      const pdfUrl = URL.createObjectURL(
        new Blob([resumeBlob], { type: "application/pdf" }),
      );
      window.addEventListener("pagehide", () => URL.revokeObjectURL(pdfUrl), {
        once: true,
      });
      pdfWindow.location.href = pdfUrl;
    } catch {
      pdfWindow.document.body.textContent = "Unable to open this resume PDF.";
    }
  }

  return (
    <div
      ref={cardRef}
      className='resume-card relative animate-in fade-in duration-100'
    >
      <a
        href={`/resume/${encodeURIComponent(id)}`}
        onClick={(event) => void handleOpenResume(event)}
        className='flex min-h-0 flex-1 flex-col gap-4'
      >
        <div className='resume-card-header'>
          <div className='flex flex-col gap-2'>
            {companyName && (
              <h2 className='text-dark-blue-100 text-xl font-semibold sm:text-3xl tracking-[-2%] ml-0.5 sm:ml-1'>
                {companyName}
              </h2>
            )}
            {jobTitle && (
              <h3 className='text-sm sm:text-xl text-dark-200'>{jobTitle}</h3>
            )}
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
      </a>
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
