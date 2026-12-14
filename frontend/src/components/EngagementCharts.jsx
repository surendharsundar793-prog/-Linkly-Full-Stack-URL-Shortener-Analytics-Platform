import { useState } from 'react';
import { destinationParts } from '../services/links';
import { shareLabel } from '../services/engagement';
import SiteIcon from './SiteIcon';

const colors = ['#2863eb', '#8456e9', '#0ba88b', '#f3a234', '#95a4bd'];

function TopLinks({ rows, total, filter, select }) {
  const [percent, setPercent] = useState(false);
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <h2>Top links</h2>
        <div role="group" aria-label="Chart units">
          <button aria-pressed={!percent} onClick={() => setPercent(false)}>Clicks</button>
          <button aria-pressed={percent} onClick={() => setPercent(true)}>Share</button>
        </div>
      </div>
      <div className="chart-bars">
        {rows.slice(0, 5).map(link => {
          const { hostname, path } = destinationParts(link.originalUrl);
          const clicks = link.clickcount ?? 0;
          const width = 100 * clicks / (percent ? total : rows[0].clickcount);
          return (
            <button key={link.id} aria-controls="ranking" aria-pressed={filter?.id === link.id}
              title={hostname + path + ' · /' + link.shortUrl}
              onClick={() => select({ id: link.id, name: '/' + link.shortUrl })}>
              <SiteIcon hostname={hostname} />
              <span className="bar-label">{hostname}{path}</span>
              <span className="bar-track"><span style={{ width: width + '%' }} /></span>
              <strong>{percent ? shareLabel(clicks, total) : clicks.toLocaleString('en-US')}</strong>
            </button>
          );
        })}
      </div>
      {filter?.id != null && <a className="jump-to-ranking" href="#ranking">View selected link ↓</a>}
    </section>
  );
}

function DomainChart({ groups, total, filter, select }) {
  const [hover, setHover] = useState('');
  const active = groups.find(group => group.name === (hover || filter?.domain));
  const choose = name => select({ domain: name, name });
  return (
    <section className="chart-card">
      <div className="chart-heading"><h2>Clicks by domain</h2></div>
      <div className="domain-chart">
        <div className="domain-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true" onPointerLeave={() => setHover('')}>
            {groups.map(({ name, count }, index) => {
              const before = groups.slice(0, index).reduce((sum, group) => sum + group.count, 0);
              return (
                <circle key={name} cx="60" cy="60" r="49" fill="none"
                  stroke={colors[index]} strokeWidth={active?.name === name ? 19 : 15}
                  opacity={active && active.name !== name ? .45 : 1} pathLength="100"
                  strokeDasharray={100 * count / total + ' 100'} strokeDashoffset={-100 * before / total}
                  transform="rotate(-90 60 60)" onPointerEnter={() => setHover(name)}
                  onClick={() => choose(name)} />
              );
            })}
          </svg>
          <div>
            <strong>{(active?.count ?? total).toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })}</strong>
            <span>{active ? 'Clicks' : 'Total clicks'}</span>
          </div>
        </div>
        <div className="domain-legend" onPointerLeave={() => setHover('')}>
          {groups.map(({ name, count }, index) => (
            <button key={name} aria-controls="ranking" aria-pressed={filter?.domain === name}
              title={name + ' · ' + count.toLocaleString('en-US') + ' clicks'}
              onPointerEnter={() => setHover(name)} onFocus={() => setHover(name)} onBlur={() => setHover('')}
              onClick={() => choose(name)}>
              <span style={{ backgroundColor: colors[index] }} />
              <span>{name}</span>
              <strong>{shareLabel(count, total)}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function EngagementCharts({ rows, groups, total, filter, select }) {
  return (
    <div className="engagement-charts">
      <TopLinks rows={rows} total={total} filter={filter} select={select} />
      <DomainChart groups={groups} total={total} filter={filter} select={select} />
    </div>
  );
}
