import { useEffect, useId, useRef, useState } from 'react';
import {
  ChartNoAxesColumn, Ellipsis, Eye, EyeOff, Link2, Pencil, Share2, Trash2,
} from 'lucide-react';
import CopyableShortLink from './CopyableShortLink';
import LinkDialog from './LinkDialog';
import QrCodeButton from './QrCodeButton';
import SiteIcon from './SiteIcon';
import useLinkClipboard from '../hooks/useLinkClipboard';
import { destinationParts, shortLinkUrl } from '../services/links';
import '../styles/linkList.css';

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function LinkActions({ shortUrl, openDialog, expanded, toggleDetails, onToggleHidden, hidden }) {
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!menu.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  function choose(action) {
    setOpen(false);
    trigger.current.focus();
    action?.();
  }

  return (
    <div className="link-card-actions">
      <QrCodeButton url={shortLinkUrl(shortUrl)} iconOnly />
      <button type="button" title="Share link" aria-label="Share link" onClick={() => openDialog('share')}>
        <Share2 />
      </button>
      <div ref={menu} className="link-menu"
        onKeyDown={event => { if (event.key === 'Escape' && open) choose(); }}>
        <button ref={trigger} type="button" title="More options" aria-label="More options"
          aria-controls={open ? id : undefined} aria-expanded={open} onClick={() => {
            const { top, bottom } = trigger.current.getBoundingClientRect();
            setAbove(window.innerHeight - bottom < 202 && top > 280);
            setOpen(!open);
          }}>
          <Ellipsis />
        </button>
        {open && (
          <div className="link-options" data-above={above} id={id}>
            <button type="button" onClick={() => choose(toggleDetails)}>
              <Link2 />{expanded ? 'Hide URL' : 'Show URL'}
            </button>
            {onToggleHidden && (
              <button type="button" onClick={() => choose(onToggleHidden)}>
                {hidden ? <Eye /> : <EyeOff />}{hidden ? 'Unhide link' : 'Hide link'}
              </button>
            )}
            <button type="button" onClick={() => choose(() => openDialog('edit'))}>
              <Pencil />Edit URL
            </button>
            <button type="button" className="link-delete" onClick={() => choose(() => openDialog('delete'))}>
              <Trash2 />Delete link
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function LinkCard({ link, clipboard, openDialog, onToggleHidden, hidden, showCreator, selection }) {
  const [expanded, setExpanded] = useState(false);
  const { hostname, path } = destinationParts(link.originalUrl);
  const created = new Date(link.createdAt || '');
  const clicks = link.clickcount ?? 0;
  const creator = link.user?.name || link.userName || link.creator || localStorage.getItem('userName');

  return (
    <article className="link-item-card" aria-label={hostname + path + ' /' + link.shortUrl}>
      {selection ? (
        <label className="link-select">
          <input type="checkbox" aria-label={'Select /' + link.shortUrl}
            checked={selection.ids.includes(link.id)} onChange={() => selection.toggle(link.id)} />
        </label>
      ) : <SiteIcon hostname={hostname} />}
      <h3 className="link-card-heading" title={hostname + path}>
        <span className="link-card-title">{hostname}</span><span className="link-path">{path}</span>
      </h3>
      <CopyableShortLink shortUrl={link.shortUrl} clipboard={clipboard} />
      <div className="link-card-meta">
        <span><ChartNoAxesColumn size={16} aria-hidden="true" />{clicks.toLocaleString('en-US')} {clicks === 1 ? 'click' : 'clicks'}</span>
        {!Number.isNaN(created.getTime()) && <time dateTime={link.createdAt}>{dateFormat.format(created)}</time>}
      </div>
      <LinkActions shortUrl={link.shortUrl} openDialog={openDialog} expanded={expanded} toggleDetails={() => setExpanded(!expanded)}
        onToggleHidden={onToggleHidden && (() => onToggleHidden(link.id))} hidden={hidden} />
      {showCreator && creator && <div className="link-creator">Created by {creator}</div>}
      {expanded && (
        <div className="link-destination">
          <strong>Destination URL</strong>
          {link.originalUrl}
        </div>
      )}
    </article>
  );
}

export default function LinkList({ items, setUrls, onDelete, onToggleHidden, hidden, showCreator, selection }) {
  const clipboard = useLinkClipboard();
  const [dialog, setDialog] = useState(null);

  return (
    <div className="links-card-list">
      {items.map(link => (
        <LinkCard key={link.id} link={link} clipboard={clipboard}
          openDialog={action => setDialog({ action, link })}
          onToggleHidden={onToggleHidden} hidden={hidden} showCreator={showCreator} selection={selection} />
      ))}
      {dialog && (
        <LinkDialog {...dialog} onClose={() => setDialog(null)}
          onUpdate={updated => setUrls(current => current.map(item => item.id === updated.id ? updated : item))}
          onDelete={id => {
            setUrls(current => current.filter(item => item.id !== id));
            onDelete?.(id);
          }} />
      )}
    </div>
  );
}
