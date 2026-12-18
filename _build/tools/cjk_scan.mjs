#!/usr/bin/env node
/* cjk_scan.mjs — 扫描英文站页面残留的中文字符
 * 用法: node _build/tools/cjk_scan.mjs [目录...]（默认扫描 en/）
 * 输出: 每个含中文字符的文件及数量（按数量降序），总数
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const targets = process.argv.slice(2);
const dirs = targets.length ? targets.map(t => path.resolve(t)) : [path.join(ROOT, 'en')];

function walk(d, out) {
  if (!fs.existsSync(d)) return out;
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}
const files = dirs.flatMap(d => walk(d, []));
const rows = [];
let total = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const m = src.match(/[\u4e00-\u9fff]/g);
  const n = m ? m.length : 0;
  if (n > 0) { rows.push([path.relative(ROOT, f), n]); total += n; }
}
rows.sort((a, b) => b[1] - a[1]);
console.log('扫描文件:', files.length, '· 含中文字符的文件:', rows.length, '· 中文字符总数:', total);
for (const [f, n] of rows.slice(0, 30)) console.log('  ' + n + '  ' + f);
if (!rows.length) console.log('✓ 无残留中文字符');
process.exit(0);
