# CineMatrix Admin & Partner Portal

The role-based management portal for **CineMatrix** (Platform Admins, Cinema Owners, and Cinema Staff), built with React 19, TypeScript, Vite, Zustand, Leaflet, and Tailwind CSS.

## Features

- **Platform Admin:** Manage the global movie catalog (manual entry or TMDB import), manage cinema owner accounts, and review/approve/reject cinema submissions
- **Cinema Owner & Staff:** Configure venues and visual room seat layouts, define reusable screening templates with per-row pricing, schedule screenings, manage staff (owners), and approve/reject customer bookings

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Runs at `http://localhost:5174` (or the next available Vite port) and connects to the API configured via `VITE_API_URL` (default: `http://localhost:8000`).

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build locally

For full architecture, backend setup, Docker Compose instructions, and demo accounts, see the [root README](../README.md).
