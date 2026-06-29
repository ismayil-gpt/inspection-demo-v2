import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, Users, CheckCircle, XCircle, Clock, AlertTriangle, BarChart3 } from 'lucide-react';
import { useAllSubmissions } from '../../hooks/useSubmissions';
import { useAuth } from '../../hooks/useAuth';
import { logoutUser } from '../../firebase/auth';
import StatusBadge from '../../components/StatusBadge';
import UnverifiedBadge from '../../components/UnverifiedBadge';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <div className="flex items-center gap-3 mb-2">
        <Icon size={20} className={color} />
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function timeAgo(ts) {
  if (!ts) return '';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString();
}

export default function AdminDashboard() {
  const { user, userDoc } = useAuth();
  const { submissions } = useAllSubmissions();
  const navigate = useNavigate();

  const now = Date.now();
  const last24h = submissions.filter(s => {
    const ts = s.createdAt?.toDate ? s.createdAt.toDate() : new Date(s.createdAt || 0);
    return now - ts.getTime() < 86400000;
  });

  const approved24h = last24h.filter(s => s.status === 'approved').length;
  const rejected24h = last24h.filter(s => s.status === 'rejected').length;
  const unverified = submissions.filter(s => (s.status === 'approved' || s.status === 'rejected') && !s.verifiedBy);
  const totalApproved = submissions.filter(s => s.status === 'approved' || s.status === 'verified').length;
  const totalRejected = submissions.filter(s => s.status === 'rejected').length;
  const approvalRate = submissions.length > 0 ? Math.round((totalApproved / submissions.length) * 100) : 0;

  const isUnverified = (s) => (s.status === 'approved' || s.status === 'rejected') && !s.verifiedBy;

  async function handleLogout() {
    await logoutUser();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-60 bg-gray-900 text-white flex flex-col">
        <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-700">
          <ShieldCheck size={22} className="text-green-400" />
          <span className="font-bold text-lg">CivGuard AI</span>
        </div>
        {unverified.length > 0 && (
          <div className="mx-4 mt-4 px-3 py-2 bg-orange-500/20 border border-orange-500/30 rounded-lg flex items-center gap-2">
            <AlertTriangle size={14} className="text-orange-400" />
            <span className="text-xs text-orange-300">{unverified.length} unverified</span>
          </div>
        )}
        <nav className="flex-1 px-4 py-4 space-y-1">
          {[
            { to: '/admin', label: 'Dashboard', Icon: BarChart3 },
            { to: '/admin/submissions', label: 'Submissions', Icon: CheckCircle },
            { to: '/admin/visits', label: 'Visit Log', Icon: Users },
            { to: '/admin/analytics', label: 'Analytics', Icon: BarChart3 },
          ].map(({ to, label, Icon }) => (
            <Link key={to} to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors">
              <Icon size={16} /> {label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-gray-700">
          <p className="text-xs text-gray-500 mb-2">{userDoc?.name || user?.email}</p>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-red-400">
            <LogOut size={14} /> Log out
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="ml-60 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-sm text-gray-500 mb-8">Real-time overview of all submissions and activity</p>

        {/* Last 24h */}
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Last 24 Hours</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Clock} label="Submissions" value={last24h.length} color="text-blue-500" />
          <StatCard icon={CheckCircle} label="AI Approved" value={approved24h} color="text-green-500" />
          <StatCard icon={XCircle} label="AI Rejected" value={rejected24h} color="text-red-500" />
          <StatCard icon={AlertTriangle} label="Unverified" value={unverified.length} color="text-orange-500" />
        </div>

        {/* Overall */}
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Overall Statistics</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Clock} label="Total Submissions" value={submissions.length} color="text-gray-500" />
          <StatCard icon={CheckCircle} label="Total Approved" value={totalApproved} color="text-green-500" />
          <StatCard icon={XCircle} label="Total Rejected" value={totalRejected} color="text-red-500" />
          <StatCard icon={BarChart3} label="Approval Rate" value={`${approvalRate}%`} color="text-blue-500" />
        </div>

        {/* Recent submissions */}
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Recent Submissions</h3>
            <Link to="/admin/submissions" className="text-sm text-green-700 hover:underline">View all</Link>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Applicant', 'Type', 'Status', 'Submitted'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {submissions.slice(0, 20).map(s => (
                <tr key={s.id}
                  onClick={() => navigate(`/admin/submission/${s.id}`)}
                  className={`cursor-pointer hover:bg-gray-50 ${isUnverified(s) ? 'border-l-4 border-l-orange-400' : ''}`}>
                  <td className="px-6 py-3 text-sm text-gray-800">{s.applicantName || '—'}</td>
                  <td className="px-6 py-3 text-sm text-gray-600 capitalize">{(s.submissionType || '').replace('_', ' ')}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={s.status} />
                      {isUnverified(s) && <UnverifiedBadge />}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-400">{timeAgo(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
