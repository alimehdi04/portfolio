/**
 * Seeds the five featured projects shown on the home page.
 *
 * Run from Portfolio-Sanity/ while logged in to the Sanity CLI:
 *   npx sanity exec scripts/seed-projects.ts --with-user-token
 *
 * Safe to re-run. Each project has a fixed _id, so it is created once and then
 * patched. It sets summary, result, stack, links, featured and order, so edits
 * to those fields in Studio are overwritten on the next run. It never touches
 * `decision`, `description` or `image`, and never touches other projects.
 *
 * Every claim here comes from CLAUDE.md "Facts you may use".
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-12-23'})

type SeedProject = {
  _id: string
  title: string
  slug: string
  summary: string
  result: string
  stack: string[]
  githubLink?: string
  projectLink?: string
  order: number
}

const projects: SeedProject[] = [
  {
    _id: 'project-ragforge',
    title: 'RAGForge',
    slug: 'ragforge',
    summary:
      'Multi-tenant agentic RAG. A LangGraph agent sends each query to the RAG pipeline or to MCP tools, with a Redis cache in front and a circuit breaker that fails over from Groq to Gemini.',
    result: 'Held 500+ concurrent sessions in a k6 load test on Kubernetes with HPA.',
    stack: ['LangGraph', 'MCP', 'Redis', 'Groq', 'Gemini', 'Kubernetes', 'k6'],
    githubLink: 'https://github.com/alimehdi04/RAG-forge',
    order: 1,
  },
  {
    _id: 'project-vtest-agent',
    title: 'vtest-agent',
    slug: 'vtest-agent',
    summary:
      'Python CLI that checks code before you merge it. Unit, Semgrep and k6 agents run in parallel with asyncio inside a sandbox, and it catches issues like CWE-78 command injection.',
    result: 'Sends about 70% less code to the LLM by extracting function signatures from the AST.',
    stack: ['Python', 'asyncio', 'Semgrep', 'k6'],
    githubLink: 'https://github.com/alimehdi04/vtest-agent',
    order: 2,
  },
  {
    _id: 'project-fetchmyoffer',
    title: 'FetchMyOffer',
    slug: 'fetchmyoffer',
    summary:
      'Scrapes internship listings with Playwright, matches them to your profile with pgvector and Groq or Gemini, and sends the matches to Telegram. Your LLM API keys are stored with AES-256-GCM encryption.',
    result: 'Runs every day with no user action, and friends use it to find internships.',
    stack: ['Playwright', 'pgvector', 'Groq', 'Gemini', 'Telegram'],
    githubLink: 'https://github.com/alimehdi04/fetchMyOffer',
    projectLink: 'https://fetchmyoffer.vercel.app',
    order: 3,
  },
  {
    _id: 'project-extracto',
    title: 'Extracto',
    slug: 'extracto',
    summary:
      'Uploading a document to S3 triggers a Lambda that summarises it with Gemini and stores the summary in DynamoDB. Terraform with least-privilege IAM, and GitHub Actions lints, deploys and runs terraform apply on every push.',
    result: 'Returns a summary within seconds of the upload.',
    stack: ['AWS S3', 'Lambda', 'DynamoDB', 'Gemini', 'Terraform', 'GitHub Actions'],
    githubLink: 'https://github.com/alimehdi04/Extracto',
    order: 4,
  },
  {
    _id: 'project-claimcheck',
    title: 'ClaimCheck',
    slug: 'claimcheck',
    summary:
      'Flutter app on a Spring Boot API and PostgreSQL for expense claims, with JWT roles and a hashed audit log so every claim can be traced.',
    result: 'Flags fake receipts at over 90% accuracy using Sightengine.',
    stack: ['Flutter', 'Spring Boot', 'PostgreSQL', 'JWT', 'Sightengine'],
    githubLink: 'https://github.com/alimehdi04/ClaimCheck',
    order: 5,
  },
]

async function main() {
  const tx = client.transaction()
  for (const p of projects) {
    tx.createIfNotExists({
      _id: p._id,
      _type: 'project',
      title: p.title,
      slug: {_type: 'slug', current: p.slug},
    })
    tx.patch(p._id, (patch) =>
      patch.set({
        title: p.title,
        summary: p.summary,
        result: p.result,
        stack: p.stack,
        featured: true,
        order: p.order,
        ...(p.githubLink ? {githubLink: p.githubLink} : {}),
        ...(p.projectLink ? {projectLink: p.projectLink} : {}),
      }),
    )
  }
  const res = await tx.commit()
  console.log(`Seeded ${projects.length} projects (transaction ${res.transactionId}).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
