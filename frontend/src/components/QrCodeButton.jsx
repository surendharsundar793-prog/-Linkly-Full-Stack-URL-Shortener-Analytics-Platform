import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { downloadQr } from '../services/qr';
import '../styles/qr.css';

function QrDialog({ url, onClose }) {
  const dialog = useRef(null);
  const image = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function download(format) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await downloadQr(image.current, url, format);
    } catch {
      setError('Could not prepare the ' + format.toUpperCase() + ' file. Try the other format.');
    } finally {
      setBusy(false);
    }
  }

  return createPortal(
    <dialog ref={dialog} className="qr-dialog" aria-labelledby="qr-title" aria-describedby="qr-link"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <header>
        <QrCode size={21} aria-hidden="true" />
        <h2 id="qr-title">QR code</h2>
        <button type="button" aria-label="Close" onClick={onClose}><X size={20} /></button>
      </header>
      <div className="qr-preview">
        <QRCodeSVG ref={image} value={url} size={1024} level="M" marginSize={4}
          bgColor="#ffffff" fgColor="#101b33" aria-label={'QR code for ' + url} />
      </div>
      <p id="qr-link" dir="ltr">{url}</p>
      <p className="qr-note">
        {local ? 'This link only works on this device. Use a public short link to scan from a phone.'
          : 'Opening this short link counts as a click.'}
      </p>
      <div className="qr-downloads" aria-busy={busy}>
        <button type="button" disabled={busy} onClick={() => download('png')}>
          <Download size={17} aria-hidden="true" />Download PNG
        </button>
        <button type="button" disabled={busy} onClick={() => download('svg')}>
          <Download size={17} aria-hidden="true" />Download SVG
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </dialog>,
    document.body,
  );
}

export default function QrCodeButton({ url, iconOnly = false }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="qr-trigger" title="QR code" aria-label="QR code" aria-haspopup="dialog"
        onClick={() => setOpen(true)}>
        <QrCode size={18} aria-hidden="true" />{!iconOnly && 'QR code'}
      </button>
      {open && <QrDialog url={url} onClose={() => setOpen(false)} />}
    </>
  );
}
