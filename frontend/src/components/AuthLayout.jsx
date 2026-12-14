import { ArrowLeft, ArrowUpRight, Link2, MousePointerClick } from 'lucide-react';
import { Link } from 'react-router-dom';
import plane from '../assets/paper-plane.svg';
import { ThemeToggle } from './ThemeControls';
import '../styles/account.css';

export default function AuthLayout({ title, subtitle, children, back = false }) {
  return (
    <main className="auth-page">
      <div className="auth-panel">
        <header>
          <Link className="public-brand" to="/"><img src="/favicon.svg" alt="" />Linkly</Link>
          <ThemeToggle />
        </header>
        <section className="auth-content">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          {back && <Link className="auth-back" to="/login"><ArrowLeft size={16} />Back to log in</Link>}
        </section>
      </div>
      <aside className="auth-art" aria-hidden="true">
        <div>
          <img src={plane} alt="" />
          <h2>Short links.<br />A clearer picture.</h2>
          <p>See which of your links get the most clicks.</p>
          <div className="auth-sample">
            <span><Link2 size={21} />linkly.example/summer <ArrowUpRight size={18} /></span>
            <div>
              <strong><MousePointerClick size={17} />1,284 clicks</strong>
              <svg viewBox="0 0 178 60" fill="none">
                <path d="M2 52 L25 35 L45 42 L78 20 L99 31 L122 15 L145 21 L173 5" stroke="#2563eb" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
                <circle cx="173" cy="5" r="5" fill="#2563eb" />
              </svg>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}
