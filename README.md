# SafeSurf AI - Frontend

Angular 21 app for SafeSurf AI. It talks to the FastAPI backend from the separate `safesurf-ai-backend` repo.

## Pages

- `/` - scan a link or a message (SMS / WhatsApp / email)
- `/result/:id` - big score, 0-100 scale, verdict, scam type and a breakdown of why the score is that number
- `/history` - past scans with filters and paging
- `/how-it-works` - weights, verdict ranges and safety tips
- `/admin` - admin panel (visitors, all scans, delete), login at `/admin/login`

## Folder structure

```
src/
├── environments/environment.ts   backend URL
└── app/
    ├── core/
    │   ├── models/scan.ts        types matching the API responses
    │   ├── services/scan.service.ts   all HTTP calls
    │   └── verdict.ts            verdict helpers
    ├── layout/                   navbar, footer
    ├── pages/                    home, result, history, about, not-found
    └── shared/                   score scale, verdict badge
```

## Running

Needs Node.js 20.19+ or 22.12+ (or 24).

Start the backend first (`python run.py` inside the `safesurf-ai-backend` folder), then in another terminal:

```bash
npm install
npm start
```

Open http://localhost:4200. The backend URL is set in `src/environments/environment.ts`
(default `http://localhost:8000/api`).

`npm run build` makes a production build in `dist/safesurf-ai-frontend`.
