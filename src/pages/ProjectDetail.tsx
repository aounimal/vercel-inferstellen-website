import { useParams } from 'react-router-dom';
import PageShell from '@/components/PageShell';

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <PageShell
      eyebrow="Project"
      title={slug ?? 'Untitled'}
      intro="Project case study layout to be designed — media reel, role, process, results."
    />
  );
}
