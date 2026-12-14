import { ChartNoAxesColumn, Link2, MousePointerClick } from 'lucide-react';

export default function LinkSummary({ urls, unavailable, label = 'All links', preciseAverage = false }) {
  const clicks = urls.reduce((sum, link) => sum + (link.clickcount ?? 0), 0);
  const average = urls.length ? clicks / urls.length : 0;
  const stats = [
    { label: 'Total links', value: urls.length, icon: Link2 },
    { label: 'Total clicks', value: clicks, icon: MousePointerClick },
    { label: 'Clicks per link', value: average, decimals: preciseAverage ? 1 : 0, icon: ChartNoAxesColumn },
  ];
  return (
    <dl className="link-summary" aria-label={label}>
      {stats.map(({ label, value, decimals = 0, icon: Icon }) => {
        const exact = unavailable ? '—' : value.toLocaleString('en-US', {
          minimumFractionDigits: decimals, maximumFractionDigits: 1,
        });
        const compact = exact.length > 6;
        return (
          <div key={label}>
            <dt><span><Icon aria-hidden="true" /></span>{label}</dt>
            <dd className="stat-value" title={exact} aria-label={compact ? exact : undefined}>
              {compact ? value.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 }) : exact}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
