import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  getDocs,
} from 'firebase/firestore';
import app from './config';

export const db = getFirestore(app);

export async function createUserDoc(uid, data) {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    role: 'applicant',
    createdAt: serverTimestamp(),
  });
}

export async function getUserDoc(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

function stripUndefined(obj) {
  return JSON.parse(JSON.stringify(obj, (_, v) => (v === undefined ? null : v)));
}

export async function createSubmission(data) {
  const ref = await addDoc(collection(db, 'submissions'), {
    ...stripUndefined(data),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getSubmission(id) {
  const snap = await getDoc(doc(db, 'submissions', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export function subscribeToSubmission(id, callback) {
  return onSnapshot(doc(db, 'submissions', id), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() });
  });
}

export function subscribeToUserSubmissions(uid, callback) {
  // No orderBy here — avoids composite index requirement; sort client-side
  const q = query(collection(db, 'submissions'), where('userId', '==', uid));
  return onSnapshot(q, (snap) => {
    const docs = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.seconds ?? 0;
        const tb = b.createdAt?.seconds ?? 0;
        return tb - ta;
      });
    callback(docs);
  });
}

export function subscribeToAllSubmissions(callback, limitCount = 50) {
  const q = query(
    collection(db, 'submissions'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function writeAiResult(submissionId, result) {
  // Strip large base64 fields before storing in Firestore (PDFs + annotated image go to RTDB)
  const { certificate_pdf_base64, report_pdf_base64, extracted_data, annotated_image_base64, ...clean } = result;
  await setDoc(doc(db, 'ai_results', submissionId), {
    ...clean,
    processedAt: serverTimestamp(),
  });
}

export async function getAiResult(submissionId) {
  const snap = await getDoc(doc(db, 'ai_results', submissionId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export function subscribeToAiResult(submissionId, callback) {
  return onSnapshot(doc(db, 'ai_results', submissionId), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() });
  });
}

export async function updateSubmission(id, data) {
  await updateDoc(doc(db, 'submissions', id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function addVisitLog(data) {
  return addDoc(collection(db, 'visit_logs'), {
    ...data,
    visitedAt: serverTimestamp(),
  });
}

export async function getVisitLogs() {
  const q = query(collection(db, 'visit_logs'), orderBy('visitedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function subscribeToVisitLogs(callback) {
  const q = query(collection(db, 'visit_logs'), orderBy('visitedAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function getAllSubmissions() {
  const q = query(collection(db, 'submissions'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
