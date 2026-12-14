// Keep appearance preferences when ending an account session.
export function clearSession() {
  for (const key of ['token', 'userName', 'userEmail', 'userAge', 'hiddenLinkIds']) {
    localStorage.removeItem(key);
  }
}

export function saveSession(data, { signingIn = false } = {}) {
  if (!data?.token || !data.email || !data.name) {
    throw new Error('Incomplete account response');
  }
  if (signingIn && localStorage.getItem('userEmail') !== data.email) {
    localStorage.removeItem('hiddenLinkIds');
  }
  localStorage.setItem('userEmail', data.email);
  localStorage.setItem('userName', data.name);
  if (data.age != null) localStorage.setItem('userAge', String(data.age));
  else localStorage.removeItem('userAge');
  localStorage.setItem('token', data.token);
}
