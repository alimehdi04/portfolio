# Portfolio: project summary

Personal portfolio for Ali Mehdi Naqvi, built to get an SDE, backend or AI engineering
internship from January 2027 (full-time from June 2027). A recruiter spends about 30
seconds on it, so every page answers three questions: what has he built, does it work,
and can he explain it.

- Live site: https://alimehdinaqvi-me.vercel.app
- Repo: https://github.com/alimehdi04/portfolio

## Tech stack

| Layer | What | Version |
|---|---|---|
| Framework | Next.js App Router, React Server Components | Next 15.5.29, React 19 |
| Language | TypeScript | 5 |
| Styling | Tailwind CSS with a small set of custom colour tokens | 3.4 |
| Fonts | Archivo (text), IBM Plex Mono (numbers, links, dates) via `next/font` | |
| Content | Sanity (headless CMS), queried with GROQ through `next-sanity` | Sanity 3.68, next-sanity 9 |
| Contact form | Web3Forms (form posts straight from the browser to its API) | |
| Hosting | Vercel, Root Directory set to `Portfolio-frontend/portfolio` | |

Pages are built ahead of time and refreshed from Sanity every 60 seconds (Incremental
Static Regeneration), so an edit in Sanity Studio shows up on the live site within a
minute without a redeploy.

## Repo structure

```
Portfolio/
├── CLAUDE.md                     Facts, writing rules and design rules for the site
├── README.md
├── docs/
│   └── project-summary.md        This file
├── Portfolio-frontend/portfolio/ The Next.js site (what Vercel deploys)
│   ├── app/
│   │   ├── layout.tsx            Fonts, metadata, header, footer, skip link
│   │   ├── page.tsx              Home: Hero + featured Projects
│   │   ├── about/page.tsx        About (bio, experience, education, achievements, tools)
│   │   ├── projects/page.tsx     All projects
│   │   ├── blog/page.tsx         Blog index
│   │   ├── blog/[slug]/page.tsx  One blog post
│   │   ├── contact/page.tsx      Contact details + ContactForm.tsx (Web3Forms)
│   │   ├── not-found.tsx         404 page
│   │   ├── robots.ts             /robots.txt
│   │   ├── sitemap.ts            /sitemap.xml (pages + every blog post)
│   │   └── api/revalidate.ts     Old webhook handler; not wired up (see "Known gaps")
│   ├── components/
│   │   ├── Navbar.tsx            Fixed header, active page, Resume button, mobile menu
│   │   ├── Footer.tsx            Availability, email, site links, profiles
│   │   ├── Hero.tsx              Home hero and the "measured" numbers panel
│   │   ├── Projects.tsx          Sanity queries + ProjectRows (shared by home and /projects)
│   │   ├── PageHeader.tsx        Title + intro used by inner pages
│   │   └── PortableBody.tsx      Styles for Sanity rich text in blog posts
│   ├── lib/site.ts               Site URL and date formatting
│   ├── public/resume.pdf         The downloadable resume
│   ├── sanity.ts                 Sanity client
│   ├── styles/global.css         Base styles, hero grid, focus ring, reduced motion
│   └── tailwind.config.ts        Colour and font tokens
└── Portfolio-Sanity/             Sanity Studio (content editing)
    ├── schemaTypes/              project, profile, blog, author
    └── scripts/
        ├── seed-projects.ts      Writes the five featured projects
        └── seed-profile.ts       Writes the About page content
```

## Pages

| Route | What's on it | Where the content comes from |
|---|---|---|
| `/` | Name, two lines about Ali, Download resume / Email me, four measured numbers with links, then the five featured projects | Hero copy in `Hero.tsx`; projects from Sanity (`featured == true`) |
| `/projects` | Every project. Featured ones first, then earlier web projects | Sanity `project` |
| `/about` | Bio, experience with highlights, education, achievements, tools used | Sanity `profile` |
| `/blog` | Posts, newest first, with date and first paragraph | Sanity `blog` |
| `/blog/[slug]` | One post with styled headings, lists and inline code | Sanity `blog` |
| `/contact` | Email, GitHub, LinkedIn, LeetCode, resume, and a message form | Code + Web3Forms |
| `/resume.pdf` | The resume | `public/resume.pdf` |
| any other URL | 404 page with links back to Home, Projects and Blog | Code |

The header shows on every page with a Resume button, so the resume and contact are one
click away from anywhere.

## Content model (Sanity)

- **project**: title, slug, summary, result (required when featured), decision, stack,
  featured, order, githubLink, projectLink, plus the older description and image.
- **profile** (one document): name, bio paragraphs, off-the-clock paragraphs, experience
  (company, role, location, dates, highlights), education, skills, achievements.
- **blog**: title, slug, content (rich text), createdAt, author.
- **author**: name, about, image.

Both seed scripts use facts listed in `CLAUDE.md`. The one exception is the
"Off the clock" text in `seed-profile.ts`, which comes from Ali's own account. Run them from `Portfolio-Sanity/`
after `npx sanity login`:

```bash
npx sanity exec scripts/seed-projects.ts --with-user-token
```

```bash
npx sanity exec scripts/seed-profile.ts --with-user-token
```

Re-running a script overwrites the fields it sets, so make lasting edits in the script.
`seed-projects.ts` never touches `decision`, `description` or `image`.

## How the home page was fixed

What was wrong:
- The hero read "I'm a" followed by a typewriter that rendered empty on the server and
  blanked between every role ("Web Developer, Problem Solver, Tech Enthusiast"). Google,
  link previews and slow phones saw nothing after "I'm a".
- Generic template look: "Hi, I'm" with a purple-to-cyan gradient name, Arial,
  "exceptional digital experiences that make an impact".
- The resume was from 2024 and the projects shown were SpendWise, Crush Sprint, Text To
  Speech and NASA Image Search, none of the backend or AI work.
- `revalidate` was exported from components, where Next.js ignores it, so the home page
  was fully static and never picked up Sanity edits.

What changed:
- New hero with static copy, so it's in the HTML before any script runs. "Download
  resume" and "Email me" sit at the top. A panel of real numbers (500+ concurrent
  sessions, 100+ concurrent users, about 70% less LLM context, 300+ LeetCode problems)
  links each one to its source.
- One visual direction for the whole site: an engineering notebook. Dark ink background,
  faint graph-paper grid in the hero, warm off-white text, one accent colour, Archivo and
  IBM Plex Mono. No motion. (The accent was amber at first; see "Personal touches".)
- The project section shows the five real projects (RAGForge, vtest-agent, FetchMyOffer,
  Extracto, ClaimCheck) as rows: result line first, then what it does, then the stack.
- `revalidate` moved into the page file. New resume PDF. Next.js upgraded from 15.1.2 to
  15.5.29 for a critical security advisory. Removed the `react-type-animation` package.

## How the projects page was fixed

- The old page was a card grid with an image, a date and three clamped lines. Once the
  new projects were in Sanity (they have no image or date), it would have shown "No Image
  Available" and "Invalid Date" on each.
- It now uses the same rows as the home page, sorted with featured projects first in
  their set order, then older ones newest first. The sort ranks `featured == true`
  explicitly because Sanity sorts a missing value ahead of `true`.
- Project titles use `h2` on this page and `h3` on the home page, so the heading outline
  stays valid in both places.

## How the header, footer and other pages were fixed

- **Header**: solid bar so page content never shows through it. Shows the full name,
  marks the current page, and has a Resume button. The mobile menu has proper labels
  ("Open menu" / "Close menu"), the icons were the wrong way round in the code comments,
  and it closes after you pick a page.
- **Footer**: says Ali is available for an internship from January 2027, shows the email,
  links every page and the resume, and adds LeetCode. Removed "Building digital
  experiences that make a difference" and "Built with Next.js and Tailwind CSS".
- **About**: was a stack of light grey cards with "passionate Web Developer" copy, the old
  Pregrad role, "Present" on The Jamia Review and an old skills list. Now reads from new
  profile fields: three plain bio paragraphs, experience with one-line highlights and real
  numbers, education, achievements, and the tools used in the projects.
- **Blog**: the list is now newest first with dates and the first paragraph. Posts were
  styled with `prose`, but the Tailwind typography plugin isn't installed, so headings and
  lists had no styling. Added styles for exactly what the posts use. Fixed
  `generateStaticParams`, which returned the wrong shape, so posts now pre-render.
  A missing post now returns a real 404.
- **Contact**: dark form matching the site, email and profiles shown first, clear status
  messages, and the empty-form check runs before anything is sent.
- **404**: new page in the site's style with links back.
- **Head tags and SEO**: removed the hand-written `<head>` in the layout that duplicated
  charset, viewport and title tags. Pages now get titles like "About | Ali Mehdi Naqvi".
  Added `robots.txt` and `sitemap.xml`; the missing robots.txt was why the live SEO score
  was 91.
- Added a "Skip to content" link, a visible focus ring, and a reduced-motion rule.

## Personal touches

Ali supports Liverpool and plays EA FC. These are kept subtle so the engineering work stays
the focus, and use words and colour only: no club crest, logos, kits, EA FC artwork or
song lyrics.

- **Accent colour**: red (`#EF5A5F`) replaced amber. The Tailwind token is now `accent`,
  so classes read `text-accent`, `bg-accent` and so on. It's brighter than the club's own
  red (`#C8102E`) on purpose: that red is only 3.1:1 on the ink background and fails
  WCAG AA for text, while `#EF5A5F` is 5.45:1, both as red text on ink and as ink text on
  a red button.
- **About**: an "Off the clock" section at the end, from the `offTheClock` field on
  `profile`. It tells how FIFA in 2022 (a five-star Liverpool with Mohamed Salah) led to
  watching real matches, and that he still plays EA FC.
- **404**: the heading reads "Offside. This page doesn't exist."
- **Footer**: "Available for the January 2027 transfer window.", with a plain line under it
  for anyone who doesn't follow football.
- **Hidden pitch**: `components/PitchMarks.tsx` draws faint pitch markings (halfway line,
  centre circle, boxes, spots, arcs) into the background of the hero and the 404 page. It
  uses the grid's line colour, so you only see it if you look.
- **Typed secrets** (home page only, `components/SecretKeys.tsx`): typing `ynwa` shows
  "YNWA. Back to the code." and typing `salah` shows "Mohamed Salah, number 11. Still my
  favourite player." for four seconds. Typing inside form fields doesn't trigger it, and
  nothing on the site hints at it.
- **Text selection**: highlighted text is ink on red.
- **A ball you can score with** (home hero, `components/PitchBall.tsx`): a small ball sits on
  the pitch's centre spot with the hint "psst, try scoring". Drag it into either six-yard box
  (or the visible part of the penalty box when the ends of the pitch are cropped) to score.
  It's a mouse and touch toy, so it's hidden from screen readers and skipped by Tab; goals
  are still announced in a polite live region. "GOAL!" flashes in red, confetti bursts from that goal, the
  ball returns to the spot and "goals: N" replaces the hint. The count lives in
  `sessionStorage`, so it lasts for the tab. Drops that would cover text or a button roll
  the ball back to the centre. It only appears when both goals are on screen and the window
  is at least 768px wide. With reduced motion there's no confetti and "GOAL!" just fades.
  It uses Motion (`motion/react`) for drag, momentum, the spring back to the spot and the
  rolling spin. The whole ball loads after the page and only on screens 768px or wider
  (`components/PitchBallLazy.tsx`), so home first-load JS stays at 138 kB and phones download
  none of it; desktop visitors fetch about 63 kB more after load. Drag limits are given as
  numbers in the ball's own x/y space: a ref-based `dragConstraints` measured the ball with
  its centre-spot offset and pushed it off the left edge. `canvas-confetti` (about 4 kB)
  loads only on the first goal. A plain pointer-events version also exists on the
  `pitch-ball` branch (about 3 kB) if the extra weight ever matters.
- The lyrics of "You'll Never Walk Alone" are left out on purpose. The song is still under
  copyright, so only the initials YNWA appear.

## Checks run

- `npm run lint` and `next build` pass.
- Lighthouse (mobile) on the production build: performance 97 to 100 on every page, and
  100 for accessibility, best practices and SEO on every page.
- Checked at 375px, 800px and 1440px wide. No page scrolls sideways.
- Every internal and external link returns 200. LeetCode blocks scripted requests (403)
  but opens normally in a browser.

## Known gaps

- Decision lines for the five projects are empty until Ali writes them (CLAUDE.md asks
  for them, and they must not be guessed).
- `app/api/revalidate.ts` isn't a real route (it would need to be
  `app/api/revalidate/route.ts`) and has no secret check. Not needed while pages refresh
  every 60 seconds.
- `NEXT_PUBLIC_SANITY_API_TOKEN` has a public prefix. It isn't in any browser bundle today,
  but would be if a client component ever imported the Sanity client. Rename it to a
  server-only variable.
- `next-sanity` 9 to 13 is a major upgrade that clears the remaining `npm audit` critical
  issues, which are all in build and CLI tooling.
- `lucide-react` is no longer used and can be removed.
- `README.md` still lists a phone number and claims features the site didn't have.
- The Sanity `node_modules` was installed on Windows; run `npm ci` in `Portfolio-Sanity`
  on Linux before using its CLI.
