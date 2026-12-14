import { ThemeToggle } from './ThemeControls';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, ChevronDown, Link2, LogOut, Search, Settings, X } from 'lucide-react';
import useSavedUrls from '../hooks/useSavedUrls';
import { destinationParts, newestFirst } from '../services/links';
import IconButton from './IconButton';

export function LinkSearch({ value, onChange }) {
  const input = useRef(null);
  const clear = () => {
    onChange('');
    input.current.focus();
  };

  useLayoutEffect(() => {
    function focusSearch(event) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open], .modal-overlay')) return;
      event.preventDefault();
      input.current.focus();
      input.current.select();
    }
    document.addEventListener('keydown', focusSearch);
    return () => document.removeEventListener('keydown', focusSearch);
  }, []);

  return (
    <div className="shell-search" role="search">
      <Search aria-hidden="true" />
      <input ref={input} type="search" placeholder="Search links…" aria-label="Search links"
        aria-keyshortcuts="Control+k Meta+k" value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Escape' && value) clear(); }} />
      {value
        ? <IconButton label="Clear search" icon={X} onClick={clear} />
        : <kbd aria-hidden="true">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>}
    </div>
  );
}

function HeaderMenu({ label, trigger, children }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const button = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!container.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="shell-menu" ref={container}>
      <button ref={button} type="button" aria-label={label} title={label} className="shell-menu-trigger"
        aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && (
        <section id={id} className="shell-popover" aria-label={label}
          onClick={(event) => { if (event.target.closest('a')) setOpen(false); }}>
          {children}
        </section>
      )}
    </div>
  );
}

function RecentLinks() {
  const { urls, loading, loadFailed } = useSavedUrls();

  if (loading) return <p role="status">Loading recent links…</p>;
  if (loadFailed) return <p role="alert">Couldn’t load activity. Reopen to try again.</p>;
  if (!urls.length) return <p>Your new links will appear here.</p>;

  const recent = [...urls].sort(newestFirst).slice(0, 3);
  return (
    <ul className="shell-recent">
      {recent.map(({ id, originalUrl, shortUrl, clickcount = 0 }) => {
        const { hostname, path } = destinationParts(originalUrl);
        return (
          <li key={id}>
            <Link2 aria-hidden="true" />
            <div>
              <strong>{hostname}{path}</strong>
              <small>/{shortUrl} · {clickcount} {clickcount === 1 ? 'click' : 'clicks'}</small>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function ActivityMenu() {
  return (
    <HeaderMenu label="Recent link activity" trigger={<Bell aria-hidden="true" />}>
      <h2>Recent link activity</h2>
      <RecentLinks />
      <Link className="shell-view-all" to="/history">View all links <ArrowRight aria-hidden="true" /></Link>
    </HeaderMenu>
  );
}

export function AccountMenu({ onLogout }) {
  const name = localStorage.getItem('userName')?.trim() || 'Account';
  const email = localStorage.getItem('userEmail');
  const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const avatar = <span className="shell-avatar" aria-hidden="true">{initials}</span>;

  return (
    <HeaderMenu label="Account options" trigger={
      <>
        {avatar}
        <span className="shell-name">{name}</span>
        <ChevronDown aria-hidden="true" />
      </>
    }>
      <div className="shell-identity">
        {avatar}
        <div>
          <strong title={name}>{name}</strong>
          {email && <small title={email}>{email}</small>}
        </div>
      </div>
      <ThemeToggle showLabel />
      <Link to="/profile"><Settings aria-hidden="true" />Profile settings</Link>
      <button type="button" className="shell-logout" onClick={onLogout}>
        <LogOut aria-hidden="true" />Log out
      </button>
    </HeaderMenu>
  );
}
