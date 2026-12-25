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
      <nav className='navbar resume-nav items-center gap-2'>
        <RolefitBrand />
        <div className='flex min-w-0 flex-1 items-center justify-end gap-1 sm:w-auto sm:gap-2'>
          <Link
            to='/upload'
            className='primary-button w-fit flex-1 whitespace-nowrap px-2 text-center sm:flex-none sm:px-4'
          >
            Upload Resume
          </Link>
          <button
            type='button'
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            className='flex-1 whitespace-nowrap rounded-full border border-[var(--surface-border)] px-2 py-2 text-xs font-semibold text-dark-blue-100 transition hover:bg-[var(--surface-background)] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-4 sm:text-sm'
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
