import ResumeCard from "../../cards/ResumeCard";
import Navbar from "../../components/Navbar";
import { resumes } from "../../constants";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resmind" },
    { name: "description", content: "Smart feedback for your dream job!" },
  ];
}

export default function Home() {
  return (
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
  );
}
