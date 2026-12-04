import { getAllProjects, ProjectRows } from '@/components/Projects';
import PageHeader from '@/components/PageHeader';

export const revalidate = 60;

export const metadata = {
  title: 'Projects',
  description:
    'Projects by Ali Mehdi Naqvi: RAGForge, vtest-agent, FetchMyOffer, Extracto, ClaimCheck and earlier web work.',
};

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 sm:px-8">
      <PageHeader
        title="Projects"
        intro="What I've built, with the numbers I measured. Newer backend and AI work first, then earlier web projects."
      />
      <ProjectRows projects={projects} headingLevel={2} />
    </div>
  );
}
