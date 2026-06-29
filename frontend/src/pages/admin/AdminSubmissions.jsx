import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAllSubmissions } from '../../hooks/useSubmissions';
import StatusBadge from '../../components/StatusBadge';
import UnverifiedBadge from '../../components/UnverifiedBadge';
import { ArrowLeft } from 'lucide-react';

function timeAgo(ts) {
  if (!ts) return '';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString();
}

export default function AdminSubmissions() {
  const { submissions, loading } = useAllSubmissions();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  const isUnverified = (s) => (s.status === 'approved' || s.status === 'rejected') && !s.verifiedBy;

  const filtered = submissions.filter(s => {
    if (statusFilter && s.status !== statusFilter) return false;
    if (typeFilter && s.submissionType !== typeFilter) return false;
    if (search && !(s.applicantName || '').toLowerCase().includes(search.toLowerCase()) &&
        !s.id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="font-semibold text-gray-900">All Submissions</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applicant or ref..." className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-green-500" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="">All statuses</option>
            {['pending', 'processing', 'approved', 'rejected', 'verified', 'overridden'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="">All types</option>
            {['new_building', 'shop_office', 'event', 'hazmat'].map(t => (
              <option key={t} value={t}>{t.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Ref', 'Applicant', 'Type', 'Status', 'Verified', 'Submitted'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(s => (
                  <tr key={s.id} onClick={() => navigate(`/admin/submission/${s.id}`)}
                    className={`cursor-pointer hover:bg-gray-50 ${isUnverified(s) ? 'border-l-4 border-l-orange-400' : ''}`}>
                    <td className="px-5 py-3 text-xs font-mono text-gray-500">{s.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-5 py-3 text-sm text-gray-800">{s.applicantName || '—'}</td>
                    <td className="px-5 py-3 text-sm text-gray-600 capitalize">{(s.submissionType || '').replace('_', ' ')}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={s.status} />
                        {isUnverified(s) && <UnverifiedBadge />}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-500">{s.verifiedBy || '—'}</td>
                    <td className="px-5 py-3 text-xs text-gray-400">{timeAgo(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-400 text-sm">No submissions match your filters.</div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
