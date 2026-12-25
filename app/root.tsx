import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import ThemeToggle from "../components/ThemeToggle";
import "./app.css";
import { usePuterStore } from "../lib/puter";
import { useEffect } from "react";
import { createSeoMeta } from "./lib/seo";

export function meta() {
  return createSeoMeta({
    title: "Rolefit | AI Resume & Job Match Insights",
    description:
      "Compare your resume with a target role, understand your match, and get actionable AI-powered feedback with Rolefit.",
  });
}

export const links: Route.LinksFunction = () => [
  {
    rel: "icon",
    href: "/rolefit-icon.svg",
    type: "image/svg+xml",
    sizes: "any",
  },
  {
    rel: "icon",
    href: "/rolefit-icon-dark.svg",
    type: "image/svg+xml",
    sizes: "any",
    media: "(prefers-color-scheme: dark)",
  },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Red+Hat+Text:wght@600;700&family=Source+Code+Pro:wght@500;600&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { init } = usePuterStore();

  useEffect(() => {
    init();
  }, [init]);

  return (
    <html lang='en'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <Meta />
        <Links />
      </head>
      <body>
        <script src='https://js.puter.com/v2/'></script>

        <main>
          <ThemeToggle />
          {children}
        </main>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className='pt-16 p-4 container mx-auto'>
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className='w-full p-4 overflow-x-auto'>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
