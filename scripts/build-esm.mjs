import fs from 'node:fs';

const src = fs.readFileSync(new URL('../naturalSort.js', import.meta.url), 'utf8');
const out = src
  .replace("'use strict';\n\n", '')
  .replace('module.exports = function naturalSort', 'export default function naturalSort')
  .replace(/\};\n$/, '}\n');
fs.writeFileSync(new URL('../index.mjs', import.meta.url), out);
