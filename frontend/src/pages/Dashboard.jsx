import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Plus, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useMySubmissions } from '../hooks/useSubmissions';
import { logoutUser } from '../firebase/auth';
import StatusBadge from '../components/StatusBadge';
import UnverifiedBadge from '../components/UnverifiedBadge';

function timeAgo(ts) {
  if (!ts) return '';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString();
}

export default function Dashboard() {
  const { user, userDoc } = useAuth();
  const { submissions, loading } = useMySubmissions(user?.uid);
  const navigate = useNavigate();

  async function handleLogout() {
    await logoutUser();
    navigate('/');
  }

  const isUnverified = (s) => (s.status === 'approved' || s.status === 'rejected') && !s.verifiedBy;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={24} className="text-green-700" />
            <span className="font-bold text-lg text-gray-900">CivGuard AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/profile" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
              <User size={16} /> {userDoc?.name || user?.email}
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Submissions</h1>
            <p className="text-sm text-gray-500 mt-1">Track all your plan submissions and AI results</p>
          </div>
          <Link to="/submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800">
            <Plus size={16} /> New Submission
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-16">
            <ShieldCheck size={48} className="mx-auto text-gray-200 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No submissions yet</h3>
            <p className="text-sm text-gray-500 mb-6">Submit your first building plan for AI compliance review.</p>
            <Link to="/submit" className="px-5 py-2.5 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800">
              Submit a Plan
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Reference</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Type</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {submissions.map((s) => (
                  <tr key={s.id}
                    onClick={() => navigate(`/submission/${s.id}`)}
                    className={`cursor-pointer hover:bg-gray-50 transition-colors ${isUnverified(s) ? 'border-l-4 border-l-orange-400' : ''}`}>
                    <td className="px-6 py-4 text-sm font-mono text-gray-700">{s.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 capitalize">
                      {(s.submissionType || '').replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={s.status} />
                        {isUnverified(s) && <UnverifiedBadge />}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{timeAgo(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
