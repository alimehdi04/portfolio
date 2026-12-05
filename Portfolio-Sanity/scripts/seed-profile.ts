/**
 * Rewrites the About page content on the single `profile` document.
 *
 * Run from Portfolio-Sanity/ while logged in to the Sanity CLI:
 *   npx sanity exec scripts/seed-profile.ts --with-user-token
 *
 * Replaces name, bio, experience, education, skills and achievements, and
 * removes the old `roles` field (the typewriter it fed is gone). Edits to
 * these fields made in Studio are overwritten if you run it again.
 *
 * Every claim here comes from CLAUDE.md "Facts you may use".
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-12-23'})

const profile = {
  name: 'Ali Mehdi Naqvi',
  bio: [
    "I'm a final-year B.Tech Computer Engineering student at Jamia Millia Islamia in New Delhi, graduating in May 2027.",
    'Most of what I build is backend and AI work: APIs, job queues and retrieval pipelines, and the load tests that show me where they break.',
    "I'm looking for an SDE, backend or AI engineering internship from January 2027, and a full-time role from June 2027.",
  ],
  // From Ali's own account (Dec 2026), not CLAUDE.md: how he became a Liverpool fan.
  offTheClock: [
    'I support Liverpool, and FIFA is the reason. In 2022 I kept picking them in the game because they were a five-star team with Mohamed Salah up front. Then I started watching their real matches, and that was it.',
    'Salah is still my favourite player. I still play EA FC too.',
  ],
  experience: [
    {
      _key: 'semanticclimate',
      company: 'semanticClimate / Open Knowledge Foundation',
      role: 'AI Engineer Intern',
      location: 'Hybrid',
      startDate: '2026-04-01',
      endDate: {isPresent: false, date: '2026-06-30'},
      highlights: [
        'Built the Flask, Celery and Redis backend for a RAG chatbot used by 100+ concurrent users.',
        'Set up hybrid retrieval: ChromaDB and BM25 results merged with reciprocal rank fusion, then reranked with a cross-encoder.',
        'Wrote a layout-aware parser that splits the source documents into 1,108 chunks.',
        'Received a Certificate of Recognition from the Open Knowledge Foundation.',
      ],
    },
    {
      _key: 'versai',
      company: 'Versai Tech Solutions',
      role: 'React Developer Intern',
      location: 'Remote',
      startDate: '2025-06-01',
      endDate: {isPresent: false, date: '2025-09-30'},
      highlights: [
        'Built React 19 components, Redux slices and Chart.js charts for an ERP admin dashboard.',
      ],
    },
    {
      _key: 'jamiareview',
      company: 'The Jamia Review',
      role: 'Web Developer (volunteer)',
      location: 'New Delhi',
      startDate: '2024-10-01',
      endDate: {isPresent: false, date: '2025-04-30'},
      highlights: ['Took the Next.js site from prototype to production. Organic traffic went up 215%.'],
    },
  ],
  education: [
    {
      _key: 'jmi',
      degree: 'B.Tech, Computer Engineering',
      school: 'Jamia Millia Islamia',
      location: 'New Delhi',
      graduation: 'May 2027',
    },
  ],
  skills: [
    'Python',
    'Java',
    'TypeScript',
    'Flask',
    'Celery',
    'Spring Boot',
    'Redis',
    'PostgreSQL',
    'pgvector',
    'ChromaDB',
    'LangGraph',
    'MCP',
    'Playwright',
    'AWS Lambda',
    'S3',
    'DynamoDB',
    'Terraform',
    'Kubernetes',
    'GitHub Actions',
    'k6',
    'Semgrep',
    'React',
    'Next.js',
    'Flutter',
  ],
  achievements: [
    {_key: 'leetcode', text: '300+ LeetCode problems solved in Java', href: 'https://leetcode.com/u/alimehdi27/'},
    {_key: 'hacktoberfest', text: 'Hacktoberfest 2025, top 10,000'},
    {_key: 'okf', text: 'Certificate of Recognition, Open Knowledge Foundation'},
  ],
}

async function main() {
  const id = await client.fetch<string | null>(`*[_type == "profile"][0]._id`)
  if (!id) throw new Error('No profile document found. Create one in Studio first.')
  const res = await client.patch(id).set(profile).unset(['roles']).commit()
  console.log(`Updated profile ${res._id} (rev ${res._rev}).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
