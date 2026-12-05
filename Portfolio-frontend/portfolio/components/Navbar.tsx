"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { name: "About", href: "/about" },
  { name: "Projects", href: "/projects" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/95 text-paper backdrop-blur-sm">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8"
      >
        <Link href="/" className="font-bold tracking-[-0.01em] hover:text-accent">
          Ali Mehdi Naqvi
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`py-1 ${
                  active
                    ? "border-b-2 border-accent text-paper"
                    : "text-muted hover:text-paper"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
          <a
            href="/resume.pdf"
            download="Ali-Mehdi-Naqvi-Resume.pdf"
            className="rounded-sm bg-accent px-3 py-1.5 text-sm font-semibold text-ink hover:bg-paper"
          >
            Resume
          </a>
        </div>

        <button
          type="button"
          className="-mr-2 p-2 md:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            // close (X)
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            // open (hamburger)
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {isMenuOpen && (
        <div id="mobile-menu" className="border-t border-line bg-ink md:hidden">
          <ul className="mx-auto max-w-6xl px-6 py-2 sm:px-8">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={`block border-b border-line py-4 text-lg ${
                      active ? "text-accent" : "text-paper"
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
            <li className="py-4">
              <a
                href="/resume.pdf"
                download="Ali-Mehdi-Naqvi-Resume.pdf"
                className="inline-block rounded-sm bg-accent px-4 py-2 font-semibold text-ink"
              >
                Download resume
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
