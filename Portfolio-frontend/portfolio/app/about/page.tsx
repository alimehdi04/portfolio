import { client } from '@/sanity';
import PageHeader from '@/components/PageHeader';
import { formatMonthYear } from '@/lib/site';

export const revalidate = 60;

export const metadata = {
  title: 'About',
  description:
    'Ali Mehdi Naqvi: final-year Computer Engineering student at Jamia Millia Islamia. Experience, education and skills.',
};

interface Experience {
  _key: string;
  company: string;
  role: string;
  location?: string;
  startDate?: string;
  endDate?: { isPresent?: boolean; date?: string };
  highlights?: string[];
  description?: string;
}

interface Profile {
  name?: string;
  bio?: string[];
  offTheClock?: string[];
  experience?: Experience[];
  education?: { _key: string; degree: string; school: string; location?: string; graduation?: string }[];
  skills?: string[];
  achievements?: { _key: string; text: string; href?: string }[];
}

const query = `*[_type == "profile"][0]{
  name, bio, offTheClock, experience, education, skills, achievements
}`;

function period(exp: Experience) {
  const start = formatMonthYear(exp.startDate);
  const end = exp.endDate?.isPresent ? 'now' : formatMonthYear(exp.endDate?.date);
  return [start, end].filter(Boolean).join(' to ');
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-2xl font-bold sm:text-3xl">{children}</h2>;
}

export default async function AboutPage() {
  const profile = (await client.fetch<Profile | null>(query, {}, { next: { revalidate: 60 } })) ?? {};

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 sm:px-8">
      <PageHeader title="About" />

      {profile.bio && profile.bio.length > 0 && (
        <div className="mt-8 max-w-[40rem] space-y-4 text-lg leading-relaxed">
          {profile.bio.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a
          href="/resume.pdf"
          download="Ali-Mehdi-Naqvi-Resume.pdf"
          className="rounded-sm bg-accent px-5 py-3 font-semibold text-ink hover:bg-paper"
        >
          Download resume
        </a>
        <a
          href="mailto:alimehdinaqvi05@gmail.com"
          className="rounded-sm border border-paper/40 px-5 py-3 font-semibold hover:border-accent hover:text-accent"
        >
          Email me
        </a>
      </div>

      {profile.experience && profile.experience.length > 0 && (
        <section className="mt-20" aria-labelledby="experience">
          <SectionTitle>
            <span id="experience">Experience</span>
          </SectionTitle>
          <ol className="mt-6 border-t border-line">
            {profile.experience.map((exp) => (
              <li
                key={exp._key}
                className="grid gap-x-12 gap-y-3 border-b border-line py-8 lg:grid-cols-[16rem_1fr]"
              >
                <div>
                  <p className="font-mono text-sm text-muted">{period(exp)}</p>
                  {exp.location && <p className="mt-1 font-mono text-sm text-muted">{exp.location}</p>}
                </div>
                <div className="max-w-[44rem]">
                  <h3 className="text-xl font-bold">{exp.role}</h3>
                  <p className="mt-1 text-muted">{exp.company}</p>
                  {exp.highlights && exp.highlights.length > 0 ? (
                    <ul className="mt-4 space-y-2 leading-relaxed">
                      {exp.highlights.map((line, i) => (
                        <li key={i} className="border-l-2 border-line pl-4">
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    exp.description && <p className="mt-4 leading-relaxed">{exp.description}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="mt-20 grid gap-16 lg:grid-cols-2">
        {profile.education && profile.education.length > 0 && (
          <section aria-labelledby="education">
            <SectionTitle>
              <span id="education">Education</span>
            </SectionTitle>
            <ul className="mt-6 border-t border-line">
              {profile.education.map((edu) => (
                <li key={edu._key} className="border-b border-line py-6">
                  <p className="font-bold">{edu.degree}</p>
                  <p className="mt-1 text-muted">
                    {[edu.school, edu.location].filter(Boolean).join(', ')}
                  </p>
                  {edu.graduation && (
                    <p className="mt-1 font-mono text-sm text-muted">Graduating {edu.graduation}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {profile.achievements && profile.achievements.length > 0 && (
          <section aria-labelledby="achievements">
            <SectionTitle>
              <span id="achievements">Achievements</span>
            </SectionTitle>
            <ul className="mt-6 border-t border-line">
              {profile.achievements.map((item) => (
                <li key={item._key} className="border-b border-line py-6">
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-line underline-offset-4 hover:text-accent"
                    >
                      {item.text}
                    </a>
                  ) : (
                    item.text
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {profile.skills && profile.skills.length > 0 && (
        <section className="mt-20" aria-labelledby="skills">
          <SectionTitle>
            <span id="skills">Tools I&apos;ve used in these projects</span>
          </SectionTitle>
          <ul className="mt-6 flex max-w-[52rem] flex-wrap gap-2 font-mono text-sm text-muted">
            {profile.skills.map((skill) => (
              <li key={skill} className="rounded-sm border border-line px-2.5 py-1">
                {skill}
              </li>
            ))}
          </ul>
        </section>
      )}

      {profile.offTheClock && profile.offTheClock.length > 0 && (
        <section className="mt-20" aria-labelledby="off-the-clock">
          <SectionTitle>
            <span id="off-the-clock">Off the clock</span>
          </SectionTitle>
          <div className="mt-6 max-w-[40rem] space-y-4 text-lg leading-relaxed">
            {profile.offTheClock.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
