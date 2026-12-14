import { Monitor, Moon, Sun } from 'lucide-react';
import useTheme from '../hooks/useTheme';

export function ThemeToggle({ showLabel = false }) {
  const { effective, setTheme } = useTheme();
  const next = effective === 'dark' ? 'light' : 'dark';
  const Icon = next === 'dark' ? Moon : Sun;
  const label = 'Switch to ' + next + ' mode';
  return (
    <button type="button" className="theme-toggle" title={label} aria-label={label} onClick={() => setTheme(next)}>
      <Icon size={19} aria-hidden="true" />{showLabel && label}
    </button>
  );
}

export function ThemeOptions() {
  const { selected, setTheme } = useTheme();
  return (
    <div className="theme-options" role="group" aria-label="Color theme">
      {[['system', Monitor], ['light', Sun], ['dark', Moon]].map(([mode, Icon]) => (
        <button type="button" key={mode} aria-pressed={mode === selected} onClick={() => setTheme(mode)}>
          <Icon size={18} aria-hidden="true" />{mode}
        </button>
      ))}
    </div>
  );
}
