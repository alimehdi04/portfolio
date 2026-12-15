// Hero copy lives in code on purpose: it is short, rarely changes, and must
// render on the server with no empty state. Every number below comes from
// CLAUDE.md "Facts you may use".

import PitchBall from "./PitchBallLazy";
import PitchMarks from "./PitchMarks";

const evidence = [
  {
    figure: "500+",
    text: "concurrent sessions held in a k6 load test on Kubernetes with HPA",
    source: "RAGForge",
    href: "https://github.com/alimehdi04/RAG-forge",
  },
  {
    figure: "100+",
    text: "concurrent users on the Flask, Celery and Redis backend I built for a RAG chatbot",
    source: "semanticClimate internship, 2026",
  },
  {
    figure: "~70%",
    text: "less LLM context by sending AST function signatures instead of whole files",
    source: "vtest-agent",
    href: "https://github.com/alimehdi04/vtest-agent",
  },
  {
    figure: "300+",
    text: "LeetCode problems solved in Java",
    source: "leetcode.com/alimehdi27",
    href: "https://leetcode.com/alimehdi27",
  },
];

export default function Hero() {
  return (
    <section className="hero-grid relative overflow-hidden border-b border-line bg-ink text-paper">
      <PitchMarks />
      <div className="relative mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-32 sm:px-8 md:pt-40 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:pb-28">
        <div>
          <h1 className="text-[2.75rem] font-extrabold leading-[0.95] tracking-[-0.02em] sm:text-7xl lg:text-[5.25rem]">
            Ali Mehdi
            <br />
            Naqvi
          </h1>

          <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-paper sm:text-xl">
            I build backends and retrieval systems, then load test them to see
            where they break.
          </p>
          <p className="mt-4 max-w-[34rem] leading-relaxed text-muted">
            Final-year B.Tech Computer Engineering at Jamia Millia Islamia, New
            Delhi, graduating May 2027. Looking for an SDE, backend or AI
            engineering internship from January 2027.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="/resume.pdf"
              download="Ali-Mehdi-Naqvi-Resume.pdf"
              className="rounded-sm bg-accent px-5 py-3 font-semibold text-ink transition-colors hover:bg-paper"
            >
              Download resume
            </a>
            <a
              href="mailto:alimehdinaqvi05@gmail.com"
              className="rounded-sm border border-paper/40 px-5 py-3 font-semibold transition-colors hover:border-accent hover:text-accent"
            >
              Email me
            </a>
            <span className="flex gap-5 font-mono text-sm">
              <a
                href="https://github.com/alimehdi04"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted underline decoration-line underline-offset-4 hover:text-accent"
              >
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/alimehdinaqvi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted underline decoration-line underline-offset-4 hover:text-accent"
              >
                LinkedIn
              </a>
            </span>
          </div>
        </div>

        <div className="lg:pt-3">
          <h2 className="text-sm font-semibold text-muted">
            Measured, from my own work
          </h2>
          <dl className="mt-4 border-t border-line">
            {evidence.map((item) => (
              <div
                key={item.figure}
                className="grid grid-cols-[5.5rem_1fr] gap-x-4 border-b border-line py-5 sm:grid-cols-[7rem_1fr]"
              >
                <dt className="font-mono text-2xl font-medium leading-none text-accent sm:text-3xl">
                  {item.figure}
                </dt>
                <dd>
                  <p className="leading-snug">{item.text}</p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block font-mono text-sm text-muted underline decoration-line underline-offset-4 hover:text-accent"
                    >
                      {item.source}
                    </a>
                  ) : (
                    <span className="mt-2 inline-block font-mono text-sm text-muted">
                      {item.source}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {/* After the content so the ball stacks above it; only the ball takes pointer events. */}
      <PitchBall />
    </section>
  );
}
