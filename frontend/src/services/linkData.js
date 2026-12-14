export function destinationParts(url) {
  try {
    const { hostname, port, pathname } = new URL(url);
    // Keep query parameters and fragments out of the compact preview.
    const path = (port ? ':' + port : '') + (pathname === '/' ? '' : pathname);
    return { hostname, path };
  } catch {
    return { hostname: 'Destination', path: '' };
  }
}

export function matchesLink(link, query) {
  const term = query.trim().toLowerCase();
  return link.originalUrl?.toLowerCase().includes(term) || link.shortUrl?.toLowerCase().includes(term);
}

export function newestFirst(a, b) {
  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
}
