import { useEffect } from "react";
import ResumeCard from "../../cards/ResumeCard";
import Navbar from "../../components/Navbar";
import { resumes } from "../../constants";
import type { Route } from "./+types/home";
import { usePuterStore } from "../../lib/puter";
import { useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";

export function meta({}: Route.MetaArgs) {
  return createSeoMeta({
    title: "AI Resume Analyzer & ATS Score | Resumind",
    description:
      "Track job applications and get AI-powered resume feedback, ATS scores, and actionable tips tailored to your target role.",
  });
}

export default function Home() {
  const { auth } = usePuterStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate("/auth?next=/");
    }
  }, [auth.isAuthenticated, navigate]);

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
        {resumes.length > 0 && (
          <section className='resumes-section'>
            {resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
