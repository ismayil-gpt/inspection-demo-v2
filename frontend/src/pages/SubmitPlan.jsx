import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { createSubmission, updateSubmission, writeAiResult } from '../firebase/firestore';
import { saveCertificate, saveReport, saveAnnotatedImage } from '../firebase/realtimedb';
import Step1Type from '../components/SubmissionForm/Step1Type';
import Step2Building from '../components/SubmissionForm/Step2Building';
import Step2Shop from '../components/SubmissionForm/Step2Shop';
import Step3Upload from '../components/SubmissionForm/Step3Upload';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function stripUndefined(obj) {
  return JSON.parse(JSON.stringify(obj, (_, v) => (v === undefined ? null : v)));
}

const STEPS = [
  { label: 'Type', n: 1 },
  { label: 'Details', n: 2 },
  { label: 'Upload', n: 3 },
];

export default function SubmitPlan() {
  const { user, userDoc } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submissionType, setSubmissionType] = useState('');
  const [formData, setFormData] = useState({});
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  function canNext() {
    if (step === 1) return !!submissionType;
    if (step === 3) return !!file;
    return true;
  }

  async function handleSubmit() {
    if (!file || !user) return;
    setError('');

    const applicantName = userDoc?.name || user.email || 'Unknown';
    const mergedForm = stripUndefined({
      ...formData,
      submission_type: submissionType,
      applicant_name: applicantName,
      _filename: file?.name || '',
    });

    try {
      // 1. Create Firestore submission document
      setStatus('Creating submission...');
      const submissionId = await createSubmission({
        userId: user.uid,
        applicantName,
        submissionType,
        formData: mergedForm,
        status: 'processing',
      });

      // 2. Send blueprint to backend for analysis
      setStatus('Analysing blueprint...');
      const fd = new FormData();
      fd.append('submission_id', submissionId);
      fd.append('form_data', JSON.stringify(mergedForm));
      fd.append('file', file);

      const response = await fetch(`${API_URL}/analyse`, { method: 'POST', body: fd });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || `Server error ${response.status}`);
      }

      const { result } = await response.json();

      // 3. Write AI result to Firestore
      setStatus('Saving results...');
      await writeAiResult(submissionId, result);

      // 4. Save PDF + annotated floor plan image to Realtime Database
      if (result.certificate_pdf_base64) {
        await saveCertificate(submissionId, result.certificate_pdf_base64);
      }
      if (result.report_pdf_base64) {
        await saveReport(submissionId, result.report_pdf_base64);
      }
      if (result.annotated_image_base64) {
        await saveAnnotatedImage(submissionId, result.annotated_image_base64);
      }

      // 5. Update submission status in Firestore
      await updateSubmission(submissionId, {
        status: result.overall_result === 'approved' ? 'approved' : 'rejected',
      });

      navigate(`/submission/${submissionId}`);
    } catch (err) {
      setError(err.message);
      setStatus('');
    }
  }

  const busy = !!status;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-green-700" />
            <span className="font-semibold text-gray-900">New Submission</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map(({ label, n }, i) => (
            <div key={n} className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
                step === n ? 'bg-green-700 text-white' : step > n ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'
              }`}>{n}</div>
              <span className={`text-sm ${step === n ? 'font-medium text-gray-900' : 'text-gray-400'}`}>{label}</span>
              {i < STEPS.length - 1 && <div className="w-8 h-px bg-gray-200 mx-1" />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-8">
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

          {step === 1 && <Step1Type value={submissionType} onChange={setSubmissionType} />}
          {step === 2 && (submissionType === 'new_building'
            ? <Step2Building form={formData} onChange={setFormData} />
            : <Step2Shop form={formData} onChange={setFormData} />
          )}
          {step === 3 && <Step3Upload file={file} onChange={setFile} />}

          {/* Progress indicator */}
          {busy && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
              <Loader2 size={18} className="animate-spin text-blue-600 flex-shrink-0" />
              <span className="text-sm text-blue-700">{status}</span>
            </div>
          )}

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <button onClick={() => setStep(s => s - 1)} disabled={step === 1 || busy}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40">
              <ArrowLeft size={16} /> Back
            </button>
            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)} disabled={!canNext()}
                className="flex items-center gap-2 px-5 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-40">
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={!canNext() || busy}
                className="flex items-center gap-2 px-5 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-40">
                {busy ? <><Loader2 size={16} className="animate-spin" /> {status}</> : 'Submit for Review'}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
