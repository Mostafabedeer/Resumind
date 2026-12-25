import { useId } from "react";
import { Link } from "react-router";
import { usePuterStore } from "../lib/puter";

function RolefitBrand({ className = "" }: { className?: string }) {
  const gradientId = `rolefit-brand-gradient-${useId().replace(/:/g, "")}`;
  const isAuthenticated = usePuterStore((state) => state.auth.isAuthenticated);

  return (
    <Link
      to='/'
      className={`rolefit-brand ${className}`}
      aria-label='Rolefit home'
    >
      <svg viewBox='0 0 32 32' fill='none' aria-hidden='true'>
        <defs>
          <linearGradient
            id={gradientId}
            x1='13.5'
            y1='4'
            x2='28'
            y2='18'
            gradientUnits='userSpaceOnUse'
          >
            <stop offset='0%' stopColor='var(--brand-primary)' />
            <stop offset='100%' stopColor='var(--brand-accent)' />
          </linearGradient>
        </defs>
        <rect
          x='4'
          y='4'
          width='6.5'
          height='24'
          rx='3.25'
          fill='var(--brand-symbol-stem)'
        />
        <path
          d='M13.5 6C13.5 4.89543 14.3954 4 15.5 4H21C24.866 4 28 7.13401 28 11C28 14.866 24.866 18 21 18H15.5C14.3954 18 13.5 17.1046 13.5 16V6Z'
          fill={`url(#${gradientId})`}
        />
        <path
          d='M13.5 22C13.5 21.17 14.17 20.5 15 20.5H19.8C20.38 20.5 20.93 20.75 21.31 21.19L27.3 26.85C27.88 27.4 27.49 28 26.68 28H20.6C20.02 28 19.47 27.75 19.09 27.31L13.85 22.35C13.63 22.14 13.5 22.07 13.5 22Z'
          fill='var(--brand-symbol-stem)'
        />
      </svg>
      <span className={isAuthenticated ? "hidden sm:inline" : ""}>Rolefit</span>
    </Link>
  );
}

export default RolefitBrand;