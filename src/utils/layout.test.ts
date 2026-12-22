import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeBalancedRowSizes,
  computeMaxColumns,
  formatNameList,
  formatPrefixBadge,
  formatProseNameList,
  splitBalancedRows,
} from './layout';

describe('computeBalancedRowSizes & splitBalancedRows', () => {
  it('returns empty array for zero or negative counts', () => {
    assert.deepEqual(computeBalancedRowSizes(0, 4), []);
    assert.deepEqual(computeBalancedRowSizes(-3, 4), []);
  });

  it('produces exact balanced distributions for common card counts', () => {
    assert.deepEqual(computeBalancedRowSizes(5, 4), [3, 2]);
    assert.deepEqual(computeBalancedRowSizes(6, 4), [3, 3]);
    assert.deepEqual(computeBalancedRowSizes(6, 5), [3, 3]);
    assert.deepEqual(computeBalancedRowSizes(7, 4), [4, 3]);
    assert.deepEqual(computeBalancedRowSizes(7, 3), [3, 2, 2]);
    assert.deepEqual(computeBalancedRowSizes(8, 4), [4, 4]);
    assert.deepEqual(computeBalancedRowSizes(9, 4), [3, 3, 3]);
    assert.deepEqual(computeBalancedRowSizes(10, 4), [4, 3, 3]);
    assert.deepEqual(computeBalancedRowSizes(11, 4), [4, 4, 3]);
    assert.deepEqual(computeBalancedRowSizes(12, 4), [4, 4, 4]);
  });

  it('maintains invariants across counts 1..30 and maxCols 1..6', () => {
    for (let count = 1; count <= 30; count++) {
      for (let maxCols = 1; maxCols <= 6; maxCols++) {
        const sizes = computeBalancedRowSizes(count, maxCols);
        const total = sizes.reduce((acc, n) => acc + n, 0);
        const minRow = Math.min(...sizes);
        const maxRow = Math.max(...sizes);

        assert.equal(total, count, `count=${count}, maxCols=${maxCols} sum mismatch`);
        assert.ok(maxRow <= maxCols, `count=${count}, maxCols=${maxCols} exceeded maxCols`);
        assert.ok(maxRow - minRow <= 1, `count=${count}, maxCols=${maxCols} unbalanced: ${sizes}`);
        if (maxCols >= 3 && count >= 2) {
          assert.ok(minRow >= 2, `count=${count}, maxCols=${maxCols} created orphan row of 1: ${sizes}`);
        }
      }
    }
  });

  it('splits items in original order without losing or duplicating elements', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    const rows = splitBalancedRows(items, 4);
    assert.deepEqual(rows, [
      ['a', 'b', 'c', 'd'],
      ['e', 'f', 'g'],
    ]);
    assert.deepEqual(rows.flat(), items);
  });
});

describe('computeMaxColumns', () => {
  it('calculates fitting columns with gap and hard cap', () => {
    assert.equal(computeMaxColumns(0, 280, 20, 4), 1);
    assert.equal(computeMaxColumns(260, 280, 20, 4), 1);
    assert.equal(computeMaxColumns(580, 280, 20, 4), 2);
    assert.equal(computeMaxColumns(880, 280, 20, 4), 3);
    assert.equal(computeMaxColumns(1180, 280, 20, 4), 4);
    assert.equal(computeMaxColumns(2000, 280, 20, 4), 4);
    assert.equal(computeMaxColumns(2000, 280, 20, 5), 5);
  });
});

describe('bot name and prefix formatters', () => {
  it('formats short and multi-bot lists cleanly', () => {
    assert.equal(formatNameList([]), '');
    assert.equal(formatNameList(['Luca']), 'Luca');
    assert.equal(formatNameList(['Luca', '§YNTRA']), 'Luca & §YNTRA');
    assert.equal(formatNameList(['Luca', '§YNTRA', 'Nova']), 'Luca, §YNTRA, and Nova');
  });

  it('formats prose bot lists with original casing intact', () => {
    assert.equal(formatProseNameList([]), '');
    assert.equal(formatProseNameList(['Luca']), 'Luca');
    assert.equal(formatProseNameList(['Luca', '§YNTRA']), 'both Luca and §YNTRA');
    assert.equal(formatProseNameList(['Luca', '§YNTRA', 'myBot']), 'Luca, §YNTRA, and myBot');
  });

  it('formats prefix badges for prefixed and slash-only bots', () => {
    assert.equal(formatPrefixBadge('la'), 'la · /');
    assert.equal(formatPrefixBadge('  fs  '), 'fs · /');
    assert.equal(formatPrefixBadge(''), '/');
    assert.equal(formatPrefixBadge('   '), '/');
  });
});
