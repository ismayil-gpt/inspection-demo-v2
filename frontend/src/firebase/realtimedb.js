import { getDatabase, ref, set, get, onValue, off } from 'firebase/database';
import app from './config';

export const rtdb = getDatabase(app);

export function subscribeToSubmissionStatus(submissionId, callback) {
  const r = ref(rtdb, `submission_status/${submissionId}`);
  onValue(r, (snap) => {
    if (snap.exists()) callback(snap.val());
  });
  return () => off(r);
}

export async function saveCertificate(submissionId, pdfBase64) {
  await set(ref(rtdb, `certificates/${submissionId}`), {
    pdf_base64: pdfBase64,
    created_at: new Date().toISOString(),
  });
}

export async function saveReport(submissionId, pdfBase64) {
  await set(ref(rtdb, `reports/${submissionId}`), {
    pdf_base64: pdfBase64,
    created_at: new Date().toISOString(),
  });
}

export async function getCertificate(submissionId) {
  const snap = await get(ref(rtdb, `certificates/${submissionId}`));
  return snap.exists() ? snap.val() : null;
}

export async function getReport(submissionId) {
  const snap = await get(ref(rtdb, `reports/${submissionId}`));
  return snap.exists() ? snap.val() : null;
}

export async function saveAnnotatedImage(submissionId, imageBase64) {
  await set(ref(rtdb, `annotated_images/${submissionId}`), {
    image_base64: imageBase64,
    created_at: new Date().toISOString(),
  });
}

export async function getAnnotatedImage(submissionId) {
  const snap = await get(ref(rtdb, `annotated_images/${submissionId}`));
  return snap.exists() ? snap.val() : null;
}

export function downloadBase64PDF(base64, filename) {
  const byteChars = atob(base64);
  const byteArray = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteArray[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([byteArray], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
