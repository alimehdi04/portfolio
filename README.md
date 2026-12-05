# Ali Mehdi Naqvi: portfolio

Personal site for Ali Mehdi Naqvi, a final-year Computer Engineering student at Jamia Millia
Islamia looking for an SDE, backend or AI engineering internship from January 2027. It shows
the projects with measured results, a resume, a short blog and a way to get in touch.

**Live:** https://alimehdinaqvi-me.vercel.app

For the full write-up (pages, content model, design decisions and what was fixed), see
[docs/project-summary.md](docs/project-summary.md).

## Stack

- Next.js 15 (App Router) with React 19 and TypeScript
- Tailwind CSS 3, with Archivo and IBM Plex Mono via `next/font`
- Sanity 3 for content, queried with GROQ through `next-sanity`
- Web3Forms for the contact form
- Hosted on Vercel. Pages refresh from Sanity every 60 seconds, so content edits go live
  without a redeploy.

## Repo layout

```
Portfolio-frontend/portfolio/   Next.js site (what Vercel deploys)
Portfolio-Sanity/               Sanity Studio, schemas and seed scripts
docs/project-summary.md         Project write-up
```

## Run it locally

You need Node.js 18.18 or newer (20 or newer recommended).

### Site

```bash
cd Portfolio-frontend/portfolio
```

```bash
npm install
```

Create `Portfolio-frontend/portfolio/.env.local`:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_TOKEN=a_read_only_sanity_token
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
# Optional. Used for robots.txt, the sitemap and page metadata.
# Defaults to https://alimehdinaqvi-me.vercel.app
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use a **read-only** Sanity token. Anything starting with `NEXT_PUBLIC_` can end up in the
browser if a client component ever uses it.

```bash
npm run dev
```

The site runs at http://localhost:3000. Before pushing, run both checks:

```bash
npm run lint
```

```bash
npm run build
```

### Sanity Studio

```bash
cd Portfolio-Sanity
```

```bash
npm install
```

Create `Portfolio-Sanity/.env.local`:

```bash
SANITY_STUDIO_PROJECT_ID=your_sanity_project_id
SANITY_STUDIO_DATASET=production
SANITY_STUDIO_STUDIO_HOST=your_studio_hostname
```

```bash
npm run dev
```

Studio runs at http://localhost:3333.

### Seed content

Two scripts write content from the facts in the project notes. They change the live dataset,
so read them before running. Log in first:

```bash
npx sanity login
```

Then, from `Portfolio-Sanity/`, run whichever you need. The first writes the five featured
projects, the second the About page content:

```bash
npx sanity exec scripts/seed-projects.ts --with-user-token
```

```bash
npx sanity exec scripts/seed-profile.ts --with-user-token
```

Running a script again overwrites the fields it sets, so make lasting edits in the script.

## Deploy

Vercel builds every push. Production builds come from `main`, and other branches get
preview URLs.

The project's **Root Directory** must be `Portfolio-frontend/portfolio`. Add the same
`NEXT_PUBLIC_*` variables as above under Settings, then Environment Variables.

## Contact

- Email: alimehdinaqvi05@gmail.com
- GitHub: https://github.com/alimehdi04
- LinkedIn: https://linkedin.com/in/alimehdinaqvi
