import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, AlertTriangle, Download, Loader2 } from 'lucide-react';
import { subscribeToSubmission, getAiResult, updateSubmission } from '../../firebase/firestore';
import { getCertificate, getReport, downloadBase64PDF } from '../../firebase/realtimedb';
import { useAuth } from '../../hooks/useAuth';
import StatusBadge from '../../components/StatusBadge';
import UnverifiedBadge from '../../components/UnverifiedBadge';
import ChecklistItem from '../../components/ChecklistItem';

export default function AdminSubmissionDetail() {
  const { id } = useParams();
  const { user, userDoc } = useAuth();
  const [submission, setSubmission] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [showOverride, setShowOverride] = useState(null);
  const [downloading, setDownloading] = useState(false);

  async function handleDownload(type) {
    setDownloading(true);
    const data = type === 'cert' ? await getCertificate(id) : await getReport(id);
    if (data?.pdf_base64) {
      const name = type === 'cert' ? `approval_certificate_${id.slice(0,8)}.pdf` : `rejection_report_${id.slice(0,8)}.pdf`;
      downloadBase64PDF(data.pdf_base64, name);
    } else {
      alert('Document not available yet.');
    }
    setDownloading(false);
  }

  useEffect(() => {
    const unsub = subscribeToSubmission(id, (data) => {
      setSubmission(data);
      setLoading(false);
    });
    return unsub;
  }, [id]);

  useEffect(() => {
    if (submission && !aiResult) {
      getAiResult(id).then(setAiResult);
    }
  }, [submission, aiResult, id]);

  async function handleVerify() {
    setSaving(true);
    await updateSubmission(id, {
      verifiedBy: userDoc?.name || user?.email,
      verifiedAt: new Date(),
      status: submission.status,
    });
    setSaving(false);
  }

  async function handleOverride(direction) {
    if (!overrideReason.trim()) { alert('Please enter a reason for the override.'); return; }
    setSaving(true);
    const newStatus = direction === 'approve' ? 'approved' : 'rejected';
    await updateSubmission(id, {
      status: newStatus,
      verifiedBy: userDoc?.name || user?.email,
      verifiedAt: new Date(),
      overriddenBy: userDoc?.name || user?.email,
      overrideReason,
      originalAiResult: submission.status,
    });
    setShowOverride(null);
    setOverrideReason('');
    setSaving(false);
  }

  async function handleAddRemarks() {
    if (!remarks.trim()) return;
    setSaving(true);
    await updateSubmission(id, { officerRemarks: remarks });
    setSaving(false);
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;
  if (!submission) return <div className="min-h-screen flex items-center justify-center text-gray-400">Not found.</div>;

  const isUnverified = (submission.status === 'approved' || submission.status === 'rejected') && !submission.verifiedBy;
  const isVerified = !!submission.verifiedBy;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/admin/submissions" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800">
            <ArrowLeft size={16} /> All Submissions
          </Link>
          <div className="flex items-center gap-3">
            <StatusBadge status={submission.status} />
            {isUnverified && <UnverifiedBadge />}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Unverified banner */}
        {isUnverified && (
          <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-xl">
            <AlertTriangle size={20} className="text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-orange-700">
              This result has not been verified by a DCD officer. Verify to notify the applicant of the official decision.
            </p>
          </div>
        )}

        {/* Applicant info */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Submission Information</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            {[
              ['Applicant', submission.applicantName],
              ['Submission Type', (submission.submissionType || '').replace('_', ' ')],
              ['Submission ID', id.slice(0, 8).toUpperCase()],
              ['Project / Property', submission.formData?.project_name || submission.formData?.shop_name || '—'],
              ['Status', submission.status],
              ['Verified By', submission.verifiedBy || 'Not verified'],
            ].map(([label, value]) => (
              <div key={label}>
                <span className="text-gray-400 block">{label}</span>
                <span className="font-medium text-gray-800 capitalize">{value || '—'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Blueprint link */}
        {submission.blueprintUrl && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Blueprint</h3>
            <a href={submission.blueprintUrl} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 text-sm text-green-700 hover:underline">
              <Download size={16} /> View / Download Blueprint
            </a>
          </div>
        )}

        {/* AI Result */}
        {aiResult && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 mb-2">AI Analysis Result</h3>
            <div className="flex gap-6 text-sm text-gray-600 mb-4">
              <span>Confidence: <strong>{aiResult.confidence}%</strong></span>
              <span>Passes: <strong className="text-green-700">{aiResult.pass_count}</strong></span>
              <span>Failures: <strong className="text-red-700">{aiResult.fail_count}</strong></span>
              <span>Processing: <strong>{aiResult.processing_time_s}s</strong></span>
            </div>
            {aiResult.summary && <p className="text-sm text-gray-600 mb-4 leading-relaxed">{aiResult.summary}</p>}
            <div className="space-y-3">
              {aiResult.checks?.map((check) => (
                <ChecklistItem key={check.rule_key} check={check} />
              ))}
            </div>
          </div>
        )}

        {/* Officer actions */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Officer Actions</h3>
          <div className="space-y-4">
            {/* Verify */}
            {!isVerified && (submission.status === 'approved' || submission.status === 'rejected') && (
              <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                <CheckCircle size={20} className="text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-800">Verify AI Decision</p>
                  <p className="text-xs text-green-600">Confirm the AI result is correct. Applicant will be notified.</p>
                </div>
                <button onClick={handleVerify} disabled={saving}
                  className="px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : 'Verify'}
                </button>
              </div>
            )}

            {/* Override */}
            {!showOverride ? (
              <div className="flex gap-3">
                <button onClick={() => setShowOverride('approve')}
                  className="px-4 py-2 border border-green-600 text-green-700 rounded-lg text-sm hover:bg-green-50">
                  Override → Approve
                </button>
                <button onClick={() => setShowOverride('reject')}
                  className="px-4 py-2 border border-red-500 text-red-600 rounded-lg text-sm hover:bg-red-50">
                  Override → Reject
                </button>
              </div>
            ) : (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl space-y-3">
                <p className="text-sm font-medium text-yellow-800">
                  Override to: <strong>{showOverride === 'approve' ? 'APPROVED' : 'REJECTED'}</strong>
                </p>
                <textarea value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Enter reason for override (required)..." rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                <div className="flex gap-3">
                  <button onClick={() => handleOverride(showOverride)} disabled={saving}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm font-medium hover:bg-yellow-700 disabled:opacity-50">
                    Confirm Override
                  </button>
                  <button onClick={() => { setShowOverride(null); setOverrideReason(''); }}
                    className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Remarks */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Add Remarks for Applicant</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)}
                placeholder="Optional remarks visible to the applicant..." rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              <button onClick={handleAddRemarks} disabled={!remarks.trim() || saving}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm hover:bg-gray-800 disabled:opacity-50">
                Save Remarks
              </button>
            </div>
          </div>
        </div>

        {/* Certificates */}
        {(submission.status === 'approved' || submission.status === 'rejected' || submission.status === 'verified') && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Documents</h3>
            {(submission.status === 'approved' || submission.status === 'verified') && (
              <button onClick={() => handleDownload('cert')} disabled={downloading}
                className="flex items-center gap-2 text-sm text-green-700 hover:underline mb-2 disabled:opacity-50">
                {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                Download Approval Certificate
              </button>
            )}
            {submission.status === 'rejected' && (
              <button onClick={() => handleDownload('report')} disabled={downloading}
                className="flex items-center gap-2 text-sm text-red-700 hover:underline disabled:opacity-50">
                {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                Download Rejection Report
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
