// Public URL of the site, used for metadata, robots.txt and the sitemap.
// Set NEXT_PUBLIC_SITE_URL in Vercel when a custom domain is added.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://portfolio-one-beta-51.vercel.app'
).replace(/\/$/, '');

export function formatMonthYear(date?: string) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDate(date?: string) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
