import { getAllProjects, ProjectRows } from '@/components/Projects';

export const revalidate = 60;

export const metadata = {
  title: 'Projects | Ali Mehdi Naqvi',
};

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <section className="min-h-screen bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-6 pb-20 pt-32 sm:px-8 md:pt-40">
        <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-6xl">Projects</h1>
        <p className="mt-6 max-w-[40rem] leading-relaxed text-muted">
          What I&apos;ve built, with the numbers I measured. Newer backend and AI work first,
          then earlier web projects.
        </p>
        <ProjectRows projects={projects} />
      </div>
    </section>
  );
}
