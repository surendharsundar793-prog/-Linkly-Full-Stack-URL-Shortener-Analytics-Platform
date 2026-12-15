// The API validates again and claims the alias at creation time.
const reserved = new Set([
  'api', 'assets', 'error', 'login', 'logout', 'register', 'forgot-password', 'reset-password',
  'dashboard', 'createurl', 'history', 'analytics', 'profile',
]);

export function aliasProblem(alias) {
  if (!alias) return '';
  if (reserved.has(alias.toLowerCase())) return 'That alias is reserved. Choose another.';
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,9}$/.test(alias)) {
    return 'Use 3–10 letters, numbers, hyphens or underscores. Start with a letter or number.';
  }
  return '';
}
