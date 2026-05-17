import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageShell from '@/components/PageShell';
import { services } from '@/lib/routes';

export default function Services() {
  return (
    <PageShell
      eyebrow="Services"
      title="What we make."
      intro="Six disciplines, one studio. Each one available standalone or stitched together for full productions."
    >
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
        {services.map(({ slug, label }, i) => (
          <motion.li
            key={slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="bg-black/40 backdrop-blur-sm"
          >
            <Link
              to={`/services/${slug}`}
              className="block p-8 md:p-10 hover:bg-white/[0.04] transition-colors group"
            >
              <span className="text-xs font-mono text-white/30">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-2xl md:text-3xl font-display font-medium group-hover:translate-x-1 transition-transform">
                {label}
              </h3>
            </Link>
          </motion.li>
        ))}
      </ul>
    </PageShell>
  );
}
