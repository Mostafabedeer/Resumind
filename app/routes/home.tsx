import { useEffect, useState } from "react";
import ResumeCard from "../../cards/ResumeCard";
import Navbar from "../../components/Navbar";
import type { Route } from "./+types/home";
import { usePuterStore } from "../../lib/puter";
import { Link, useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";
import {
  hasCompletedFeedback,
  clearStoredResumes,
  keepLatestResumes,
  listStoredResumes,
  MAX_RESUME_SUBMISSIONS,
  sortResumesNewestFirst,
} from "../../lib/resume-storage";

export function meta({}: Route.MetaArgs) {
  return createSeoMeta({
    title: "Your Resume Reviews | Rolefit",
    description:
      "Keep your resume reviews organized and revisit role-specific match scores and actionable AI feedback.",
    noIndex: true,
  });
}

export default function Home() {
  const { auth, fs, kv } = usePuterStore();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingReusmes, setLoadingResumes] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isClearingResumes, setIsClearingResumes] = useState(false);
  const [clearMessage, setClearMessage] = useState("");
  const [clearError, setClearError] = useState("");
  const navigate = useNavigate();

  const handleClearResumes = async () => {
    const confirmed = window.confirm(
      "Permanently delete all resume submissions saved by Rolefit in your Puter account, including their PDF and preview files? Unrelated Puter files will not be deleted.",
    );
    if (!confirmed) return;

    setIsClearingResumes(true);
    setClearMessage("");
    setClearError("");

    try {
      const { deletedCount, failedResumes } = await clearStoredResumes(
        kv.list,
        fs.delete,
        kv.delete,
      );
      const remainingResumes = sortResumesNewestFirst(
        failedResumes.filter(hasCompletedFeedback),
      ).slice(0, MAX_RESUME_SUBMISSIONS);

      setResumes(remainingResumes);
      if (failedResumes.length > 0) {
        setClearError(
          `Could not delete ${failedResumes.length} submission${failedResumes.length === 1 ? "" : "s"}. You can try clearing again.`,
        );
      } else {
        setClearMessage(
          `Cleared ${deletedCount} resume submission${deletedCount === 1 ? "" : "s"} from Puter storage.`,
        );
      }
    } catch (error) {
      console.error("Failed to clear resume submissions:", error);
      setClearError(
        "Could not load or clear your resume submissions from Puter. Please try again.",
      );
    } finally {
      setIsClearingResumes(false);
    }
  };

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate("/auth?next=%2Fdashboard");
    }
  }, [auth.isAuthenticated, navigate]);

  useEffect(() => {
    let cancelled = false;

    const fetchResumes = async () => {
      setLoadingResumes(true);

      try {
        const storedResumes = await listStoredResumes(kv.list);
        const newestResumes = sortResumesNewestFirst(storedResumes);
        const completedResumes = newestResumes.filter(hasCompletedFeedback);
        let visibleResumes = completedResumes.slice(
          0,
          MAX_RESUME_SUBMISSIONS,
        );

        try {
          visibleResumes = await keepLatestResumes(
            storedResumes,
            fs.delete,
            kv.delete,
          );
        } catch (error) {
          console.error("Failed to enforce resume storage limit:", error);
        }

        if (!cancelled) {
          setResumes(visibleResumes);
        }
      } catch (error) {
        console.error("Failed to load saved resume submissions:", error);
        if (!cancelled) {
          setLoadError("Could not load your saved resume submissions.");
        }
      } finally {
        if (!cancelled) setLoadingResumes(false);
      }
    };

    void fetchResumes();
    return () => {
      cancelled = true;
    };
  }, [fs.delete, kv.delete, kv.list]);

  return (
    <div className='page-background min-h-dvh py-3'>
      <div className='page-container '>
        <Navbar />
        <section className='main-section'>
          <div className='page-heading py-5 sm:py-12 md:py-16'>
            <h1 className='capitalize'>
              track your applications & resume ratings
            </h1>
            <h2>Review your submissions and check AI-powered feedback.</h2>
          </div>
        </section>
        <p
          className='mb-6 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-background)] p-4 text-sm text-dark-200'
          role='note'
        >
          This dashboard shows up to your {MAX_RESUME_SUBMISSIONS} newest
          completed resume submissions. Older reviews are automatically removed
          from Puter storage to help manage space.
        </p>
        <div className='mb-6 flex flex-col items-start gap-3'>
          <button
            type='button'
            className='rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60'
            onClick={handleClearResumes}
            disabled={loadingReusmes || isClearingResumes}
          >
            {isClearingResumes ? "Clearing submissions..." : "Clear all submissions"}
          </button>
          {clearMessage && (
            <p className='text-sm text-dark-200' role='status'>
              {clearMessage}
            </p>
          )}
          {clearError && (
            <p className='text-sm text-red-600' role='alert'>
              {clearError}
            </p>
          )}
        </div>
        <section className='resumes-section'>
          {!loadingReusmes &&
            resumes.length > 0 &&
            resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} />
            ))}

          {!loadingReusmes && resumes.length === 0 && (
            <div className='col-span-full text-center text-dark-200'>
              {loadError ? (
                loadError
              ) : (
                <>
                  No resumes found. Upload a resume to get started.
                  <Link
                    to='/upload'
                    className='primary-button w-full font-bold'
                  >
                    Upload Resume
                  </Link>
                </>
              )}
            </div>
          )}
          {loadingReusmes && (
            <div className='col-span-full flex flex-col items-center justify-center'>
              <img src='/images/resume-scan-2.gif' className='w-50' />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
