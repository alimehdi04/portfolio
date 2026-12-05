import type { Metadata } from 'next';
import React from 'react';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { siteUrl } from '@/lib/site';
import '../styles/global.css';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

// Next.js writes charset, viewport, title, description and icons from this.
// Don't add them again by hand in a <head>: that produced duplicate tags.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Ali Mehdi Naqvi | Backend and AI engineering',
    template: '%s | Ali Mehdi Naqvi',
  },
  description:
    'Final-year Computer Engineering student at Jamia Millia Islamia. Backends and RAG systems, load tested. Looking for an SDE, backend or AI internship from January 2027.',
  authors: [{ name: 'Ali Mehdi Naqvi', url: 'https://github.com/alimehdi04' }],
  icons: {
    icon: [
      { url: '/favicons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/favicons/apple-touch-icon.png',
  },
  manifest: '/favicons/site.webmanifest',
  openGraph: {
    type: 'website',
    siteName: 'Ali Mehdi Naqvi',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-ink text-paper">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="flex-grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
