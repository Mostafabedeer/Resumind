import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePuterStore } from "../lib/puter";
import RolefitBrand from "./RolefitBrand";

function Navbar() {
  const { auth, clearError } = usePuterStore();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  async function handleSignOut() {
    setSignOutError(null);
    clearError();
    setIsSigningOut(true);

    try {
      await auth.signOut();
      const { auth: updatedAuth, error } = usePuterStore.getState();

      if (updatedAuth.isAuthenticated) {
        setSignOutError(error ?? "Unable to sign out. Please try again.");
        return;
      }

      navigate("/");
    } catch {
      setSignOutError("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <nav className='navbar resume-nav'>
        <RolefitBrand />
        <div className='flex items-center gap-2'>
          <Link to='/upload' className='primary-button w-fit'>
            Upload Resume
          </Link>
          <button
            type='button'
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            className='whitespace-nowrap rounded-full border border-[var(--surface-border)] px-4 py-2 text-sm font-semibold text-dark-blue-100 transition hover:bg-[var(--surface-background)] disabled:cursor-not-allowed disabled:opacity-60'
          >
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </nav>
      {signOutError && (
        <p role='alert' className='mt-2 text-right text-sm text-red-600'>
          {signOutError}
        </p>
      )}
    </>
  );
}

export default Navbar;
