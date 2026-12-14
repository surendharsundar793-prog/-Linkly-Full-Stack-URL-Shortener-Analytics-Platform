import { destinationParts, matchesLink, newestFirst } from './linkData.js';

export function engagement(links, query) {
  const rows = links.filter(link => matchesLink(link, query))
    .sort((a, b) => (b.clickcount ?? 0) - (a.clickcount ?? 0) || newestFirst(a, b));
  const domains = new Map();
  let total = 0;
  for (const link of rows) {
    const { hostname } = destinationParts(link.originalUrl);
    const clicks = link.clickcount ?? 0;
    total += clicks;
    domains.set(hostname, (domains.get(hostname) || 0) + clicks);
  }

  const ranked = [...domains].filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const groups = ranked.slice(0, 4).map(([name, count]) => ({ name, count, hosts: [name] }));
  if (ranked.length > 4) {
    const rest = ranked.slice(4);
    groups.push({
      name: 'Other domains',
      count: rest.reduce((sum, [, count]) => sum + count, 0),
      hosts: rest.map(([host]) => host),
    });
  }
  return { rows, total, groups };
}

export function shareLabel(count, total) {
  if (!total || !count) return '0%';
  const share = count / total * 100;
  if (share < 0.1) return '<0.1%';
  if (share > 99.9 && count !== total) return '>99.9%';
  return share.toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
}
