import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { PortableTextBlock } from '@portabletext/types';
import { client } from '@/sanity';
import PortableBody from '@/components/PortableBody';
import { formatDate } from '@/lib/site';

export const revalidate = 60;

interface Blog {
  _id: string;
  title: string;
  content?: PortableTextBlock[];
  createdAt?: string;
  excerpt?: string;
  author?: { name?: string };
}

type Props = { params: Promise<{ slug: string }> };

const query = `*[_type == "blog" && slug.current == $slug][0]{
  _id,
  title,
  content,
  createdAt,
  "excerpt": pt::text(content[style == "normal"][0]),
  author->{ name }
}`;

async function getPost(slug: string) {
  return client.fetch<Blog | null>(query, { slug }, { next: { revalidate: 60 } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Post not found' };
  return {
    title: post.title,
    description: post.excerpt?.slice(0, 160),
    openGraph: { type: 'article', publishedTime: post.createdAt },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-[44rem] px-6 pb-24 pt-32 sm:px-8 md:pt-40">
      <Link
        href="/blog"
        className="font-mono text-sm text-muted underline decoration-line underline-offset-4 hover:text-accent"
      >
        All posts
      </Link>
      <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
        {post.title}
      </h1>
      <p className="mt-4 font-mono text-sm text-muted">
        {post.createdAt && <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>}
        {post.author?.name && <span>, {post.author.name}</span>}
      </p>
      <div className="mt-10 text-lg">
        <PortableBody value={post.content ?? []} />
      </div>
    </article>
  );
}

// Pre-render every post at build time. Each entry must be `{ slug }`; the old
// code returned `{ params: { slug } }`, which Next.js can't use.
export async function generateStaticParams() {
  const slugs = await client.fetch<string[]>(`*[_type == "blog" && defined(slug.current)].slug.current`);
  return slugs.map((slug) => ({ slug }));
}
