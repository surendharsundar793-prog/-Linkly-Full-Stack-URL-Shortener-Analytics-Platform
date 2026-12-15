import assert from 'node:assert/strict';
import test from 'node:test';
import { aliasProblem } from '../src/services/alias.js';

test('blank aliases keep automatic generation and supported aliases pass', () => {
  for (const value of ['', '123', 'myresume', 'Dev-Ops_26']) assert.equal(aliasProblem(value), '');
});

test('alias syntax and length match the redirect route and storage', () => {
  for (const value of ['ab', 'elevenchars', '/path', '_foo', 'cv 26', 'cv?x', 'ab.cd', 'abc#123']) {
    assert.ok(aliasProblem(value), value);
  }
});

test('application paths are reserved regardless of case', () => {
  for (const value of ['API', 'assets', 'LogIn', 'Dashboard', 'ANALYTICS', 'profile', 'error']) {
    assert.match(aliasProblem(value), /reserved/);
  }
});
