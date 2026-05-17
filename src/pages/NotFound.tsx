import { Link } from 'react-router-dom';
import PageShell from '@/components/PageShell';

export default function NotFound() {
  return (
    <PageShell
      eyebrow="404"
      title="Lost in the chaos."
      intro="This page doesn't exist — or it hasn't been rendered yet."
    >
      <Link
        to="/"
        className="inline-flex items-center text-sm uppercase tracking-wider border border-white/20 px-5 py-3 rounded-full hover:bg-white hover:text-black transition-colors"
      >
        Return to home
      </Link>
    </PageShell>
  );
}
