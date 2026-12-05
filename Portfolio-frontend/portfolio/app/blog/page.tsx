import Link from 'next/link';
import { client } from '@/sanity';
import PageHeader from '@/components/PageHeader';
import { formatDate } from '@/lib/site';

export const revalidate = 60;

export const metadata = {
  title: 'Blog',
  description: 'Notes from Ali Mehdi Naqvi on projects, LeetCode and job hunting.',
};

interface BlogSummary {
  _id: string;
  title: string;
  slug: string;
  createdAt?: string;
  excerpt?: string;
}

// The excerpt is the first normal paragraph of the post, as plain text.
const query = `*[_type == "blog" && defined(slug.current)] | order(createdAt desc){
  _id,
  title,
  "slug": slug.current,
  createdAt,
  "excerpt": pt::text(content[style == "normal"][0])
}`;

export default async function BlogPage() {
  const posts = await client.fetch<BlogSummary[]>(query, {}, { next: { revalidate: 60 } });

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 sm:px-8">
      <PageHeader title="Blog" intro="Notes on what I'm building, LeetCode, and job hunting." />

      {posts.length === 0 ? (
        <p className="mt-12 text-muted">No posts yet.</p>
      ) : (
        <ol className="mt-12 border-t border-line">
          {posts.map((post) => (
            <li key={post._id} className="border-b border-line">
              <Link
                href={`/blog/${post.slug}`}
                className="group grid gap-x-12 gap-y-2 py-8 lg:grid-cols-[16rem_1fr]"
              >
                <time dateTime={post.createdAt} className="font-mono text-sm text-muted">
                  {formatDate(post.createdAt)}
                </time>
                <div className="max-w-[44rem]">
                  <h2 className="text-xl font-bold group-hover:text-accent sm:text-2xl">{post.title}</h2>
                  {post.excerpt && (
                    <p className="mt-3 line-clamp-2 leading-relaxed text-muted">{post.excerpt}</p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
