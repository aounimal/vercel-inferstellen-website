import PageShell from '@/components/PageShell';

export default function Contact() {
  return (
    <PageShell
      eyebrow="Contact"
      title="Tell us something strange."
      intro="Briefs, collaborations, or just a hello — we read everything."
    >
      <a
        href="mailto:hello@inferstellen.com"
        className="inline-flex items-center text-2xl md:text-3xl font-display border-b border-white/20 hover:border-white pb-1 transition-colors"
      >
        hello@inferstellen.com
      </a>
    </PageShell>
  );
}
