# Ahmad Radwan — Portfolio (Angular 20 + Tailwind)

Single-page portfolio. All content is JSON-driven — change copy, links, and list items without touching code.

## Stack

- Angular 20 (standalone components, signals, OnPush)
- Tailwind CSS 3.4 (with `[data-theme="dark"]` / `[data-theme="light"]` attribute strategy)
- FontAwesome Free (CSS)
- Formspree (contact form)
- Deployed to Cloudflare Pages via GitHub

## Getting started

```bash
npm install
npm start            # http://localhost:4200
npm run build        # production build -> dist/portfolio/browser
```

## Editing content

All editable content lives in `src/assets/content/`:

| File               | What it controls                                    |
| ------------------ | --------------------------------------------------- |
| `profile.json`     | Name, title, location, email, photos, resume path   |
| `hero.json`        | Landing section — typewriter, bio, CTAs, badges     |
| `nav.json`         | Side-nav items (add/remove a line = add/remove tab) |
| `about.json`       | About section: paragraphs, skills, education, certs |
| `experience.json`  | Timeline jobs (array — add / reorder freely)        |
| `projects.json`    | Project cards + category filters                    |
| `contact.json`     | Formspree URL, form fields, contact items           |
| `social.json`      | Social links shown in hero and footer               |
| `meta.json`        | SEO title, description, canonical URL, OG image     |

Anything marked `TODO:` in those files is a placeholder to replace (GitHub URL, Formspree form ID, LinkedIn URL, exact start dates, etc.).

## Assets to drop in

- `src/assets/resume.pdf` — your CV (used by the Download CV button)
- `src/assets/images/profile.jpg` — hero photo
- `src/assets/images/about.jpg` — about-section photo
- `src/assets/images/projects/*.png` — one image per project
- `src/assets/images/og.png` — social share image (1200×630)
- `public/favicon.svg` — site favicon

## Themes

Dark / light is toggled by setting `data-theme` on `<html>`. All colors come from CSS variables in `src/styles.css`. To tweak the palette, change the variables under `[data-theme="dark"]` or `[data-theme="light"]` — every component follows automatically.

## Adding a new section (modular)

1. Generate the component: `src/app/sections/<name>/<name>.component.ts`
2. Add its content file: `src/assets/content/<name>.json` (and the interface in `core/models/content.model.ts`)
3. Wire it into `ContentService` — one signal + one `forkJoin` entry
4. Import + place the component tag in `src/app/app.component.html`
5. Add an entry to `nav.json` if it should appear in the side nav

No other file changes needed. Removing a section is the reverse.

## Cloudflare Pages deployment

1. Push this repo to GitHub.
2. In Cloudflare Pages → Create project → Connect to GitHub → pick the repo.
3. Build settings:
   - **Framework preset:** Angular
   - **Build command:** `npm run build`
   - **Build output directory:** `dist/portfolio/browser`
   - **Node version:** 20 or 22
4. Deploy. The `public/_redirects` file (`/* /index.html 200`) is copied into the build and ensures deep links / hash-only URLs work.

## Folder map

```
src/
├── app/
│   ├── core/
│   │   ├── models/       # Typed interfaces for every JSON file
│   │   └── services/     # ContentService / ThemeService / ScrollService
│   ├── shared/           # Reusable UI pieces (section headers, etc.)
│   ├── layout/           # Side nav, theme toggle, footer
│   ├── sections/         # One folder per page section
│   ├── app.component.ts  # Composes layout + sections
│   ├── app.config.ts     # DI providers + content bootstrap
│   └── app.routes.ts
├── assets/
│   ├── content/          # ALL EDITABLE TEXT / LINKS
│   ├── images/
│   └── resume.pdf
└── styles.css            # Tailwind + theme vars + layout helpers
```



