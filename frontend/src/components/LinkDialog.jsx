import { useLayoutEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, Pencil, Share2, Trash2, X } from 'lucide-react';
import api from '../services/api';
import { shortLinkUrl, validDestination } from '../services/links';
import useLinkClipboard from '../hooks/useLinkClipboard';

function ShareOptions({ url }) {
  const { copy, feedback, pending } = useLinkClipboard();
  const [error, setError] = useState('');
  const copied = feedback?.status === 'copied';

  async function share() {
    setError('');
    try {
      await navigator.share({ url });
    } catch (err) {
      if (err.name !== 'AbortError') setError('Sharing is unavailable. Copy the link instead.');
    }
  }

  return (
    <>
      <label htmlFor="share-url">Short link</label>
      <div className="link-share-field">
        <input id="share-url" value={url} readOnly onFocus={event => event.target.select()}
          onClick={event => event.currentTarget.select()} />
        <button type="button" className="link-primary" disabled={pending} aria-live="polite"
          onClick={() => { setError(''); copy(url); }}>
          {copied ? <Check /> : <Copy />}
          {pending ? 'Copying…' : copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      {feedback?.status === 'failed' && <p role="alert">Select the link above and copy it manually.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="link-share-options">
        <a href={'mailto:?body=' + encodeURIComponent(url)}><Mail />Email</a>
        {navigator.share && <button type="button" onClick={share}><Share2 />Share via device</button>}
      </div>
    </>
  );
}

const dialogs = {
  share: { title: 'Share link', icon: Share2 },
  edit: { title: 'Edit destination', icon: Pencil },
  delete: { title: 'Delete link?', icon: Trash2 },
};

export default function LinkDialog({ action, link, onClose, onUpdate, onDelete }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { title, icon: Icon } = dialogs[action];
  const url = shortLinkUrl(link.shortUrl);
  const deleting = action === 'delete';

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    element.querySelector('#edit-input')?.focus();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const input = event.currentTarget.elements.destination;
    if (!deleting && !validDestination(input)) {
      setError('Enter a valid URL starting with https:// or http://.');
      input.focus();
      return;
    }

    setBusy(true);
    setError('');
    try {
      const endpoint = '/urls/' + link.id;
      if (deleting) {
        await api.delete(endpoint);
        onDelete(link.id);
      } else {
        const { data } = await api.put(endpoint, { originalUrl: input.value.trim() });
        if (data?.data?.id !== link.id || !data.data.shortUrl || !data.data.originalUrl) {
          setError('Unable to confirm your update. Refresh your links and check the destination.');
          return;
        }
        onUpdate(data.data);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your changes. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="link-dialog" aria-labelledby="link-dialog-heading"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
      <div className="link-dialog-heading">
        <Icon aria-hidden="true" />
        <h2 id="link-dialog-heading">{title}</h2>
        <button type="button" aria-label="Close" disabled={busy} onClick={onClose}><X /></button>
      </div>
      {action === 'share' ? <ShareOptions url={url} /> : (
        <form onSubmit={submit} noValidate aria-busy={busy}>
          <p className="link-dialog-url">{url}</p>
          {deleting ? (
            <p>This short link will stop redirecting to {link.originalUrl}. Deleting it is permanent.</p>
          ) : (
            <>
              <label htmlFor="edit-input">Destination URL</label>
              <input id="edit-input" type="url" name="destination" defaultValue={link.originalUrl}
                readOnly={busy} required autoCapitalize="none" spellCheck={false}
                onChange={() => setError('')} />
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="link-dialog-actions">
            <button type="button" disabled={busy} onClick={onClose}>Cancel</button>
            <button type="submit" className={deleting ? 'link-danger' : 'link-primary'} disabled={busy}>
              {deleting ? (busy ? 'Deleting…' : 'Delete link') : (busy ? 'Saving…' : 'Save changes')}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
