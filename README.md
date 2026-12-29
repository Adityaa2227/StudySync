# StudySync

A study tracker for a squad of three friends — Aditya, Priyanka and Anushka. Everyone marks their own daily DSA practice (🔥 goal done / 🤡 goal missed) and can log extra topics studied (SQL, system design, AI/ML, ...) as plain text alongside it. A shared Tasks list, a penalty jar, nudges and a Chutti (day off) allowance round it out.

StudySync is wired up to a real backend and installable as a PWA (manifest, icons, offline-capable service worker, push notifications where supported).

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Recharts (study hours trend, subject-wise donut)

## Data layer

Everything lives behind a small API surface in `src/data/api.ts`, backed by the real StudySync backend (`https://aditya-universal-backend.onrender.com/api/v1/study-sync`, overridable via `VITE_API_URL`). Components only ever import from `api.ts` (or `push.ts`/`auth.ts`), never call the backend directly — that keeps this the single seam for how data is fetched and saved.

Several pieces (push notifications, the penalty jar, Chutti days off, Tasks) are feature-detected: the UI hides that control or page entirely if the backend hasn't shipped the corresponding route yet, and starts showing it automatically once it has — no redeploy needed on this side.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (defaults to `http://localhost:5173`) in a browser. The layout is mobile-first: a bottom nav bar and a 7-column month grid on phones, a sidebar and the familiar calendar grid on desktop — with no horizontal scrolling at any width.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — type-check and build for production
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint
