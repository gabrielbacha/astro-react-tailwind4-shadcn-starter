# AGENTS.md

Guidance for AI coding agents working in this repository. Humans should read [README.md](./README.md) first; this file captures the conventions and gotchas that are easy to get wrong.

## What this is

A statically generated Astro coming-soon starter: Astro 7 + React 19 (islands only) + Tailwind CSS 4 (CSS-first) + shadcn/ui conventions. Output is fully static and deploys to Cloudflare Workers as static assets (`wrangler.jsonc`). Package manager is **pnpm** (see `packageManager` in `package.json`); do not introduce npm/yarn lockfiles.

## Commands

- `pnpm dev` — dev server at http://localhost:4321
- `pnpm build` — runs `astro build` and indexes its completed output with Pagefind. It does not type-check; `pnpm check` does.
- `pnpm check` — read-only gate: format check → lint → typecheck → unit contracts. **Run this before finishing any change.**
- `pnpm fix` — auto-apply formatting and lint fixes
- `pnpm typecheck` — `astro check` on its own
- `pnpm test:built` — checks the built `dist/`: base-aware links, required files, the pinned shared files, and UTM tags on links to Gabriel's own sites
- `pnpm test:e2e` — Playwright tests against the built `dist/`
- `pnpm preview` — builds, then serves `dist/` through `wrangler dev` (the Workers runtime, with `_headers` and `_redirects`)
- `pnpm run deploy` — `wrangler deploy` (not `pnpm deploy`, which is a pnpm built-in)

CI (`.github/workflows/deploy.yml`) runs only by hand (`gh workflow run deploy.yml`; Actions minutes are limited, see `.github/README.md`): `pnpm check`, build, `pnpm test:built` and `pnpm test:e2e`, then `pnpm run deploy` to Cloudflare Workers from `main` unless the `deploy` input is off. It needs the `CLOUDFLARE_API_TOKEN` secret and the `CLOUDFLARE_ACCOUNT_ID` variable. Do not add `push`, `pull_request` or `schedule` triggers; a site deploys on push only when Gabriel asks. Run the checks locally first and keep `pnpm check` green. The runner is pinned to `ubuntu-24.04`, because Playwright 1.56 cannot install Chromium on newer Ubuntu; when you upgrade Playwright, check its supported Ubuntu versions before moving the runner.

## Code style (enforced, don't fight it)

Formatting is **oxfmt**, linting is **oxlint** — both configured in `.oxfmtrc.json` / `.oxlintrc.json` and run on staged files by a lefthook pre-commit hook.

- **Tabs** for indentation, double quotes, trailing commas, 120-col print width.
- Imports are auto-sorted (`sortImports`); Tailwind class lists inside `cn()` / `cva()` are auto-sorted. Don't hand-order either — run `pnpm fix`.
- TypeScript is strict (`astro/tsconfigs/strict` + `strictNullChecks`). No `any` escape hatches.
- Path alias `@/*` → `src/*`. Use it instead of long relative paths.

## Architecture conventions

- **`src/config/site.ts` is the single source of truth** for name, description, url, base, locale, theme colors, social links, `utmSource` and the `tracking` ids. Read from `siteConfig` rather than hardcoding.
- **Deployment overrides via env**, not code edits: `PUBLIC_SITE_URL` and `PUBLIC_BASE` are read in `astro.config.ts` through Vite's `loadEnv` (falling back to `siteConfig`); See `.env.example`. The deploy workflow reads them from repo Actions **variables**.
- **Base-aware asset paths**: never write a raw `/foo.png`. Use `getAssetPath("foo.png")` from `src/lib/utils.ts` so project-subpath deployments (`/repo/`) resolve correctly. `trailingSlash: "always"` is set — keep internal links consistent.
- **Tracking**: `WebsiteTracking.astro` loads `public/website-tracking.js` with the ids from `siteConfig.tracking`. That file is a copy of `website-tracking/runtime.js` in gabrielbacha.com-website, written by its `sync.mjs` (this template is in its list); never edit the copy. Empty ids send nothing.
- **Links to Gabriel's own sites** (gabrielbacha.com, mindfulapps.xyz, basestudio.dev, bacha.xyz, imperfectlabs.com) go through `ownLink(href, { content })` from `src/lib/own-link.ts`, which adds `utm_source` (`siteConfig.utmSource`), `utm_medium=referral`, `utm_campaign=cross_site` and the placement as `utm_content`, in lowercase snake_case. `pnpm test:built` fails on an untagged one. Links out to social profiles stay untagged.
- **Hosting files**: `public/_headers` (security headers, immutable `/_astro/*`) and `public/_redirects` (empty) are read by Cloudflare. `src/pages/llms.txt.ts` lists the site for AI agents; it belongs to the content feature.
- **React is islands-only.** Components under `src/components/ui/` are shadcn-style React primitives; they render statically unless a page adds a `client:*` directive. Don't assume hydration.
- **shadcn/ui**: config in `components.json` (new-york style, neutral base, CSS variables). Add primitives with the shadcn CLI; aliases (`@/components/ui`, `@/lib/utils`, etc.) are already wired.
- **Styling**: Tailwind 4 CSS-first. Design tokens and `@keyframes` live in `src/styles/global.css` (`@theme` block); prose overrides in `src/styles/typography.css`. Use theme tokens (`--foreground`, `--muted-foreground`, `--primary`, `--border`, …) so light/dark both work. Respect the existing `prefers-reduced-motion` block — new animations should degrade under it.
- **SEO**: page metadata flows through the typed `SeoData` contract (`src/types/seo.ts`) into `Head.astro`. Add meta via that contract, not ad-hoc `<meta>` tags in pages.

## Gotchas

- **`lucide-react` no longer ships brand icons** (Instagram, X/Twitter, etc.). The hero uses inline SVG paths for those — don't try to import them from lucide.
- **`vite` is a direct devDependency** because `astro.config.ts` imports `loadEnv` from it. Keep it in `package.json`.
- Theme is initialized by an inline script in `Head.astro` before paint to avoid FOUC; the `.dark` class on `<html>` drives the `dark:` variant. Don't move that logic into a hydrated component.
- `website-tracking.js` treats `localhost`, `127.0.0.1` and `*.workers.dev` as internal and sends nothing there, so `pnpm preview` and the tests never reach analytics.

## Before you finish

1. `pnpm check` passes (format, lint, typecheck, unit tests).
2. `pnpm build` and `pnpm test:built` succeed.
3. For visual/behavioral changes, verify in the browser in **both** light and dark and at a mobile width.
