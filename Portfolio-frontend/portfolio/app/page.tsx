import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import SecretKeys from "@/components/SecretKeys";

// Route segment config must live in the page file; it was previously exported
// from the components, where Next.js ignores it and the page built fully static.
export const revalidate = 60;

export default async function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <SecretKeys />
    </>
  );
}
