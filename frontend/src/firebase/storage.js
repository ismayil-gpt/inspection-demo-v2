import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import app from './config';

export const storage = getStorage(app);

export function uploadBlueprint(userId, submissionId, file, onProgress) {
  const path = `blueprints/${userId}/${submissionId}/blueprint.${file.name.split('.').pop()}`;
  const storageRef = ref(storage, path);
  const task = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        if (onProgress) onProgress(pct);
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve({ url, path });
      }
    );
  });
}
