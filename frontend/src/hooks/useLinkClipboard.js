import { useEffect, useState } from 'react';

export default function useLinkClipboard() {
  const [feedback, setFeedback] = useState(null);
  const pending = feedback?.status === 'copying';

  useEffect(() => {
    if (feedback?.status !== 'copied') return;

    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copy(url) {
    if (pending) return;
    setFeedback({ url, status: 'copying' });
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ url, status: 'copied' });
    } catch {
      // Browsers may deny access or omit the Clipboard API entirely.
      setFeedback({ url, status: 'failed' });
    }
  }

  return { copy, pending, feedback };
}
