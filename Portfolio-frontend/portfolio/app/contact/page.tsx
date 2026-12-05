import PageHeader from '@/components/PageHeader';
import ContactForm from './ContactForm';

export const metadata = {
  title: 'Contact',
  description: 'Email Ali Mehdi Naqvi or send a message about internships and roles.',
};

const links = [
  { label: 'GitHub', value: 'alimehdi04', href: 'https://github.com/alimehdi04' },
  { label: 'LinkedIn', value: 'alimehdinaqvi', href: 'https://linkedin.com/in/alimehdinaqvi' },
  { label: 'LeetCode', value: 'alimehdi27', href: 'https://leetcode.com/u/alimehdi27/' },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 sm:px-8">
      <PageHeader
        title="Contact"
        intro="I'm looking for an SDE, backend or AI engineering internship from January 2027. Email is the fastest way to reach me."
      />

      <div className="mt-12 grid gap-16 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-sm font-semibold text-muted">Email</h2>
          <a
            href="mailto:alimehdinaqvi05@gmail.com"
            className="mt-2 inline-block break-all font-mono text-lg text-accent underline decoration-line underline-offset-4 hover:text-paper sm:text-xl"
          >
            alimehdinaqvi05@gmail.com
          </a>

          <dl className="mt-10 border-t border-line">
            {links.map((link) => (
              <div key={link.href} className="grid grid-cols-[7rem_1fr] border-b border-line py-4">
                <dt className="text-muted">{link.label}</dt>
                <dd>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono underline decoration-line underline-offset-4 hover:text-accent"
                  >
                    {link.value}
                  </a>
                </dd>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] border-b border-line py-4">
              <dt className="text-muted">Resume</dt>
              <dd>
                <a
                  href="/resume.pdf"
                  download="Ali-Mehdi-Naqvi-Resume.pdf"
                  className="font-mono underline decoration-line underline-offset-4 hover:text-accent"
                >
                  Download PDF
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-muted">Or send a message here</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
