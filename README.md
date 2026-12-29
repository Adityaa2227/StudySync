# StudySync

A study tracker dashboard for a squad of three friends — Aditya, Priyanka and Anushka. Everyone marks their own daily DSA practice (🔥 goal done / 🤡 goal missed) and can log extra topics studied (SQL, system design, AI/ML, ...) as plain text alongside it.

This is currently a **UI-only** build on sample data, meant to later be wired up to a shared backend.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Recharts (study hours trend, subject-wise donut)

## Data layer

All sample data lives behind a small API surface in `src/data/api.ts` (backed by a deterministic generator in `src/data/generator.ts`). Components only ever import from `api.ts`, so swapping in a real backend later means replacing the bodies of those functions, not touching any component.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (defaults to `http://localhost:5173`) in a browser. The layout is responsive — the sidebar collapses into a hamburger-triggered drawer on phone widths, and the Daily Planner calendar scrolls horizontally on narrow screens to keep each day's cells legible.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — type-check and build for production
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint
