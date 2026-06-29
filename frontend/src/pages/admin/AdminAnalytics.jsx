import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAllSubmissions } from '../../hooks/useSubmissions';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend,
} from 'recharts';

export default function AdminAnalytics() {
  const { submissions } = useAllSubmissions();

  // Submissions by type
  const byType = ['new_building', 'shop_office', 'event', 'hazmat'].map(type => ({
    name: type.replace('_', ' '),
    count: submissions.filter(s => s.submissionType === type).length,
  }));

  // Submissions over last 30 days
  const days = {};
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    days[d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })] = { date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), total: 0, approved: 0, rejected: 0 };
  }
  submissions.forEach(s => {
    const ts = s.createdAt?.toDate ? s.createdAt.toDate() : new Date(s.createdAt || 0);
    if (now - ts.getTime() < 30 * 86400000) {
      const key = ts.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      if (days[key]) {
        days[key].total++;
        if (s.status === 'approved') days[key].approved++;
        if (s.status === 'rejected') days[key].rejected++;
      }
    }
  });
  const timelineData = Object.values(days);

  const totalApproved = submissions.filter(s => ['approved', 'verified'].includes(s.status)).length;
  const approvalRate = submissions.length > 0 ? Math.round(totalApproved / submissions.length * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="font-semibold text-gray-900">Analytics</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Submissions', value: submissions.length },
            { label: 'Approval Rate', value: `${approvalRate}%` },
            { label: 'Pending Verification', value: submissions.filter(s => (s.status === 'approved' || s.status === 'rejected') && !s.verifiedBy).length },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        {/* By type */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 mb-6">Submissions by Plan Type</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byType}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#15803d" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Timeline */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 mb-6">Submissions — Last 30 Days</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#3b82f6" dot={false} name="Total" />
              <Line type="monotone" dataKey="approved" stroke="#16a34a" dot={false} name="Approved" />
              <Line type="monotone" dataKey="rejected" stroke="#dc2626" dot={false} name="Rejected" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </main>
    </div>
  );
}
