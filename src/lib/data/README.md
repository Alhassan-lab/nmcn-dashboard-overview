# Data layer — API seam

The entire dashboard reads through the [`Repository`](./repository.ts) interface
in `src/lib/data/repository.ts`. There is one current implementation,
`MockRepository`, that builds aggregates from a deterministic seed in
[`seed.ts`](./seed.ts).

When NMCN APIs become available, swap implementations without touching any UI.

## How to add a real data source

1. Create a new file, e.g. `src/lib/data/nmcn-api-repository.ts`, that
   `implements Repository`.
2. Inside it, call the real APIs (or query Postgres) and shape responses to the
   row types in `repository.ts` (`StateRow`, `InstitutionRow`, `LicenceSeriesRow`,
   etc.). The UI consumes those row shapes only — it does not care where they
   come from.
3. Update `getRepository()` to choose based on `DATASET_MODE`:

   ```ts
   export function getRepository(): Repository {
     if (process.env.DATASET_MODE === "live") {
       return new NmcnApiRepository();
     }
     return new MockRepository();
   }
   ```

4. Set the production env: `DATASET_MODE=live` and the appropriate API
   credentials.

The sample-data banner uses `repo.getMeta().mode`, so flipping to live mode
also tones down the banner automatically.

## Row contracts (summary)

- `getNationalOverview` — KPI strip on the overview page.
- `getStateRows` / `getLgaRows` — geographic tables and choropleth feeds.
- `getInstitutionRows`, `getInstitutionById`, `getInstitutionProgramQuotas` —
  institution roster (includes `rating`), detail page, quotas page.
- `getStateRatingRows` — mean / median institutional ratings and band mix by state.
- `getZoneChampions` — top-rated institution per geopolitical zone and FCT.
- `getRegistrationsByCadre`, `getRegistrationsByYear` — cadre-level history.
- `getCommunityNursingTotals` — community-stream summary tile.
- `getExamsByYear`, `getExamsByProgram`, `getExamsByState` — exam outcomes.
- `getLicenceDaily`, `getLicenceMonthly`, `getLicenceYearly`,
  `getLicenceTypeShare` — licensing throughput at three grains.
- `getVerificationsBreakdown`, `getVerificationsTrend`,
  `getVerificationsByDestination` — verification pipeline.
- `getEducators` — educator workforce roster.
- `getStudentLevelDistribution`, `getGenderBySchool` — people & pipeline.
- `getYearlyEducationEvents`, `getEducationEvents` — education-unit programs.

If you add new indicators, extend the `Repository` interface so the UI can
consume them via the same single import.

Institutional ratings (A–E and 0–100 pillar subscores) are computed in
[`institution-rating.ts`](./institution-rating.ts). Adjust weights, accreditation
mapping and curve shapes when official council rubrics replace the illustrative model.

