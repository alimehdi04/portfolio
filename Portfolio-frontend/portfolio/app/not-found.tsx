import Link from 'next/link';

export const metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-32 sm:px-8 md:pt-40">
      <p className="font-mono text-amber">404</p>
      <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.02em] sm:text-6xl">
        This page doesn&apos;t exist.
      </h1>
      <p className="mt-6 max-w-[36rem] leading-relaxed text-muted">
        The link may be old, or the post may have moved. Try one of these instead.
      </p>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-mono text-sm">
        <li>
          <Link href="/" className="underline decoration-line underline-offset-4 hover:text-amber">
            Home
          </Link>
        </li>
        <li>
          <Link href="/projects" className="underline decoration-line underline-offset-4 hover:text-amber">
            Projects
          </Link>
        </li>
        <li>
          <Link href="/blog" className="underline decoration-line underline-offset-4 hover:text-amber">
            Blog
          </Link>
        </li>
      </ul>
    </div>
  );
}
