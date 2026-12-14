import { useEffect, useState } from 'react';
import api from '../services/api';

export default function useSavedUrls() {
  const [urls, setUrls] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    const { signal } = controller;

    api.get('/urls', { signal })
      .then(({ data }) => {
        if (signal.aborted) return;
        const saved = data?.data ?? [];
        setUrls((current) => {
          // Quick Create can finish before this initial request.
          if (current.length === 0) return saved;
          const ids = new Set(current.map((url) => url.id));
          return [...current, ...saved.filter((url) => !ids.has(url.id))];
        });
        setStatus('ready');
      })
      .catch((error) => {
        if (signal.aborted) return;
        console.error('Failed to load URLs:', error);
        setStatus('failed');
      });

    return () => controller.abort();
  }, [status]);

  return {
    urls, setUrls,
    loading: status === 'loading',
    loadFailed: status === 'failed',
    retry: () => setStatus('loading'),
  };
}
