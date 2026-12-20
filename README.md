# zapier-jobspipe

JobsPipe on Zapier: instant triggers for new matching job postings and for companies that start hiring, plus job, company, tech-stack and salary searches.

## What it does

| Kind | Key | What it does | Endpoint |
|---|---|---|---|
| Trigger (instant) | `new_job_match` | A new posting matches the filters | `POST /api/alerts` (mode `jobs`, webhook to the Zap) |
| Trigger (instant) | `new_hiring_company` | A company posts a matching job, once per company | `POST /api/alerts` (mode `companies`) |
| Search | `find_jobs` | Live postings by title, company, place, technology | `POST /v1/jobs/search` |
| Search | `find_hiring_companies` | Companies with matching postings | `POST /v1/jobs/companies` |
| Search | `find_company` | One company by website | `GET /v1/companies/{key}` |
| Search | `company_tech_stack` | Technologies from a company's postings | `GET /v1/companies/{key}/technologies` |
| Search | `companies_using_technology` | Companies that use a technology | `POST /v1/companies/search` |
| Search | `salary_benchmark` | Advertised pay percentiles for a role | `POST /v1/insights/salary/benchmark` |
| Action | `scan_website` | Live tech-stack scan of a website | `POST /v1/stack/scan` |

The triggers are REST hooks on JobsPipe Signals: turning a Zap on creates a signal whose webhook destination is the Zap's URL, turning it off deletes it. Nothing polls, so a quiet day costs nothing. Each delivered match costs 1 credit, as for any signal. Webhook destinations need the Builder package or above.

Auth is an API key (`jp_live_…`) sent as `Authorization: Bearer`, tested against `GET /v1/account`.

## Develop

```sh
npm install
npm test
```

Tests use `nock`, never the live API, and include Zapier's own schema validation.

## Publish (owner)

1. `npm install -g zapier-platform-cli` then `zapier login` as the `@jobspipe.dev` admin.
2. `zapier register "JobsPipe"` once, which writes `.zapierapprc`. Commit it.
3. `zapier push`.
4. In developer.zapier.com fill the listing:
   - Description: `JobsPipe is a live job-postings API that turns hiring into sales signals across 60+ sources.`
   - Logo: `assets/logo-512.png` (square, 512 px, RGBA).
   - Category: Developer Tools / Lead Management. Homepage: https://jobspipe.dev.
5. Test account for Zapier review: a JobsPipe account for `integration-testing@zapier.com` on Builder with credits.
6. Build one live Zap per trigger, search and action, each with a successful run, then submit for review.
