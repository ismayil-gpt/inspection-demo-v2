import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import app from './config';
import { createUserDoc } from './firestore';

export const auth = getAuth(app);

export async function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerUser(email, password, userData) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await createUserDoc(cred.user.uid, { email, ...userData });
  return cred;
}

export async function logoutUser() {
  return signOut(auth);
}
