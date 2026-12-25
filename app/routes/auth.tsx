import { useEffect } from "react";
import { usePuterStore } from "../../lib/puter";
import { useLocation, useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";

export function meta() {
  return createSeoMeta({
    title: "Sign In | Resumind",
    description:
      "Sign in to Resumind to analyze your resume against job descriptions and review personalized ATS feedback.",
    noIndex: true,
  });
}

function Auth() {
  const { isLoading, auth } = usePuterStore();
  const loaction = useLocation();
  const next = loaction.search.split("next=")[1];
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate(next);
    }
  }, [auth.isAuthenticated, navigate, next]);
  return (
    <div className='auth-background  min-h-dvh pt-6 pb-4 sm:pt-12 sm:pb-8 md:pt-24 md:pb-10 flex items-center'>
      <section className='page-container'>
        <div className='gradient-border shadow-lg py-5 px-4 sm:py-8 sm:px-6 md:py-12 md:px-10'>
          <div className='flex flex-col items-center gap-2'>
            <h1>Welcome</h1>
            <h2>log in to continue your job journey</h2>
          </div>
          <div className='flex items-center justify-center pt-5'>
            {isLoading ? (
              <button className='auth-button animate-pulse'>
                <p>Signing you in...</p>
              </button>
            ) : !auth.isAuthenticated ? (
              <button className='auth-button' onClick={auth.signIn}>
                log in
              </button>
            ) : (
              <button className='auth-button' onClick={auth.signOut}>
                log out
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Auth;
