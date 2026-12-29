# Astro Coming Soon Template

A minimal, theme-aware coming-soon starter built with Astro, React, and Tailwind CSS 4. It ships with a centered wordmark navbar, an in-flow responsive footer, shadcn/ui-style components, MDX-ready typography, and an explicit SEO stack. Everything is statically generated and deploys to Cloudflare Workers as static assets.

## ✨ Features

- **Animated hero** — masked grid backdrop, radial glow, pulsing "coming soon" badge, gradient headline, staggered fade-up entrance, and an optional social-links row
- **Responsive page shell** — accessible header, main content, footer, skip link, and mobile safe-area support
- **Theme toggle** — follows the visitor's system preference initially and persists explicit light/dark choices without a flash
- **SEO ready** — canonical URL, Open Graph, Twitter cards, JSON-LD, sitemap, `robots.txt`, and a generated web manifest
- **MDX typography** — Tailwind Typography with theme-aware `.prose` defaults
- **Removable content site** — typed Markdown/MDX collection, blog archive, article pages, tags, RSS, and privacy-friendly Pagefind search isolated under one feature directory
- **Shared website tracking** — the same GA4, GTM and PostHog runtime as Gabriel's other sites; empty IDs send nothing
- **Own-site UTM links** — `ownLink()` tags links to Gabriel's other sites, and the built-site check fails on an untagged one
- **Cloudflare Workers** — `wrangler.jsonc`, security headers in `public/_headers`, `public/_redirects`, `llms.txt`, and a deploy workflow you run by hand
- **Strict TypeScript** — typed site configuration, layout metadata, Astro components, and React helpers
- **Static-first React** — React and shadcn are available without hydrating the current page

## 🎨 Tech Stack

- **Framework:** [Astro](https://astro.build) 7.x
- **UI:** [React](https://react.dev) 19.x through `@astrojs/react`
- **Styling:** [Tailwind CSS](https://tailwindcss.com) 4.x with CSS-first configuration
- **Components:** [shadcn/ui](https://ui.shadcn.com) conventions using Radix Slot and CVA
- **Content:** [MDX](https://docs.astro.build/en/guides/integrations-guide/mdx/) and [Tailwind Typography](https://github.com/tailwindlabs/tailwindcss-typography)
- **Fonts:** [JetBrains Mono](https://www.jetbrains.com/lp/mono/) through self-hosted Fontsource files
- **SEO:** explicit typed metadata plus `@astrojs/sitemap` and `astro-robots-txt`
- **Hosting:** [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) static assets through a pinned `wrangler`
- **Icons:** [Lucide](https://lucide.dev)
- **Package manager:** [pnpm](https://pnpm.io) 11.11+

## 🚀 Quick Start

### Prerequisites

- **Node.js 24** recommended; Astro requires Node.js 22.12 or newer
- **pnpm 11.11+**

### Setup

<!-- project-init:start -->

To turn this boilerplate into a new project, run the one-shot initializer before starting development:

```bash
pnpm install
pnpm project:init
pnpm dev
```

The guided initializer sets the project identity, deployment defaults and the Cloudflare Worker name in
`wrangler.jsonc`, validates the generated site, replaces the
template Git history with a clean initial commit, and then removes itself. `PUBLIC_SITE_URL` and `PUBLIC_BASE` can
still override the generated defaults in deployment environments.

<!-- project-init:end -->

For an existing configured project:

```bash
git clone https://github.com/your-username/your-repo.git
cd your-repo
pnpm install
pnpm dev
```

Open [http://localhost:4321](http://localhost:4321).

### Scripts

| Script                            | Description                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `pnpm dev`                        | Start the development server                                                    |
| `pnpm build`                      | Build with Astro, then index `dist/` with Pagefind (no type check)              |
| `pnpm build:astro`                | Build with Astro without indexing search                                        |
| `pnpm content:index`              | Generate the Pagefind index from `dist/`                                        |
| `pnpm preview`                    | Build, then serve `dist/` through `wrangler dev` (the Workers runtime)          |
| `pnpm project:init`               | Configure a new project, reset Git, then self-remove                            |
| `pnpm lint` / `pnpm lint:fix`     | Check or fix JavaScript and TypeScript lint issues                              |
| `pnpm format` / `pnpm format:fix` | Check or fix repository formatting                                              |
| `pnpm typecheck`                  | Run `astro check`                                                               |
| `pnpm check`                      | Run read-only formatting, lint, and type checks, then the unit tests            |
| `pnpm test`                       | Run the unit tests                                                              |
| `pnpm test:built`                 | Check the built `dist/`: links, required files, shared files, own-site UTM tags |
| `pnpm test:e2e`                   | Run the Playwright tests against the built `dist/`                              |
| `pnpm run deploy`                 | Deploy `dist/` to Cloudflare Workers with `wrangler deploy`                     |
| `pnpm fix`                        | Apply formatting and lint fixes                                                 |

Lefthook installs through the `prepare` script and formats or lints supported staged files before a commit.

## ⚙️ Configuration

Site-wide settings have one source of truth in `src/config/site.ts`:

```ts
export const siteConfig = {
	name: "Your Brand",
	description: "A modern, minimal coming-soon landing page built with Astro, React, and Tailwind CSS.",
	url: "https://example.com",
	base: "/",
	language: "en",
	locale: "en_US",
	utmSource: "",
	tracking: {
		siteId: "",
		gaId: "",
		gtmId: "",
		posthogKey: "",
		posthogHost: "",
	},
	themeColor: {
		light: "#ffffff",
		dark: "#0a0a0a",
	},
	navigation: [
		{ label: "Blog", href: "blog/" },
		{ label: "Tags", href: "tags/" },
		{ label: "Search", href: "search/" },
	],
	socialMedia: {
		instagram: undefined,
		twitter: undefined,
	},
};
```

- `url` drives Astro's canonical URLs, sitemap, Open Graph URLs, and robots output.
- `base` defaults to `/`, which is what a Worker on its own domain serves. Set a path such as `/docs/` only when the site lives under one.
- Routes use a consistent trailing slash so sitemap and canonical URLs remain stable at both root and subpath deployments.
- Social links are optional and are not rendered until valid URLs are configured.
- `tracking` holds public IDs for the shared tracking script (`siteId` from `website-tracking/sites.mjs` in gabrielbacha.com-website, GA4, GTM, PostHog key and host). Each empty value turns that service off.
- `utmSource` is the site's campaign source in lowercase snake_case, such as `mindful_apps`. `ownLink()` needs it.

### Environment variables

Deployment-specific values can override `siteConfig` without code changes. All are optional and public build-time values (see `.env.example`):

| Variable          | Overrides         | Example               |
| ----------------- | ----------------- | --------------------- |
| `PUBLIC_SITE_URL` | `siteConfig.url`  | `https://example.com` |
| `PUBLIC_BASE`     | `siteConfig.base` | `/docs/`              |

Locally, copy `.env.example` to `.env`. For the deploy workflow, set them as repository Actions **variables**; it passes them to the build.

### Tracking and links to Gabriel's other sites

`src/components/head-nav-footer/WebsiteTracking.astro` loads `public/website-tracking.js` with the IDs from `siteConfig.tracking`. The script is a copy of `website-tracking/runtime.js` in the gabrielbacha.com-website repository; its `sync.mjs` keeps this copy current, so do not edit it here. It sends nothing from `localhost`, `127.0.0.1` or `*.workers.dev`.

Write every link to gabrielbacha.com, mindfulapps.xyz, basestudio.dev, bacha.xyz or imperfectlabs.com through `ownLink()`:

```astro
---
import { ownLink } from "@/lib/own-link";
---

<a href={ownLink("https://gabrielbacha.com/", { content: "footer_personal_website" })}>Gabriel Bacha</a>
```

It adds `utm_source` (`siteConfig.utmSource`), `utm_medium=referral`, `utm_campaign=cross_site` (or the `campaign` you pass) and `utm_content`, and leaves links to the site's own host unchanged. `pnpm test:built` fails on a built link to one of those sites without source, medium and campaign; the host list is the `ownSites` constant in `scripts/check-built.mjs`.

### Homepage and SEO

- Edit the homepage copy and CTA links in `src/pages/index.astro`.
- The hero's social-links row renders only when `siteConfig.socialMedia` entries are set; brand icons are inline SVGs (current `lucide-react` no longer ships them).
- Entrance animations use the `animate-fade-up` utility defined in `src/styles/global.css` and are disabled under `prefers-reduced-motion`.
- Page metadata uses the typed `SeoData` contract in `src/types/seo.ts`.
- `Head.astro` emits one title, canonical metadata, social previews, theme metadata, and sanitized JSON-LD.
- The 404 page is explicitly marked `noindex, follow`.

### Branding assets

Replace the placeholder files in `public/` with your own favicon, app icons, and 1200×630 Open Graph image. The web manifest is generated from `siteConfig`, so names, theme colors, and base-aware icon paths stay synchronized.

### Theme and fonts

- The first visit follows `prefers-color-scheme`; clicking the navbar toggle saves `light` or `dark` in local storage under the `theme` key.
- Theme initialization runs before the stylesheet is painted, avoiding a light/dark flash.
- Colors use shadcn-style tokens in `src/styles/global.css`.
- JetBrains Mono loads locally through `CustomFont.astro`; replace the Fontsource import and font tokens to change it.
- Animations and transitions are CSS-only and effectively disabled for visitors who prefer reduced motion.

### MDX and typography

MDX support is enabled. Wrap rendered content in `prose` for the theme-aware typography layer:

```astro
<article class="mx-auto prose">
	<Content />
</article>
```

Override the prose tokens or content rules in `src/styles/typography.css`.

### Optional content site

The starter includes an isolated static content module under `src/features/content-site/`. It owns its collection schema, posts, components, queries, RSS generation, and search interface. Astro-required files in `src/pages/` and `src/content.config.ts` remain thin adapters.

Three published example posts demonstrate MDX, tags, covers, dates, and missing-cover fallbacks. A fourth draft file appears in development but is excluded from production routes, RSS, and search. See the module's [authoring and removal guide](./src/features/content-site/README.md) for its frontmatter contract and exact deletion steps.

## 🏗️ Project Structure

```text
.
├── public/                         # Icons, Open Graph image, _headers, _redirects, website-tracking.js
├── src/
│   ├── components/
│   │   ├── head-nav-footer/        # Head metadata, navbar, footer, font loader
│   │   ├── ui/                     # shadcn-style React primitives
│   │   └── utilities/              # Static-first Astro utilities such as ThemeToggle
│   ├── config/site.ts              # Typed site-wide configuration
│   ├── features/content-site/       # Optional blog, tags, RSS, and search module
│   ├── layouts/Layout.astro        # Accessible header/main/footer shell
│   ├── lib/utils.ts                # cn() and base-aware asset paths
│   ├── lib/own-link.ts             # ownLink(): UTM tags for links to Gabriel's other sites
│   ├── pages/                      # Homepage, 404, generated manifest, and llms.txt
│   ├── styles/                     # Tailwind tokens and prose overrides
│   └── types/seo.ts                # Typed page metadata contract
├── astro.config.ts                 # Astro integrations and shared URL/base settings
├── components.json                 # shadcn/ui configuration
├── wrangler.jsonc                  # Cloudflare Worker: name, static assets, custom domains
└── tsconfig.json
```

## 🚢 Deployment

The site deploys to Cloudflare Workers as static assets. `wrangler.jsonc` names the Worker (`pnpm project:init` writes it) and serves `dist/` with the generated 404 page. Cloudflare applies `public/_headers` (HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer and permissions policy, and an immutable cache for `/_astro/*`) and `public/_redirects`, which starts empty.

`pnpm preview` builds and serves the result through `wrangler dev`, so you test the same runtime and headers. `pnpm run deploy` deploys from your machine.

The workflow at `.github/workflows/deploy.yml` runs only when you start it by hand: pushes and pull requests do not trigger it (see `.github/README.md`). It runs `pnpm check`, builds, runs `pnpm test:built` and the browser tests, and then deploys that `dist/` from `main` unless you clear the `deploy` input. Before using it:

1. Add the repository secret `CLOUDFLARE_API_TOKEN` (Account → Workers Scripts → Edit; for custom domains also Zone → Workers Routes → Edit and Zone → DNS → Edit) and the variable `CLOUDFLARE_ACCOUNT_ID`.
2. To serve your own domain, uncomment `"workers_dev": false` and `routes` together in `wrangler.jsonc` and list the domains. Until then the site is on its `workers.dev` address. Preview URLs (`"preview_urls": false`) are off in both cases.
3. Optionally set `PUBLIC_SITE_URL` and `PUBLIC_BASE` as repository variables, or keep them in `siteConfig`.
4. Run the workflow from the Actions tab, or with `gh workflow run deploy.yml`.

## 📄 License

[MIT](./LICENSE) — free to use, modify, and distribute.

## Template maintenance

The Astro starter owns the portable contract in `template-maintenance/site-contract.ts`. This starter and the news template (a separate private repository) keep checked copies for independent use. It also owns three shared files, `check-built.mjs`, `serve-built.mjs` and `deploy-workers.yml` (copied to `.github/workflows/deploy.yml`). Run `node scripts/update-template-contracts.mjs` in the owning starter checkout to update both copies; `--check` verifies them. Each copy records its source and SHA-256 revisions in `src/lib/shared/site-contract-origin.json`, and `pnpm test:built` fails when a shared file differs from its pinned hash. Visual components and content schemas stay local.

Pre-commit checks staged bytes and staged configuration with installed local tools. It never repairs or stages working files. Use the explicit fix command, review changes, then stage selected hunks. `pnpm check` runs source checks and unit contracts; `pnpm build` produces the site and does not type-check. `pnpm test:built` checks the build and `pnpm test:e2e` runs the browser tests against it. No deployment is performed by local checks.
