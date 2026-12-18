#!/usr/bin/env node
/* scan_escapes.js — 扫描页面内联 JS 中所有单反斜杠 \( 或 \) （会被 JS 吞掉，需写成双反斜杠） */
const fs = require('fs');
const files = process.argv.slice(2);
let hits = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(src))) {
    const code = m[1];
    const base = m.index;
    const re = /(?<!\\)\\[()\]]/g;
    let h;
    while ((h = re.exec(code))) {
      const around = code.slice(Math.max(0, h.index - 55), h.index + 55).replace(/\n/g, '⏎');
      console.log('HIT ' + f + ' @' + (base + h.index) + ' :: …' + around + '…');
      hits++;
    }
  }
}
console.log('\n共 ' + hits + ' 处');
