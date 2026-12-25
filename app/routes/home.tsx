import { useEffect, useState } from "react";
import ResumeCard from "../../cards/ResumeCard";
import Navbar from "../../components/Navbar";
import type { Route } from "./+types/home";
import { usePuterStore } from "../../lib/puter";
import { Link, useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";

export function meta({}: Route.MetaArgs) {
  return createSeoMeta({
    title: "Your Resume Reviews | Rolefit",
    description:
      "Keep your resume reviews organized and revisit role-specific match scores and actionable AI feedback.",
    noIndex: true,
  });
}

export default function Home() {
  const { auth, kv } = usePuterStore();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingReusmes, setLoadingResumes] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate("/auth?next=%2Fdashboard");
    }
  }, [auth.isAuthenticated, navigate]);

  useEffect(() => {
    const fetchResumes = async () => {
      setLoadingResumes(true);

      const resumes = (await kv.list("resume:*", true)) as KVItem[];

      const parsedResumes = resumes?.map(
        (resume) => JSON.parse(resume.value) as Resume,
      );

      setResumes(parsedResumes || []);
      setLoadingResumes(false);
    };
    fetchResumes();
  }, []);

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
        <section className='resumes-section'>
          {!loadingReusmes &&
            resumes.length > 0 &&
            resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} />
            ))}

          {!loadingReusmes && resumes.length === 0 && (
            <div className='col-span-full text-center text-dark-200'>
              No resumes found. Upload a resume to get started.
              <Link to='/upload' className='primary-button w-full font-bold'>
                Upload Resume
              </Link>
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
