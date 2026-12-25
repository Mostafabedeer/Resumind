import { Link, useNavigate, useParams } from "react-router";
import Summary from "../../components/feedback/Summary";
import ATS from "../../components/feedback/ATS";
import Details from "../../components/feedback/details";
import { useEffect, useState } from "react";
import { usePuterStore } from "../../lib/puter";
import { createSeoMeta } from "../lib/seo";
import RolefitBrand from "../../components/RolefitBrand";

export function meta() {
  return createSeoMeta({
    title: "Resume Review | Rolefit",
    description:
      "View your resume's AI-generated ATS score, strengths, and tailored recommendations for your target job.",
    noIndex: true,
  });
}

function Resume() {
  const { resumeId } = useParams();
  const { isLoading, kv, fs, auth } = usePuterStore();
  const [resumeUrl, setResumeUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.isAuthenticated && !isLoading) {
      navigate(`/auth?next=/resume/${resumeId}`);
    }
  }, [auth.isAuthenticated, navigate, isLoading]);

  useEffect(() => {
    const loadResume = async () => {
      const resume = await kv.get(`resume:${resumeId}`);

      if (!resume) return;

      const data = JSON.parse(resume);

      const resumeBlob = await fs.read(data.resumePath);
      if (!resumeBlob) return;

      const pdfBlob = new Blob([resumeBlob], { type: "application/pdf" });
      const resumeUrl = URL.createObjectURL(pdfBlob);
      setResumeUrl(resumeUrl);

      const imageBlob = await fs.read(data.imagePath);
      if (!imageBlob) return;
      const imageUrl = URL.createObjectURL(imageBlob);
      setImageUrl(imageUrl);

      setFeedback(data.feedback);
      console.log({ resumeUrl, imageUrl, feedback: data.feedback });
      console.log(data);
    };

    loadResume();
  }, [resumeId]);
  return (
    <main className='pt-0!'>
      <nav className='resume-nav'>
        <RolefitBrand />
        <Link className='back-button' to='/dashboard'>
          <span
            aria-hidden='true'
            className='icon-mask icon-back size-2.5 sm:size-4 text-dark-blue-100'
          />
          <span className='font-semibold text-dark-blue-100 text-xs sm:text-base tracking-wide'>
            Back to your reviews
          </span>
        </Link>
      </nav>
      <div className='flex flex-col-reverse lg:flex-row gap-8 md:gap-16 items-center justify-center w-full h-full px-4 py-8 md:px-16 md:py-12 lg:items-start lg:py-0'>
        <section className='feedback-section rounded-2xl bg-[var(--surface-background)] lg:sticky lg:top-[5vh] lg:h-[90vh]'>
          {imageUrl && resumeUrl && (
            <div className='animate-in fade-in duration-1000 max-sm:m-0 h-[90%] w-full max-wxl:h-fit'>
              <a href={resumeUrl} target='_blank' rel='noopener noreferrer'>
                <img
                  src={imageUrl}
                  className='w-full h-full object-contain rounded-2xl'
                  title='resume'
                />
              </a>
            </div>
          )}
        </section>
        <section className='feedback-section'>
          <h2 className='text-2xl sm:text-4xl text-dark-blue-100 font-bold'>
            Resume Review
          </h2>
          {feedback ? (
            <div className='flex flex-col gap-8 animate-in fade-in duration-1000'>
              <ATS
                score={feedback.ATS.score || 0}
                suggestions={feedback.ATS.tips || []}
              />
              <Summary feedback={feedback} />
              <Details feedback={feedback} />
            </div>
          ) : (
            <img src='/images/resume-scan-2.gif' className='w-full' />
          )}
        </section>
      </div>
    </main>
  );
}

export default Resume;
