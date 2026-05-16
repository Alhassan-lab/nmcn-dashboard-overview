# NMCN Insights — Council Data Portal

An internal analytics dashboard for the Nursing & Midwifery Council of Nigeria (NMCN),
inspired by the structure of NEDI (Nigeria Education Data Infrastructure).

This is **v0.1** and uses deterministic sample data until NMCN production APIs are
available for integration.

## What it shows

- **Overview** – headline KPIs: institutions, students, educators, accreditation,
  licences, registrations, verification backlog, **and zone champions (top school per zone + FCT)**.
- **Geography** – cartogram of all 36 states + FCT, drill-down to LGAs.
- **Institutions** – full roster with filters for state, type, accreditation; per-school
  detail page with programs, quotas, gender mix, **and accreditation-aligned rating (A–E)**.
- **Ratings** – state-level mean scores, band distribution, **zone champion cards** (best school per
  geopolitical zone and FCT), national leaderboard, choropleth, CSV exports (`state-ratings`,
  `institution-ratings`, `zone-champions`).
- **People & pipeline** – gender, indexing, exam-eligibility and student levels.
- **Registrations** – cadre breakdown (RN, RM, RPHN, RPSN, RNA, RNT, RPN, BNSc) and
  foreign-trained pathway.
- **Community Nursing & Midwifery** – community-stream institutions and intake.
- **Capacity & Quotas** – approved quotas vs intake by institution/program.
- **Examinations** – candidates, pass rates by year, program and state.
- **Licensing** – daily, monthly and yearly issuance with a calendar heatmap.
- **Verifications** – status pipeline and destinations.
- **Educators** – teaching headcount by institution and state.
- **Education Unit** – yearly programs (workshops, CMEs, accreditation visits, reviews).
- **Methodology & Data** – dataset metadata, indicator definitions, cadre catalog and
  in-session export audit log.

## Tech

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS with a custom NMCN theme
- Recharts for time series, bar and donut charts
- A pure-SVG Nigeria cartogram (no external map asset needed)
- Cookie-signed JWT auth (`jose`) with seeded internal users and route middleware

## Getting started

```bash
cp .env.local.example .env.local   # set AUTH_SECRET to a long random string
npm install
npm run dev
```

Open <http://localhost:3000>. Sign-in form ships with four sample accounts:

| Role | Email | Password |
|------|-------|----------|
| Administrator | `admin@nmcn.gov.ng` | `admin1234` |
| Education Unit | `education@nmcn.gov.ng` | `education1234` |
| Licensing | `licensing@nmcn.gov.ng` | `license1234` |
| Read-only Analyst | `viewer@nmcn.gov.ng` | `viewer1234` |

> Change the passwords and `AUTH_SECRET` before any non-development use.

## Data layer (the API seam)

All UI reads through `src/lib/data/repository.ts`, which exposes a `Repository`
interface. The current implementation is `MockRepository`, backed by a deterministic
seed in `src/lib/data/seed.ts`.

To swap in real NMCN APIs later:

1. Implement a new class against the `Repository` interface (e.g. `PostgresRepository`,
   `NmcnApiRepository`).
2. Switch `getRepository()` to return your new instance based on `DATASET_MODE`.
3. The UI does not change.

## Project structure

```
src/
  app/
    (app)/                # authenticated dashboard routes
    sign-in/              # auth surface
    api/
      sign-in, sign-out   # session endpoints
      export/[dataset]    # CSV exports (audited)
  components/
    charts/               # Area, Bar, Donut, Heatmap, NigeriaMap
    shell/                # Sidebar, Topbar, DataBanner, FilterBar, PageHeader
    ui/                   # Card, Badge, Kpi, DataTable, ExportButton
  lib/
    auth/                 # session + users
    data/                 # geo, programs, seed, repository
    csv, audit, types, utils
  middleware.ts           # redirects unauthenticated traffic to /sign-in
```

## Notes

- All numbers are illustrative until live APIs are wired in. The sample-data banner
  remains visible across every page so staff don't confuse the demo with production.
- The dataset version is exposed in the banner and in `Methodology & data`.
