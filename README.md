# Vithaha.OS — Vithahaselvi Haribalajhee Portfolio

An interactive Windows XP-inspired desktop portfolio (**Vithaha.OS**) built with Next.js 14, TypeScript, Tailwind CSS, and Framer Motion — paired with a toggleable **Classic View** scroll layout (and default mobile view).

## Screenshots

> Add production screenshots here (e.g. captured via Playwright in `tests/e2e/screenshots/`):
>
> - **Desktop Shell & Bento Dashboard**: `tests/e2e/screenshots/app-dashboard.png`
> - **Git History Timeline**: `tests/e2e/screenshots/app-timeline.png`
> - **J.A.R.V.I.S. Portfolio HUD**: `tests/e2e/screenshots/app-jarvis.png`
> - **Projects Explorer**: `tests/e2e/screenshots/app-projects.png`
> - **Mobile View**: `tests/e2e/screenshots/03-mobile.png`

## Features & Architecture

- **XP Desktop Shell (`src/components/os/`)**:
  - Draggable, corner-resizable windows using `translate3d` transforms (zero layout thrash during drag) and `z-index` focus stacking (`DesktopContext`).
  - Two-column XP Start Menu, Taskbar with open-window tabs and live clock, and a Bliss-style CSS gradient wallpaper.
  - HUD bootloader (`BootScreen`) shown once per browser session (`sessionStorage`) with a Skip button and automatic bypass under `prefers-reduced-motion` or `?boot=off`.
  - **Classic View** toggle in both the Taskbar and Start Menu (`localStorage` persisted), plus a `Vithaha.OS` switch button in `Navbar`.
- **Built-In Applications (`src/components/apps/`)** *(lazy-loaded via `next/dynamic`)*:
  - **Bento Dashboard (`BentoDashboardApp`)**: Responsive `ResizeObserver`-driven bento grid with profile, InsightsBricks AI internship, metrics, `Now`, skills preview, featured projects, and quick-launch tiles.
  - **Git Timeline (`GitTimelineApp`)**: Animated SVG git-graph with branch lanes (`internship`, `projects`, `hackathons`, `education`), filter chips, `git show` diff view, and narrow-window reflow.
  - **J.A.R.V.I.S. HUD (`JarvisHudApp`)**: Sci-fi SVG reticle HUD with skill-matrix gauges, typing animation, command history (`ArrowUp`/`ArrowDown`), quick-command chips, OS window actions, and pluggable `JarvisHandler` (`src/lib/jarvisEngine.ts`).
  - **Projects Explorer (`ProjectsApp`)**: Category sidebar (`All`, `Non-Academic`, `Academic`) with counts, keyboard navigation, and Problem/Solution/Stack/GitHub inspector.
  - **System Properties (`SkillsAndBioApp`)**: Tabbed General, Experience, Skills, and Activities viewer.
  - **Contact (`ContactApp`)**: Direct email (with copy-to-clipboard), phone, LinkedIn, and GitHub links.
- **SEO & Accessibility**:
  - Self-hosted `.woff2` fonts via `next/font/local` (`src/lib/fonts.ts`) — zero external font requests.
  - Generated Open Graph image (`src/app/opengraph-image.tsx`), `robots.ts`, `sitemap.ts`, canonical URL, JSON-LD `Person` schema, and semantic `<noscript>` SSR fallback.
  - Verified with `@axe-core/playwright` and Lighthouse.

## Tech Stack

- **Framework**: Next.js 14 (App Router), React 18, TypeScript 5
- **Styling**: Tailwind CSS 3 + XP Luna CSS variables (`src/app/globals.css`)
- **Animations & Icons**: Framer Motion 12, Lucide React
- **Testing**: Playwright + `@axe-core/playwright`

## Data-Driven Customization

All portfolio content lives in `src/data/` so you can update content without editing UI components:

### Update Profile, CGPA, Stats & Availability
Edit `src/data/profile.ts`:
- `PLACEHOLDER_CGPA` and `PLACEHOLDER_STATS` at the top of the file update all views at once.
- `AVAILABILITY_STATUS` controls the status badge across the OS shell, Start menu, dashboard, and Classic View.

### Add a Project
Append a new `Project` object to `projects` in `src/data/projects.ts` (set `featured: true` to highlight it on the Bento Dashboard).

### Add a Timeline Commit
Append a `TimelineCommit` entry to `timelineCommits` in `src/data/timeline.ts` with `id`, `branch` (`"education" | "projects" | "hackathons" | "internship"`), `sortDate` (`YYYY-MM-DD`), `title`, `summary`, and `details`. Short hashes and newest-first sorting are computed automatically.

### Add a New OS App
1. Create your app component under `src/components/apps/MyNewApp.tsx`.
2. Add one lazy-loaded `dynamic(...)` entry to `apps` in `src/data/apps.ts` (`id`, `title`, `shortTitle`, `description`, `icon`, `iconBg`, `defaultSize`, `component`). The desktop shortcut, Start Menu item, and window manager wire it automatically.

### Configure Site URL & Mobile Default View
Edit `siteConfig` in `src/data/site.ts`:
- `url`: Canonical domain used for metadata, Open Graph, `robots.txt`, `sitemap.xml`, and JSON-LD.
- `defaultViewDesktop` / `defaultViewMobile`: Controls initial view (`"os"` or `"classic"`) when no `localStorage` preference is saved.

## Scripts

```bash
npm run dev     # Start local development server
npm run build   # Build optimized production bundle
npm run start   # Serve production build locally
npm run lint    # Run ESLint checks
npm run e2e     # Run Playwright + axe-core end-to-end tests
```

## Deployment (Vercel)

No environment variables are required to build or run this portfolio.

1. Push the `main` branch to GitHub (`https://github.com/vithaha05/portfolio`).
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**, Build Command: `npm run build`).
3. Deploy — `robots.txt`, `sitemap.xml`, and `/opengraph-image` are generated automatically.
4. *(Optional)* If attaching a custom domain in Vercel Project Settings → Domains, update `siteConfig.url` in `src/data/site.ts` to match your domain and redeploy.
