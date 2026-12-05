import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';

// Styles for the blocks the blog actually uses: normal, h2, h3, bullet and
// number lists, and strong / em / code marks. Tailwind's typography plugin is
// not installed, so `prose` did nothing on the old post page.
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="my-5 leading-[1.75]">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mb-4 mt-12 text-2xl font-bold tracking-[-0.01em] sm:text-3xl">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="mb-3 mt-10 text-xl font-bold">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-l-2 border-accent pl-4 text-muted">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="my-5 list-disc space-y-2 pl-6 marker:text-muted">{children}</ul>,
    number: ({ children }) => (
      <ol className="my-5 list-decimal space-y-2 pl-6 marker:font-mono marker:text-muted">{children}</ol>
    ),
  },
  listItem: ({ children }) => <li className="pl-1 leading-[1.7]">{children}</li>,
  marks: {
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    code: ({ children }) => (
      <code className="rounded-sm bg-line px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>
    ),
    link: ({ children, value }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent underline decoration-line underline-offset-4 hover:text-paper"
      >
        {children}
      </a>
    ),
  },
};

export default function PortableBody({ value }: { value: PortableTextBlock[] }) {
  return <PortableText value={value} components={components} />;
}
