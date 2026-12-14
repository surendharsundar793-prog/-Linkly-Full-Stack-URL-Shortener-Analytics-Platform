import { useState } from 'react';

export default function useSubmission() {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  function submit(task) {
    return async event => {
      event.preventDefault();
      if (pending) return;
      const form = event.currentTarget;
      const fields = Object.fromEntries(new FormData(form));
      setPending(true);
      setFeedback(null);
      try {
        const result = await task(fields, form);
        if (result) setFeedback(result);
      } catch (err) {
        const message = err.response?.data?.message;
        const fallback = err.code === 'ECONNABORTED'
          ? 'The request timed out. Check your connection and try again.'
          : 'We couldn’t confirm the request. Please try again.';
        setFeedback({ error: typeof message === 'string' ? message.replace(/^❌\s*/, '') : fallback });
      } finally {
        setPending(false);
      }
    };
  }

  return { submit, pending, feedback, clear: () => setFeedback(null) };
}
