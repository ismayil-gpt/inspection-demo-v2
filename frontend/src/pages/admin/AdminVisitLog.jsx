import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, X, AlertTriangle } from 'lucide-react';
import { subscribeToVisitLogs } from '../../firebase/firestore';
import VisitLogForm from '../../components/VisitLogForm';

function timeStr(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString();
}

export default function AdminVisitLog() {
  const [logs, setLogs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsub = subscribeToVisitLogs(setLogs);
    return unsub;
  }, []);

  const filtered = logs.filter(l =>
    !search || (l.visitorName || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.purpose || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="font-semibold text-gray-900">In-Person Visit Log</h1>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800">
            <Plus size={16} /> Log New Visit
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by visitor name or purpose..." className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Date/Time', 'Visitor', 'Type', 'Purpose', 'Officer', 'Follow-up'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(log => (
                <tr key={log.id} className={`hover:bg-gray-50 ${log.followUpRequired ? 'border-l-4 border-l-amber-400' : ''}`}>
                  <td className="px-5 py-3 text-xs text-gray-500 whitespace-nowrap">{timeStr(log.visitedAt)}</td>
                  <td className="px-5 py-3">
                    <p className="text-sm font-medium text-gray-800">{log.visitorName}</p>
                    <p className="text-xs text-gray-400">{log.company}</p>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">{log.visitorType}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{log.purpose}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{log.officerName}</td>
                  <td className="px-5 py-3">
                    {log.followUpRequired && (
                      <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                        <AlertTriangle size={10} /> Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">No visit logs found.</div>
          )}
        </div>
      </main>

      {/* New Visit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Log New Visit</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <VisitLogForm onSuccess={() => setShowForm(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
