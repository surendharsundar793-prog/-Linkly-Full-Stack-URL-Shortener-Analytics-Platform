import { BACKEND_ROOT_URL } from '../services/api';

const labels = {
  idle: 'Copy',
  copying: 'Copying…',
  copied: '✓ Copied',
  failed: 'Retry copy',
};

export default function CopyableShortLink({ shortUrl, clipboard }) {
  const url = new URL(`${BACKEND_ROOT_URL}/${shortUrl}`, window.location.origin).href;
  const { copy, pending, feedback } = clipboard;
  const status = feedback?.url === url ? feedback.status : 'idle';

  return (
    <div className="link-card-short-row">
      <a href={url} target="_blank" rel="noopener noreferrer" className="link-card-short-url">
        {url.replace(/^https?:\/\//, '')}
      </a>
      <button
        type="button"
        onClick={() => copy(url)}
        className={`link-card-copy-icon ${status}`}
        disabled={pending}
        title="Copy short link"
        aria-live="polite"
      >
        {labels[status]}
      </button>
      {status === 'failed' && (
        <div className="link-copy-fallback">
          <p role="alert">Automatic copy failed. Select the link below and copy it manually.</p>
          <input
            aria-label="Short link to copy manually"
            readOnly
            value={url}
            onFocus={(event) => event.target.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </div>
  );
}
