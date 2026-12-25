# Rolefit

**Find your match. Move forward.** Rolefit helps job seekers tailor a resume review to a specific opportunity. Upload a PDF, provide the role details, and get AI-generated scores and practical suggestions in one place.

## Contents

- [What it does](#what-it-does)
- [How a review works](#how-a-review-works)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Available commands](#available-commands)
- [Routes](#routes)
- [Project structure](#project-structure)
- [Integrations and data](#integrations-and-data)
- [Current limitations](#current-limitations)

## What it does

- Analyze a resume in the context of a company, job title, and job description.
- Generate an overall score plus separate ATS, tone and style, content, structure, and skills scores.
- Show positive observations and improvement tips, including detailed explanations for review categories.
- Save reviews to a personal dashboard so they can be revisited later.
- Preview the uploaded resume alongside its feedback.
- Offer a responsive interface with light and dark themes.

## How a review works

1. Sign in through Puter.
2. Enter the company name, job title, and job description, then select a PDF resume (up to 20 MB).
3. Rolefit uploads the original PDF and converts its **first page** into an image for AI analysis.
4. The AI returns structured feedback, which Rolefit saves with the review.
5. Open the dashboard to revisit a review, its scores, suggestions, and resume preview.

## Technology

| Area | Technologies |
| --- | --- |
| UI | React 19, TypeScript |
| Routing and rendering | React Router Framework Mode (SSR enabled) |
| Styling | Tailwind CSS 4, `tw-animate-css` |
| Build and development | Vite 8 |
| Resume processing | `pdfjs-dist`, `react-dropzone` |
| State and utilities | Zustand, `clsx`, `tailwind-merge` |
| Authentication, storage, and AI | Puter.js; Google Gemma 4 (`google/gemma-4-31b-it`) for resume feedback |

## Getting started

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (required by the installed Vite version).
- npm, included with Node.js.
- A browser with access to the Puter.js client and services. Sign-in, file storage, key-value storage, and AI feedback rely on Puter.

### Install and run locally

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). No project-specific environment variables are currently required; Puter.js is loaded by the app from `https://js.puter.com/v2/`.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the React Router development server with hot module replacement. |
| `npm run build` | Create the production client and server bundles in `build/`. |
| `npm run start` | Serve the production build using `react-router-serve`. Build first. |
| `npm run typecheck` | Generate React Router route types and run the TypeScript compiler. |

### Production

Build and start the application with:

```bash
npm ci
npm run build
npm run start
```

Deploy the generated `build/` output and the production dependencies to a Node.js host. The host must allow the browser app to reach Puter.js and its services. This repository does not currently include a Dockerfile or a configured test script.

## Routes

| Path | Purpose | Access |
| --- | --- | --- |
| `/` | Product landing page | Public |
| `/auth` | Puter sign-in | Public |
| `/dashboard` | Saved resume reviews | Sign-in required |
| `/upload` | Submit a resume and target job details | Uses Puter services |
| `/resume/:resumeId` | View a resume preview and its feedback | Sign-in required |

## Project structure

```text
app/
  lib/                 SEO helpers
  routes/              Landing, authentication, dashboard, upload, review pages
  app.css              Tailwind imports, theme tokens, and shared styles
  root.tsx             App shell, Puter.js script, theme toggle, and metadata
  routes.ts            Route definitions
cards/                 Dashboard resume card
components/            Shared navigation, upload, score, and feedback UI
  feedback/            Summary, ATS, and category feedback components
constants/             AI feedback schema and prompt
lib/                   Puter.js state wrapper, PDF conversion, parsing, helpers
public/                Icons, illustrations, and resume preview assets
types/                 Shared TypeScript and Puter type declarations
package.json           Scripts and dependencies
react-router.config.ts React Router SSR configuration
vite.config.ts         Vite, Tailwind, and React Router plugins
```

## Integrations and data

- **Puter.js** is loaded in the app shell. Its client APIs provide authentication, file storage, key-value storage, and AI requests; users need to sign in through Puter to use protected pages.
- **AI feedback** is requested with the `google/gemma-4-31b-it` model and includes the target job title and description. Feedback is parsed into scores and suggestions for the review UI.
- **PDF handling** uses `pdfjs-dist` in the browser to render page one as a PNG. The original PDF and generated image are uploaded to Puter file storage.
- **Review records** are stored in Puter key-value storage under keys in the form `resume:<id>`. The record includes job details, file paths, and parsed feedback.
- **Fonts** are loaded from Google Fonts (Instrument Sans, Red Hat Text, and Source Code Pro).

## Current limitations

- Only PDF files up to 20 MB are accepted.
- The AI receives an image of the first page of the PDF; additional pages are not converted for analysis by the current upload flow.
- Sign-in, persistence, and AI generation depend on Puter.js being available in the user's browser and on the corresponding Puter services.
- Scores and suggestions are AI-generated guidance, not a hiring decision or a guarantee of ATS performance.
