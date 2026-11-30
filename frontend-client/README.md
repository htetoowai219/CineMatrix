# CineMatrix Client

The public-facing moviegoer web application for **CineMatrix**, built with React 19, TypeScript, Vite, Zustand, and Tailwind CSS.

## Features

- Browse **Now Showing** and **Upcoming** movies with genre filters and YouTube trailer playback
- Explore approved cinemas, room layouts, and daily showtime schedules
- Interactive seat selection (including single and double seats) with 10-minute Redis-backed seat holds
- Payment receipt upload or pay-at-cinema booking submission and customer booking history

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Runs at `http://localhost:5173` and connects to the API configured via `VITE_API_URL` (default: `http://localhost:8000`).

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build locally

For full architecture, backend setup, Docker Compose instructions, and demo accounts, see the [root README](../README.md).
