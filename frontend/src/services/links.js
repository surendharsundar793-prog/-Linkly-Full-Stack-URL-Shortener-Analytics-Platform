import { BACKEND_ROOT_URL } from './api';

export const linkBase = new URL(BACKEND_ROOT_URL || '/', window.location.origin).href.replace(/\/$/, '');

export function shortLinkUrl(code) {
  return linkBase + '/' + encodeURIComponent(code);
}

export function validDestination(field) {
  const value = field.value.trim();
  return /^https?:\/\/[^/?#\\]/i.test(value) && !/\s/.test(value) && field.validity.valid;
}

export { destinationParts, matchesLink, newestFirst } from './linkData.js';
