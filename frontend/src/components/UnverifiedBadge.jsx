import { AlertTriangle } from 'lucide-react';

export default function UnverifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
      <AlertTriangle size={12} />
      Unverified
    </span>
  );
}
