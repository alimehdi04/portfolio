import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import '../styles/global.css';
import React from 'react';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: "Ali Mehdi Naqvi | Backend and AI engineering",
  description:
    "Final-year Computer Engineering student at Jamia Millia Islamia. Backends and RAG systems, load tested. Looking for an SDE, backend or AI internship from January 2027.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>

      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="author" content="Ali Mehdi Naqvi" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicons/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicons/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicons/apple-touch-icon.png" />
        <link rel="manifest" href="/favicons/site.webmanifest" />
      </head>

      <body className="min-h-screen bg-gray-900 text-white flex flex-col">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
      
    </html>
  );
}
