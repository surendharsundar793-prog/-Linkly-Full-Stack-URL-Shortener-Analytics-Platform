import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChartNoAxesColumn, LayoutDashboard, Link2, LogOut, Menu, PanelLeftClose,
  PanelLeftOpen, Plus, Settings, X,
} from 'lucide-react';
import { AccountMenu, ActivityMenu, LinkSearch } from './HeaderControls';
import { clearSession } from '../services/session';
import IconButton from './IconButton';
import '@fontsource-variable/inter';
import '../styles/layout.css';
import '../styles/dashboard.css';

const workspace = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/history', label: 'Links', icon: Link2 },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesColumn },
];
const settings = { to: '/profile', label: 'Settings', icon: Settings };

function Brand({ onClick }) {
  return (
    <Link to="/dashboard" className="shell-brand" aria-label="Linkly home" onClick={onClick}>
      <img src="/favicon.svg" width="38" height="38" alt="" />
      <span>Linkly</span>
    </Link>
  );
}

function Sidebar({ collapsed, onClose, onCreate, onLogout }) {
  const navItem = ({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} onClick={onClose} className="shell-link"
      title={collapsed ? label : undefined} aria-label={label}>
      <Icon aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <div className="shell-sidebar" data-collapsed={collapsed}>
      <div className="shell-brand-row">
        <Brand onClick={onClose} />
        {onClose && <IconButton label="Close navigation" icon={X} onClick={onClose} />}
      </div>
      <button type="button" className="shell-create" aria-label="Create new short link"
        title={onClose ? undefined : 'Create new short link'} onClick={onCreate}>
        <Plus aria-hidden="true" />
        <span>Create link</span>
      </button>
      <nav aria-label="Workspace">
        <div className="shell-section-label" aria-hidden="true">Workspace</div>
        {workspace.map(navItem)}
      </nav>
      <div className="shell-sidebar-footer">
        {navItem(settings)}
        <button type="button" className="shell-link shell-logout" aria-label="Log out"
          title={collapsed ? 'Log out' : undefined} onClick={onLogout}>
          <LogOut aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}

export default function Layout({ children, searchQuery = '', onSearchChange, onCreateNew }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const path = pathname.toLowerCase().replace(/\/$/, '');
  const current = [...workspace, settings].find(({ to }) => to === path);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebarCollapsed') === 'true');
  const drawer = useRef(null);
  const closeDrawer = () => drawer.current.close();

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 768px)');
    mobile.addEventListener('change', closeDrawer);
    return () => mobile.removeEventListener('change', closeDrawer);
  }, []);

  const toggleSidebar = () => {
    localStorage.setItem('sidebarCollapsed', String(!collapsed));
    setCollapsed(!collapsed);
  };

  const onCreate = () => {
    closeDrawer();
    if (onCreateNew) onCreateNew();
    else navigate('/createurl');
  };

  const onLogout = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-container" data-collapsed={collapsed}>
      <a href="#main-content" className="shell-skip">Skip to content</a>
      <aside className="shell-rail">
        <Sidebar collapsed={collapsed} onCreate={onCreate} onLogout={onLogout} />
      </aside>
      <dialog ref={drawer} aria-label="Navigation" className="shell-drawer"
        onClick={(event) => { if (event.target === event.currentTarget) closeDrawer(); }}>
        <Sidebar onClose={closeDrawer} onCreate={onCreate} onLogout={onLogout} />
      </dialog>

      <div className="shell-page">
        <header className="shell-header">
          <div className="shell-heading">
            <IconButton label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              icon={collapsed ? PanelLeftOpen : PanelLeftClose} onClick={toggleSidebar}
              aria-expanded={!collapsed} />
            <span>{current?.label ?? 'Create link'}</span>
          </div>
          <div className="shell-mobile-brand">
            <IconButton label="Toggle Navigation Menu" icon={Menu} aria-haspopup="dialog"
              onClick={() => drawer.current.showModal()} />
            <Brand />
          </div>
          {onSearchChange && <LinkSearch value={searchQuery} onChange={onSearchChange} />}
          <ActivityMenu />
          <AccountMenu onLogout={onLogout} />
        </header>

        <main className="dashboard-main" id="main-content" tabIndex={-1}>
          <div className="dashboard-content-inner">{children}</div>
        </main>
      </div>
    </div>
  );
}
