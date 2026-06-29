import { useState } from 'react';
import { addVisitLog } from '../firebase/firestore';
import { useAuth } from '../hooks/useAuth';

export default function VisitLogForm({ onSuccess }) {
  const { user, userDoc } = useAuth();
  const [form, setForm] = useState({
    visitorName: '',
    visitorType: 'Design Engineer',
    company: '',
    contactNumber: '',
    engineerLicenseNumber: '',
    purpose: 'Plan submission enquiry',
    submissionRef: '',
    details: '',
    followUpRequired: false,
    followUpDate: '',
    followUpNotes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await addVisitLog({
        ...form,
        officerId: user.uid,
        officerName: userDoc?.name || user.email,
      });
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 bg-red-50 text-red-700 rounded text-sm">{error}</div>}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Visitor Full Name *</label>
          <input required value={form.visitorName} onChange={(e) => set('visitorName', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Visitor Type *</label>
          <select value={form.visitorType} onChange={(e) => set('visitorType', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            {['Design Engineer', 'Building Contractor', 'Shop Owner', 'Other'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Company / Firm</label>
          <input value={form.company} onChange={(e) => set('company', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
          <input type="tel" value={form.contactNumber} onChange={(e) => set('contactNumber', e.target.value)}
            placeholder="+971" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Engineer License Number</label>
          <input value={form.engineerLicenseNumber} onChange={(e) => set('engineerLicenseNumber', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Purpose of Visit *</label>
          <select value={form.purpose} onChange={(e) => set('purpose', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            {['Plan submission enquiry', 'Correction follow-up', 'New application', 'Certificate collection', 'Other'].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Link to Submission Ref</label>
          <input value={form.submissionRef} onChange={(e) => set('submissionRef', e.target.value)}
            placeholder="DCD-2026-..." className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Officer Handling</label>
          <input disabled value={userDoc?.name || user?.email || ''} className="w-full border bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-500" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Details Discussed *</label>
        <textarea required value={form.details} onChange={(e) => set('details', e.target.value)}
          rows={4} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Follow-up required?</label>
        <button type="button" onClick={() => set('followUpRequired', !form.followUpRequired)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.followUpRequired ? 'bg-green-600' : 'bg-gray-300'}`}>
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.followUpRequired ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>

      {form.followUpRequired && (
        <div className="grid grid-cols-2 gap-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Date</label>
            <input type="datetime-local" value={form.followUpDate} onChange={(e) => set('followUpDate', e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Notes</label>
            <input value={form.followUpNotes} onChange={(e) => set('followUpNotes', e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading}
          className="px-6 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50">
          {loading ? 'Saving...' : 'Log Visit'}
        </button>
      </div>
    </form>
  );
}
