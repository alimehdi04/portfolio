export default function PageHeader({
  title,
  intro,
}: {
  title: string;
  intro?: React.ReactNode;
}) {
  return (
    <header className="pt-32 md:pt-40">
      <h1 className="text-4xl font-extrabold tracking-[-0.02em] sm:text-6xl">{title}</h1>
      {intro && <div className="mt-6 max-w-[40rem] leading-relaxed text-muted">{intro}</div>}
    </header>
  );
}
