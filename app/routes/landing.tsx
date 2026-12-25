import { Link } from "react-router";
import { createSeoMeta } from "../lib/seo";
import { usePuterStore } from "../../lib/puter";
import RolefitBrand from "../../components/RolefitBrand";

const authPath = "/auth?next=%2Fdashboard";

const features = [
  {
    number: "01",
    title: "See your ATS score",
    description:
      "Understand how your resume matches the role and where you can improve its ATS compatibility.",
  },
  {
    number: "02",
    title: "Get practical feedback",
    description:
      "Get clear, role-specific suggestions to improve your resume before you apply.",
  },
  {
    number: "03",
    title: "Keep applications organized",
    description:
      "Save each review and revisit your feedback as you move through your job search.",
  },
];

export function meta() {
  return createSeoMeta({
    title: "Rolefit | Find Your Match. Move Forward.",
    description:
      "Check your resume's ATS score against a target role and get clear, AI-powered suggestions to improve it with Rolefit.",
  });
}

export default function Landing() {
  const { auth, isLoading } = usePuterStore();

  return (
    <div className='page-background min-h-dvh overflow-hidden'>
      <div className='page-container'>
        <header className='flex items-center justify-between border-b border-[var(--surface-border)] py-5'>
          <RolefitBrand />
          <nav
            className='flex items-center gap-3 sm:gap-7'
            aria-label='Main navigation'
          >
            <a
              href='#how-it-works'
              className='hidden text-sm font-medium text-dark-200 transition hover:text-dark-blue-100 sm:inline'
            >
              How it works
            </a>
            {auth.isAuthenticated ? (
              <button
                type='button'
                onClick={() => void auth.signOut()}
                disabled={isLoading}
                className='rounded-full border border-[var(--surface-border)] px-4 py-2 text-sm font-semibold text-dark-blue-100 transition hover:bg-[var(--surface-background)] disabled:cursor-not-allowed disabled:opacity-60 sm:px-5'
              >
                {isLoading ? "Signing out..." : "Sign out"}
              </button>
            ) : (
              <Link
                to={authPath}
                className='rounded-full border border-[var(--surface-border)] px-4 py-2 text-sm font-semibold text-dark-blue-100 transition hover:bg-[var(--surface-background)] sm:px-5'
              >
                Sign in
              </Link>
            )}
          </nav>
        </header>

        <div>
          <section className='grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-16'>
            <div className='relative z-10 flex flex-col items-start'>
              <div className='relative mb-7 inline-flex max-w-full'>
                <span
                  className='sparkle-star pointer-events-none absolute -left-3 -top-3 text-lg'
                  style={{ animationDelay: "-0.2s" }}
                  aria-hidden='true'
                >
                  ✦
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -right-2 -top-3 text-sm'
                  style={{ animationDelay: "-0.8s" }}
                  aria-hidden='true'
                >
                  ✧
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -bottom-3 left-2 text-sm'
                  style={{ animationDelay: "-1.4s" }}
                  aria-hidden='true'
                >
                  ✦
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -bottom-2 right-3 text-lg'
                  style={{ animationDelay: "-2s" }}
                  aria-hidden='true'
                >
                  ✧
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -left-6 top-1/2 text-sm'
                  style={{ animationDelay: "-0.3s" }}
                  aria-hidden='true'
                >
                  ✦
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -right-6 top-1/3 text-lg'
                  style={{ animationDelay: "-1.1s" }}
                  aria-hidden='true'
                >
                  ✧
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -left-4 bottom-1/4 text-xs'
                  style={{ animationDelay: "-1.8s" }}
                  aria-hidden='true'
                >
                  ✧
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute -right-4 bottom-1/4 text-sm'
                  style={{ animationDelay: "-0.7s" }}
                  aria-hidden='true'
                >
                  ✦
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute left-1/3 -top-5 text-xs'
                  style={{ animationDelay: "-1.5s" }}
                  aria-hidden='true'
                >
                  ✦
                </span>
                <span
                  className='sparkle-star pointer-events-none absolute bottom-0 right-1/3 text-xs'
                  style={{ animationDelay: "-0.5s" }}
                  aria-hidden='true'
                >
                  ✧
                </span>
                <span className='relative inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-background)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary)] shadow-sm sm:text-sm'>
                  <span
                    className='sparkle-star text-amber-400'
                    style={{ animationDelay: "-0.6s" }}
                    aria-hidden='true'
                  >
                    ✦
                  </span>
                  <span>AI-powered resume feedback with Google Gemma 4</span>
                </span>
              </div>
              <h1 className='max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl'>
                Make your next move with confidence.
              </h1>
              <p className='mt-6 max-w-xl text-base leading-7 text-dark-200 sm:text-lg sm:leading-8'>
                Get your ATS score and clear, AI-powered suggestions to improve
                your resume for the job you want.
              </p>
              <div className='mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center'>
                <Link
                  to={authPath}
                  className='primary-button w-fit px-7 py-3 text-center font-semibold sm:text-base'
                >
                  Get started <span aria-hidden='true'>→</span>
                </Link>
                <a
                  href='#how-it-works'
                  className='rounded-full px-6 py-3 text-center text-sm font-semibold text-dark-blue-100 transition hover:bg-[var(--surface-background)]'
                >
                  See how it works
                </a>
              </div>
            </div>

            <div className='relative mx-auto w-full max-w-xl lg:mx-0'>
              <div className='absolute -inset-8 rounded-[3rem] bg-linear-to-br from-indigo-200/50 via-transparent to-cyan-200/60 blur-2xl' />
              <div className='relative rounded-[2rem] border border-[var(--surface-border)] bg-[var(--surface-background)] p-3 shadow-2xl shadow-indigo-950/10 sm:p-5'>
                <div className='flex items-center justify-between border-b border-[var(--surface-border)] px-2 pb-3'>
                  <div className='flex items-center gap-1.5' aria-hidden='true'>
                    <span className='size-2.5 rounded-full bg-rose-300' />
                    <span className='size-2.5 rounded-full bg-amber-300' />
                    <span className='size-2.5 rounded-full bg-emerald-300' />
                  </div>
                  <span className='text-xs font-medium text-dark-200'>
                    Resume review
                  </span>
                  <span className='text-xs text-dark-200'>Rolefit</span>
                </div>
                <div className='relative mt-3 overflow-hidden rounded-xl bg-[var(--surface-muted)]'>
                  <img
                    src='/images/resume_01.png'
                    alt='Example resume preview displayed in a Rolefit review'
                    className='mx-auto h-80 w-full object-contain object-top sm:h-[26rem]'
                  />
                </div>
                <div className='mt-3 flex items-center justify-between rounded-xl bg-[var(--surface-muted)] px-4 py-3'>
                  <div>
                    <p className='text-xs font-semibold uppercase tracking-wide text-dark-200'>
                      ATS score
                    </p>
                    <p className='mt-1 text-sm font-semibold text-dark-blue-100'>
                      Your next steps, made clear
                    </p>
                  </div>
                  <span className='flex size-12 items-center justify-center rounded-full border-4 border-emerald-300 text-sm font-bold text-dark-blue-100'>
                    AI
                  </span>
                </div>
              </div>
              <div className='absolute -left-3 top-1/3 hidden rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-background)] px-4 py-3 shadow-xl sm:block lg:-left-10'>
                <p className='text-xs font-medium text-dark-200'>
                  Feedback that moves you forward
                </p>
                <p className='mt-1 text-sm font-semibold text-dark-blue-100'>
                  Role-specific insights
                </p>
              </div>
            </div>
          </section>

          <section id='how-it-works' className='scroll-mt-8 py-12 sm:py-16'>
            <div className='mx-auto max-w-2xl text-center'>
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)] sm:text-sm'>
                A smarter job search
              </p>
              <h2 className='mt-3 text-3xl font-semibold tracking-tight text-dark-blue-100 sm:text-4xl'>
                A little more clarity at every step.
              </h2>
              <p className='mt-4 text-base leading-7 text-dark-200'>
                Turn your resume into a stronger application with focused
                feedback and one place to keep your reviews.
              </p>
            </div>

            <div className='mt-10 grid gap-4 md:grid-cols-3'>
              {features.map((feature) => (
                <article
                  key={feature.number}
                  className='rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-background)] p-6 shadow-sm sm:p-7'
                >
                  <span className='flex size-10 items-center justify-center rounded-xl bg-[var(--surface-tint-subtle)] text-sm font-bold text-[var(--brand-primary)]'>
                    {feature.number}
                  </span>
                  <h3 className='mt-5 text-lg font-semibold text-dark-blue-100'>
                    {feature.title}
                  </h3>
                  <p className='mt-2 text-sm leading-6 text-dark-200'>
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className='mb-12 mt-8 flex flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--surface-background)] px-6 py-8 shadow-sm sm:mb-16 sm:flex-row sm:items-center sm:px-10 sm:py-10'>
            <div>
              <h2 className='text-2xl font-semibold text-dark-blue-100 sm:text-3xl'>
                Ready for your next opportunity?
              </h2>
              <p className='mt-2 text-sm text-dark-200 sm:text-base'>
                Start with a resume review tailored to the role you want.
              </p>
            </div>
            <Link
              to={authPath}
              className='primary-button w-fit px-7 py-3 text-center font-semibold sm:text-base'
            >
              Get started <span aria-hidden='true'>→</span>
            </Link>
          </section>
        </div>

        <footer className='border-t border-[var(--surface-border)] py-6 text-center text-xs text-dark-200'>
          Rolefit. Find your match and move forward.
        </footer>
      </div>
    </div>
  );
}
