# GitHub Actions: run by hand only

The private repos share a monthly Actions quota. In December 2026 a few dozen hand-started runs used about 90% of it in four days, so every workflow here starts only when someone starts it.

## Rules

- **No automatic triggers.** `workflows/deploy.yml` runs only by hand (`workflow_dispatch`): from the Actions tab or with `gh workflow run deploy.yml`. Do not add `push`, `pull_request` or `schedule` triggers. A site deploys on push only when Gabriel asks for that site.
- **Check, then deploy.** One run installs, runs `pnpm check`, builds, runs `pnpm test:built` and the Playwright tests, and then deploys that same `dist/` to Cloudflare Workers with `pnpm run deploy`. The deploy step runs only on `main` and only while the `deploy` input is ticked; untick it for a check-only run.
- **Linux only.** The job runs on `ubuntu-24.04`, pinned because Playwright 1.56 cannot install Chromium on newer Ubuntu. Check Playwright's supported Ubuntu versions before you move it.
- **Timeouts and concurrency.** The job has `timeout-minutes`, and a new run replaces an older one on the same branch.
- **Pinned file.** `deploy.yml` is a copy of `template-maintenance/deploy-workers.yml` from the Astro starter template, and `pnpm test:built` fails when it differs from the hash in `src/lib/shared/site-contract-origin.json`. Change the source in the starter, then run `node scripts/update-template-contracts.mjs` there.

## Before you start a run

1. Run `pnpm check`, `pnpm build`, `pnpm test:built` and `pnpm test:e2e` on your own machine. Reproduce a failure locally; do not use CI to debug.
2. Set the repository secret `CLOUDFLARE_API_TOKEN` (Account → Workers Scripts → Edit; for custom domains also Zone → Workers Routes → Edit and Zone → DNS → Edit) and the variable `CLOUDFLARE_ACCOUNT_ID`. `PUBLIC_SITE_URL` and `PUBLIC_BASE` are optional variables that override `siteConfig`.

If checks must run more often, ask Gabriel first.
