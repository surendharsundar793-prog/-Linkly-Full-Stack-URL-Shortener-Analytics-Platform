import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { clearSession, saveSession } from '../src/services/session.js';

const profile = { name: 'Demo', email: 'user@example.org', token: 'test', age: 24 };
const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
let values;

beforeEach(() => {
  values = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    setItem: (key, value) => values.set(key, value),
    getItem: key => values.get(key) ?? null,
    removeItem: key => values.delete(key),
  } });
});

afterEach(() => {
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
  else delete globalThis.localStorage;
});

test('logout removes account data and preserves appearance preferences', () => {
  saveSession(profile);
  values.set('linklyTheme', 'dark');
  values.set('hiddenLinkIds', '[1]');
  clearSession();
  assert.deepEqual([...values], [['linklyTheme', 'dark']]);
});

test('incomplete server response does not replace a valid session', () => {
  saveSession(profile);
  assert.throws(() => saveSession({ name: 'New', email: 'new@example.org' }));
  assert.equal(values.get('userName'), 'Demo');
  assert.equal(values.get('token'), 'test');
});

test('an email edit keeps hidden links while a different login clears them', () => {
  saveSession(profile);
  values.set('hiddenLinkIds', '[1]');
  saveSession({ ...profile, email: 'updated@example.org', token: 'updated' });
  assert.equal(values.get('hiddenLinkIds'), '[1]');
  assert.equal(values.get('token'), 'updated');
  saveSession(profile, { signingIn: true });
  assert.equal(values.has('hiddenLinkIds'), false);
});
