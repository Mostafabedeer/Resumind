# Rolefit

Rolefit helps job seekers compare a resume with a target role, understand their match, and get actionable AI-powered feedback.

## Product features

- Compare a resume against a target job description.
- Get AI-generated match insights and practical resume suggestions.
- Keep resume reviews organized in a personal dashboard.

The app is built with React, TypeScript, Tailwind CSS, and React Router Framework Mode.

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

Rolefit uses [Tailwind CSS](https://tailwindcss.com/) with a shared light and dark brand palette, plus the Rolefit display, interface, and metric typefaces.

---

Built with ❤️ using React Router.
