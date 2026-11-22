import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import esm from '../index.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../naturalSort.js');
const published = require('javascript-natural-sort');
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

function upstreamCases(naturalSort) {
  const html = read('../unit-tests.html');
  const body = html.slice(html.indexOf('$(function () {') + '$(function () {'.length, html.indexOf('function wrapTest'));
  const script = body.slice(0, body.lastIndexOf('});'));
  const results = [];
  const wrapTest = (input, expected, message) => {
    const sorted = [...input].sort(naturalSort);
    results.push({ message, input: JSON.stringify(input), sorted: JSON.stringify(sorted), pass: JSON.stringify(sorted) === JSON.stringify(expected) });
  };
  const qunitTest = (name, fn) => fn();
  naturalSort.insensitive = false;
  new Function('test', 'wrapTest', 'naturalSort', script)(qunitTest, wrapTest, naturalSort);
  naturalSort.insensitive = false;
  return results;
}

test('upstream unit-tests.html cases give the same results as published 0.7.1', () => {
  const ref = upstreamCases(published);
  assert.equal(ref.length, 53, "all 53 wrapTest calls in unit-tests.html extracted");
  for (const impl of [esm, cjs]) assert.deepEqual(upstreamCases(impl), ref);
  const failing = ref.filter((r) => !r.pass).map((r) => r.message);
  console.log(`  ${ref.length} upstream cases, ${ref.length - failing.length} pass in 0.7.1 and here; same-as-0.7.1 failures: ${failing.length ? failing.join(' | ') : 'none'}`);
});

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const parts = ['a', 'B', 'x', 'Z', '10', '2', '0', '007', '1.5', '-3', '+4', ' ', '  ', '_', '-', '.', 'v1.2.10', '2026-01-05', '10/11/2008', '0x1F', '0xff', 'Ä', 'é', 'ß', '文', '1e3', '2E-2', 'Infinity', 'NaN', '192.168.1.10', 'Jan 5 2020', 'Monday, May 3, 2010', 'Mon, 15 Jun 2009 20:45:30 GMT', '12:30', '\t', '\u0000', 'aaa', 'AAA'];
const scalars = [undefined, null, true, false, 0, -0, 1, -1, 2.5, 1e21, NaN, Infinity, -Infinity, 10, 9, '', [], {}, new Date(0)];
const sign = (n) => (n > 0 ? 1 : n < 0 ? -1 : n === 0 ? 0 : String(n));
const randomValue = () => (Math.random() < 0.15 ? pick(scalars) : Array.from({ length: 1 + Math.floor(Math.random() * 5) }, () => pick(parts)).join(''));

for (const insensitive of [false, true]) {
  test(`random differential vs published 0.7.1 (insensitive=${insensitive})`, () => {
    for (const impl of [esm, cjs, published]) impl.insensitive = insensitive;
    try {
      for (let i = 0; i < 150000; i++) {
        const a = randomValue(), b = randomValue();
        const want = sign(published(a, b));
        assert.equal(sign(esm(a, b)), want, `esm ${String(a)} vs ${String(b)}`);
        assert.equal(sign(cjs(a, b)), want, `cjs ${String(a)} vs ${String(b)}`);
      }
      for (let i = 0; i < 300; i++) {
        const arr = Array.from({ length: 40 }, randomValue);
        assert.deepEqual([...arr].sort(esm), [...arr].sort(published));
      }
    } finally {
      for (const impl of [esm, cjs, published]) impl.insensitive = false;
    }
  });
}

test('the ESM file is upstream naturalSort.js with only the export line changed', () => {
  const strip = (s) => s.replace(/\/\*jshint unused:false \*\/\n/, '').replace(/^export default function naturalSort \(a, b\) \{/m, 'module.exports = function naturalSort (a, b) {').trim().replace(/\};?$/, '}');
  assert.equal(strip(read('../index.mjs')), strip(read('../naturalSort.js')));
});

test('the insensitive flag lives on each entry point, like the original', () => {
  esm.insensitive = true;
  assert.equal(esm('a', 'A'), 0);
  assert.notEqual(cjs('a', 'A'), 0);
  esm.insensitive = false;
});
