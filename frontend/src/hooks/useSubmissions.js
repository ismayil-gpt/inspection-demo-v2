import { useState, useEffect } from 'react';
import { subscribeToUserSubmissions, subscribeToAllSubmissions } from '../firebase/firestore';

export function useMySubmissions(uid) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) { setLoading(false); return; }
    const unsub = subscribeToUserSubmissions(uid, (data) => {
      setSubmissions(data);
      setLoading(false);
    });
    return unsub;
  }, [uid]);

  return { submissions, loading };
}

export function useAllSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToAllSubmissions((data) => {
      setSubmissions(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  return { submissions, loading };
}
