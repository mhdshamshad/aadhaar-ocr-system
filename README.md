# Aadhaar OCR System

A basic project setup with a React/Vite frontend and an Express/TypeScript API. The frontend has a button-triggered API response check; application-specific OCR functionality is not included.

## Run locally

Use Node.js 20.19+ or 22.12+.

In PowerShell, open two terminals:

```powershell
Copy-Item backend\.env.example backend\.env
Set-Location backend
npm install
npm run dev
```

In the second terminal, from the project root:

```powershell
Copy-Item frontend\.env.example frontend\.env
Set-Location frontend
npm install
npm run dev
```

Open `http://localhost:5176`. Clicking **Get API response** sends a request to the same-origin `/api`; no API request is made when the page loads. During development, Vite forwards that path to `BACKEND_URL` in `frontend\.env` (the backend origin, without `/api`; defaults to `http://localhost:3005`). In production, configure your web server or reverse proxy to forward `/api` to the backend. Vite's `mode` automatically selects `.env.development` or `.env.production`; do not set `MODE` manually. Set `CLIENT_URL` in `backend\.env` to the frontend origin if it runs at a different URL.

## Backend routes

- `GET /health` — health check
- `GET /api` — API status and route information

Build the backend with `npm run build` in `backend`. Build and lint the frontend with `npm run build` and `npm run lint` in `frontend`.
