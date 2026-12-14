import test from 'node:test';
import assert from 'node:assert/strict';
import { engagement, shareLabel } from '../src/services/engagement.js';

function link(id, domain, clickcount) {
  return {
    id, originalUrl: 'https://' + domain + '.example/page', shortUrl: 'test' + id,
    createdAt: new Date(2026, 0, id).toISOString(), clickcount,
  };
}

test('ranks ties by date without reordering the saved links', () => {
  const input = [link(1, 'a', 0), link(2, 'b', 2), link(3, 'c', 2)];
  const { rows, total } = engagement(input, '');
  assert.deepEqual(rows.map(row => row.id), [3, 2, 1]);
  assert.deepEqual(input.map(row => row.id), [1, 2, 3]);
  assert.equal(total, 4);
});

test('groups by host and preserves clicks outside the top four', () => {
  const input = ['a', 'b', 'c', 'd', 'e', 'f', 'a'].map((domain, i) => link(i, domain, 7 - i));
  const { groups, total } = engagement(input, '');
  assert.equal(groups.length, 5);
  assert.equal(groups[0].count, 8);
  assert.deepEqual(groups[4], { name: 'Other domains', count: 5, hosts: ['e.example', 'f.example'] });
  assert.equal(groups.reduce((sum, group) => sum + group.count, 0), total);
});

test('search matches destination or code and filters the denominator', () => {
  const input = [link(1, 'a', 5), link(2, 'b', 2), link(3, 'a', 7)];
  assert.equal(engagement(input, 'A.EXAMPLE').total, 12);
  assert.equal(engagement(input, 'test2').total, 2);
  assert.deepEqual(engagement(input, 'missing'), { rows: [], total: 0, groups: [] });
});

test('unclicked links remain in the list without empty slices', () => {
  const { rows, groups, total } = engagement([link(1, 'a', 0), link(2, 'b', null)], '');
  assert.equal(rows.length, 2);
  assert.equal(total, 0);
  assert.deepEqual(groups, []);
});

test('share labels distinguish small shares from zero and large shares from 100%', () => {
  assert.equal(shareLabel(0, 0), '0%');
  assert.equal(shareLabel(1, 10000), '<0.1%');
  assert.equal(shareLabel(9999, 10000), '>99.9%');
  assert.equal(shareLabel(1, 3), '33.3%');
  assert.equal(shareLabel(3, 3), '100%');
});
