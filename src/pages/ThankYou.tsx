import { Link } from 'react-router-dom';
import PageShell from '@/components/PageShell';

export default function ThankYou() {
  return (
    <PageShell
      eyebrow="Sent"
      title="Got it. We'll be in touch."
      intro="Thanks for reaching out — expect a reply within two business days."
    >
      <Link
        to="/"
        className="inline-flex items-center text-sm uppercase tracking-wider border border-white/20 px-5 py-3 rounded-full hover:bg-white hover:text-black transition-colors"
      >
        Back to home
      </Link>
    </PageShell>
  );
}
