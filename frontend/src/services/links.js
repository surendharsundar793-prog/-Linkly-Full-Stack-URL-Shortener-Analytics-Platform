import { BACKEND_ROOT_URL } from './api';

export const linkBase = new URL(BACKEND_ROOT_URL || '/', window.location.origin).href.replace(/\/$/, '');

export function shortLinkUrl(code) {
  return linkBase + '/' + encodeURIComponent(code);
}

export function validDestination(field) {
  const value = field.value.trim();
  return /^https?:\/\/[^/?#\\]/i.test(value) && !/\s/.test(value) && field.validity.valid;
}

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
