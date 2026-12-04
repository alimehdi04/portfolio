import type { MetadataRoute } from 'next';
import { client } from '@/sanity';
import { siteUrl } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await client.fetch<{ slug: string; updatedAt: string }[]>(
    `*[_type == "blog" && defined(slug.current)]{ "slug": slug.current, "updatedAt": _updatedAt }`,
  );

  const pages = ['', '/about', '/projects', '/blog', '/contact'].map((path) => ({
    url: `${siteUrl}${path}`,
  }));

  return [
    ...pages,
    ...posts.map((post) => ({ url: `${siteUrl}/blog/${post.slug}`, lastModified: post.updatedAt })),
  ];
}
