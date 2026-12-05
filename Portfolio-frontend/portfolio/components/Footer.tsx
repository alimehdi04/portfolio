import Link from "next/link";

const elsewhere = [
  { label: "GitHub", href: "https://github.com/alimehdi04" },
  { label: "LinkedIn", href: "https://linkedin.com/in/alimehdinaqvi" },
  { label: "LeetCode", href: "https://leetcode.com/u/alimehdi27/" },
];

const pages = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-xl font-bold">Available for the January 2027 transfer window.</p>
          <p className="mt-3 max-w-[28rem] leading-relaxed text-muted">
            SDE, backend or AI engineering internship. Full-time from June 2027.
          </p>
          <a
            href="mailto:alimehdinaqvi05@gmail.com"
            className="mt-5 inline-block font-mono text-sm text-accent underline decoration-line underline-offset-4 hover:text-paper"
          >
            alimehdinaqvi05@gmail.com
          </a>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-muted">On this site</h2>
          <ul className="mt-3 space-y-2">
            {pages.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="hover:text-accent">
                  {page.label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/resume.pdf" download="Ali-Mehdi-Naqvi-Resume.pdf" className="hover:text-accent">
                Resume (PDF)
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-muted">Elsewhere</h2>
          <ul className="mt-3 space-y-2">
            {elsewhere.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-6 py-5 font-mono text-xs text-muted sm:px-8">
          © {new Date().getFullYear()} Ali Mehdi Naqvi
        </p>
      </div>
    </footer>
  );
}
