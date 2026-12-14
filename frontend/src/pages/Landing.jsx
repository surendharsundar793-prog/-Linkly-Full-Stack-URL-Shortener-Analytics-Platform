import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChartNoAxesColumn, Link2, MousePointerClick, SlidersHorizontal } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeControls';
import '../styles/landing.css';

const Landing = () => {
  const [inputUrl, setInputUrl] = useState('');
  const navigate = useNavigate();

  const handleShorten = (e) => {
    e.preventDefault();
    navigate('/login', { state: { pendingUrl: inputUrl } });
  };

  return (
    <div className="landing-container">
      {/* Header */}
      <header className="landing-header">
        <Link className="public-brand" to="/"><img src="/favicon.svg" alt="" />Linkly</Link>
        <div className="landing-nav-actions">
          <ThemeToggle />
          <Link to="/login" className="btn-signin">
            Log in
          </Link>
          <Link to="/register" className="btn-signup">
            Sign up
          </Link>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="landing-main">
        <div className="landing-badge"><Link2 size={16} /> Link management</div>
        <h1 className="landing-title">
          Build stronger connections with every <span>short link</span>
        </h1>
        <p className="landing-subtitle">
          Shorten long URLs, organize your links and see which ones get the most clicks.
        </p>

        {/* Shortener Input Box */}
        <div className="landing-shortener-box">
          <form onSubmit={handleShorten} className="landing-form">
            <input
              type="url"
              className="landing-input"
              aria-label="Destination URL" placeholder="Paste a long URL" pattern="[Hh][Tt][Tt][Pp][Ss]?://.+" title="Start with https:// or http://"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              required
            />
            <button type="submit" className="landing-btn-shorten">
              Shorten Link
            </button>
          </form>
        </div>
        <p className="landing-notice">
          Log in or create an account to finish shortening your link.
        </p>
      </main>

      {/* Features Cards */}
      <section className="landing-features">
        <div className="feature-card">
          <div className="feature-icon"><MousePointerClick /></div>
          <h3>Share in seconds</h3>
          <p>Copy a short link and send it wherever you need it.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><SlidersHorizontal /></div>
          <h3>Organize your links</h3>
          <p>Search by destination, filter by domain or copy several links at once.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><ChartNoAxesColumn /></div>
          <h3>Compare clicks</h3>
          <p>See your top links and each domain’s share of all clicks.</p>
        </div>
      </section>
    </div>
  );
};

export default Landing;
