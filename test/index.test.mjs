import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import esm from '../index.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../naturalSort.js');
const old = require('javascript-natural-sort');
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const sign = (n) => (n > 0 ? 1 : n < 0 ? -1 : 0);

let seed = 12345;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (a) => a[Math.floor(rand() * a.length)];
const parts = ['a', 'B', 'x', 'Z', 'e', 'E', 'x', '0x', '10', '2', '0', '007', '1.5', '-3', '+4', '.', '-', ' ', '  ', '_', 'v1.2.10', '2026-01-05', '10/11/2008', '0x1F', '0xff', 'Ä', 'é', '文', '1e3', '2E-2', '1e-7', '1e-6', '0.5', 'Infinity', 'NaN', '192.168.1.10', '12:30', '\t', 'aaa', 'AAA', '9007199254740993', '9007199254740992'];
const scalars = [undefined, null, true, false, 0, -0, 1, -1, 2.5, 1e21, 1e-7, NaN, Infinity, -Infinity, 10, 9, '', [], {}];
const randomValue = () => (rand() < 0.15 ? pick(scalars) : Array.from({ length: 1 + Math.floor(rand() * 4) }, () => pick(parts)).join(''));

function assertTotalOrder (cmp, values) {
  const sorted = [...values].sort(cmp);
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const c = cmp(sorted[i], sorted[j]);
      assert.ok(c <= 0, `${JSON.stringify(String(sorted[i]))} sorted before ${JSON.stringify(String(sorted[j]))} but compares ${c}`);
      assert.equal(sign(cmp(sorted[j], sorted[i])), 0 - sign(c) || 0, `antisymmetry ${String(sorted[i])} / ${String(sorted[j])}`);
    }
  }
  return sorted;
}

for (const insensitive of [false, true]) {
  test(`a consistent order on random inputs (insensitive=${insensitive})`, () => {
    cjs.insensitive = insensitive;
    try {
      for (let round = 0; round < 10; round++) {
        const values = Array.from({ length: 300 }, randomValue).filter((v) => v !== undefined);
        const sorted = assertTotalOrder(cjs, values);
        const shuffled = [...values].sort(() => rand() - 0.5).sort(cjs);
        const key = (v) => (insensitive ? String(v).toLowerCase() : String(v));
        assert.deepEqual(shuffled.map(key), sorted.map(key), 'input order does not change the result');
      }
    } finally {
      cjs.insensitive = false;
    }
  });
}

test('only identical strings compare equal in the default mode', () => {
  for (let i = 0; i < 200000; i++) {
    const a = randomValue(), b = randomValue();
    if (cjs(a, b) === 0) assert.equal(String(a), String(b));
  }
});

test('the cycles found in mathjs #3855 are gone', () => {
  assertTotalOrder(cjs, ['0.5', '1e-7', '1e-6']);
  assertTotalOrder(cjs, ['.a', '0xa']);
  assert.deepEqual(['0.5', '1e-7', '1e-6'].sort(cjs), ['1e-7', '1e-6', '0.5']);
  assert.equal(sign(cjs('.a', '0xa')), -sign(cjs('0xa', '.a')));
});

test('natural order basics', () => {
  assert.deepEqual(['10', 9, 2, '1', '4'].sort(cjs), ['1', 2, '4', 9, '10']);
  assert.deepEqual(['img12.png', 'img10.png', 'img2.png', 'img1.png'].sort(cjs), ['img1.png', 'img2.png', 'img10.png', 'img12.png']);
  assert.deepEqual(['1.2.10', '1.2.9', '1.10.0'].sort(cjs), ['1.2.9', '1.2.10', '1.10.0']);
  assert.deepEqual(['10.0401', 10.022, 10.042, '10.021999'].sort(cjs), ['10.021999', 10.022, '10.0401', 10.042]);
  assert.deepEqual(['-1', '-2', '4', '-3', '0', '-5'].sort(cjs), ['-5', '-3', '-2', '-1', '0', '4']);
  assert.deepEqual(['0xA', '0x0F', '0x9'].sort(cjs), ['0x9', '0xA', '0x0F']);
  assert.deepEqual(['Answer: 10', 'Answer: 2'].sort(cjs), ['Answer: 2', 'Answer: 10']);
  assert.deepEqual(['b', 'a', 'B', 'A'].sort(cjs), ['A', 'B', 'a', 'b']);
});

test('the insensitive flag ignores case and lives on each entry point', () => {
  esm.insensitive = true;
  try {
    assert.equal(esm('a', 'A'), 0);
    assert.notEqual(cjs('a', 'A'), 0);
    assert.deepEqual(['b', 'A', 'a', 'B'].sort(esm), ['A', 'a', 'b', 'B']);
  } finally {
    esm.insensitive = false;
  }
});

test('the ESM file is built from naturalSort.js', () => {
  const src = read('../naturalSort.js')
    .replace("'use strict';\n\n", '')
    .replace('module.exports = function naturalSort', 'export default function naturalSort')
    .replace(/\};\n$/, '}\n');
  assert.equal(read('../index.mjs'), src);
  for (let i = 0; i < 50000; i++) {
    const a = randomValue(), b = randomValue();
    assert.equal(esm(a, b), cjs(a, b));
  }
});

function upstreamCases (naturalSort) {
  const html = read('../unit-tests.html');
  const body = html.slice(html.indexOf('$(function () {') + '$(function () {'.length, html.indexOf('function wrapTest'));
  const script = body.slice(0, body.lastIndexOf('});'));
  const results = [];
  const wrapTest = (input, expected, message) => {
    results.push({ message, pass: JSON.stringify([...input].sort(naturalSort)) === JSON.stringify(expected) });
  };
  naturalSort.insensitive = false;
  new Function('test', 'wrapTest', 'naturalSort', script)((name, fn) => fn(), wrapTest, naturalSort);
  naturalSort.insensitive = false;
  return results;
}

test('report: original unit-tests.html cases and agreement with 0.7.1', () => {
  const ours = upstreamCases(cjs);
  const theirs = upstreamCases(old);
  assert.equal(ours.length, 53);
  const lost = ours.filter((r, i) => !r.pass && theirs[i].pass).map((r) => r.message);
  const gained = ours.filter((r, i) => r.pass && !theirs[i].pass).map((r) => r.message);
  let consistent = 0, agree = 0;
  for (let i = 0; i < 200000; i++) {
    const a = randomValue(), b = randomValue();
    const o = sign(old(a, b));
    if (o !== -sign(old(b, a)) || o === 0) continue;
    consistent++;
    if (sign(cjs(a, b)) === o) agree++;
  }
  console.log(`  unit-tests.html: ${ours.filter((r) => r.pass).length}/53 here, ${theirs.filter((r) => r.pass).length}/53 in 0.7.1`);
  console.log(`  now failing: ${lost.join(' | ') || 'none'}`);
  console.log(`  now passing: ${gained.join(' | ') || 'none'}`);
  console.log(`  random pairs 0.7.1 orders consistently: ${(100 * agree / consistent).toFixed(1)}% get the same answer here`);
});
