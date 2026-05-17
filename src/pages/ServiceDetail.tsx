import { useParams } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { services } from '@/lib/routes';

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <PageShell
        eyebrow="Services"
        title="Service not found"
        intro="The service you're looking for doesn't exist (yet)."
      />
    );
  }

  return (
    <PageShell
      eyebrow={`Service · ${String(services.indexOf(service) + 1).padStart(2, '0')}`}
      title={service.label}
      intro="Detailed capability overview, sample work, and engagement model coming next."
    />
  );
}
