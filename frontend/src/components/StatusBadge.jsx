export default function StatusBadge({ status }) {
  const config = {
    pending: { label: 'Pending', className: 'bg-gray-100 text-gray-700' },
    processing: { label: 'Processing', className: 'bg-blue-100 text-blue-700 animate-pulse' },
    approved: { label: 'AI Approved', className: 'bg-green-100 text-green-700' },
    rejected: { label: 'AI Rejected', className: 'bg-red-100 text-red-700' },
    verified: { label: 'Verified', className: 'bg-emerald-700 text-white' },
    unverified: { label: 'Unverified', className: 'bg-orange-100 text-orange-700' },
    overridden: { label: 'Overridden', className: 'bg-purple-100 text-purple-700' },
    error: { label: 'Error', className: 'bg-red-200 text-red-800' },
  };

  const { label, className } = config[status] || config.pending;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
