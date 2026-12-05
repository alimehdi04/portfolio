import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';
import { client } from '@/sanity';

export interface Project {
  _id: string;
  title: string;
  summary?: string;
  description?: PortableTextBlock[];
  result?: string;
  decision?: string;
  stack?: string[];
  projectLink?: string;
  githubLink?: string;
}

const fields = `_id, title, summary, description, result, decision, stack, projectLink, githubLink`;

// Featured projects come from Sanity (seeded by Portfolio-Sanity/scripts/seed-projects.ts).
export async function getFeaturedProjects(): Promise<Project[]> {
  return client.fetch<Project[]>(
    `*[_type == "project" && featured == true] | order(order asc){ ${fields} }`,
    {},
    { next: { revalidate: 60 } },
  );
}

// Every project: featured ones first in their set order, then the rest, newest first.
export async function getAllProjects(): Promise<Project[]> {
  return client.fetch<Project[]>(
    // `featured` is unset (null) on older projects, and null sorts before true,
    // so rank explicitly instead of ordering by the boolean.
    `*[_type == "project"] | order(select(featured == true => 0, 1) asc, coalesce(order, 999) asc, createdAt desc){ ${fields} }`,
    {},
    { next: { revalidate: 60 } },
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-mono text-sm text-muted underline decoration-line underline-offset-4 hover:text-accent"
    >
      {children}
    </a>
  );
}

// `headingLevel` keeps the outline valid: h3 under the home page's "Projects"
// h2, h2 directly under the /projects page h1.
export function ProjectRows({
  projects,
  headingLevel = 3,
}: {
  projects: Project[];
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <ol className="mt-10 border-t border-line">
      {projects.map((project) => (
        <li
          key={project._id}
          className="grid gap-x-12 gap-y-4 border-b border-line py-10 lg:grid-cols-[16rem_1fr]"
        >
          <div>
            <Heading className="text-2xl font-bold">{project.title}</Heading>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {project.githubLink && (
                <ExternalLink href={project.githubLink}>Code on GitHub</ExternalLink>
              )}
              {project.projectLink && (
                <ExternalLink href={project.projectLink}>Live site</ExternalLink>
              )}
            </div>
          </div>

          <div className="max-w-[44rem]">
            {project.result && (
              <p className="mb-4 border-l-2 border-accent pl-4 text-lg font-semibold leading-snug sm:text-xl">
                {project.result}
              </p>
            )}
            {project.summary ? (
              <p className="leading-relaxed text-muted">{project.summary}</p>
            ) : (
              project.description && (
                <div className="space-y-3 leading-relaxed text-muted">
                  <PortableText value={project.description} />
                </div>
              )
            )}
            {project.decision && (
              <p className="mt-4 leading-relaxed">
                <span className="font-semibold">Why I built it this way: </span>
                {project.decision}
              </p>
            )}
            {project.stack && project.stack.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2 font-mono text-xs text-muted">
                {project.stack.map((tech) => (
                  <li key={tech} className="rounded-sm border border-line px-2 py-1">
                    {tech}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default async function Projects() {
  const projects = await getFeaturedProjects();

  return (
    <section id="projects" className="scroll-mt-16 bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 lg:py-28">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-3xl font-extrabold tracking-[-0.01em] sm:text-4xl">
            Projects
          </h2>
          <Link
            href="/projects"
            className="font-mono text-sm text-muted underline decoration-line underline-offset-4 hover:text-accent"
          >
            All projects
          </Link>
        </div>

        {projects.length === 0 ? (
          <p className="mt-8 text-muted">
            No featured projects yet. Run the seed script in Portfolio-Sanity, or tick
            &ldquo;Show on home page&rdquo; on a project in Sanity Studio.
          </p>
        ) : (
          <ProjectRows projects={projects} />
        )}
      </div>
    </section>
  );
}
