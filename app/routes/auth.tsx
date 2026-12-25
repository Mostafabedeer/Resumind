import { useEffect } from "react";
import { usePuterStore } from "../../lib/puter";
import { useLocation, useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";
import RolefitBrand from "../../components/RolefitBrand";

export function meta() {
  return createSeoMeta({
    title: "Sign In | Rolefit",
    description:
      "Sign in to Rolefit to compare your resume with job descriptions and review personalized match insights.",
    noIndex: true,
  });
}

function Auth() {
  const { isLoading, auth } = usePuterStore();
  const location = useLocation();
  const requestedNext = new URLSearchParams(location.search).get("next");
  const next =
    requestedNext?.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : "/dashboard";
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
            <RolefitBrand className='mb-3' />
            <h1>Welcome</h1>
            <h2>Sign in to continue your job search</h2>
          </div>
          <div className='flex items-center justify-center pt-5'>
            {isLoading ? (
              <button className='auth-button animate-pulse'>
                <p>Signing you in...</p>
              </button>
            ) : !auth.isAuthenticated ? (
              <button className='auth-button' onClick={auth.signIn}>
                Sign in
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
