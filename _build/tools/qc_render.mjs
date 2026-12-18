#!/usr/bin/env node
/* qc_render.mjs — 用 Edge 无头浏览器做动态渲染检查
 * 用法: node _build/tools/qc_render.mjs [all | 文件路径...]
 * 输出: 每页 data-lt-ready / data-lt-widgets / data-lt-errors
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const EDGE = '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const args = process.argv.slice(2);
let files = [];
if (!args.length || args[0] === 'all') {
  const walk = d => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => path.join(ROOT, d, f)) : [];
  files = [...walk('topics'), ...walk('quizzes'), ...walk('glossary'), ...walk('en/topics'), ...walk('en/quizzes'), ...walk('en/glossary')];
  files.push(path.join(ROOT, 'index.html'));
  if (fs.existsSync(path.join(ROOT, 'en/index.html'))) files.push(path.join(ROOT, 'en/index.html'));
} else if (args[0] === 'zh') {
  const walk = d => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => path.join(ROOT, d, f)) : [];
  files = [...walk('topics'), ...walk('quizzes'), ...walk('glossary'), path.join(ROOT, 'index.html')];
} else if (args[0] === 'en') {
  const walk = d => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => path.join(ROOT, d, f)) : [];
  files = [...walk('en/topics'), ...walk('en/quizzes'), ...walk('en/glossary'), path.join(ROOT, 'en/index.html')];
} else files = args.map(a => path.resolve(a));

let bad = 0, totalReady = 0, totalWid = 0;
console.log('渲染检查中（每页约 3-8 秒）…\n');
for (const f of files) {
  const rel = path.relative(ROOT, f);
  if (!fs.existsSync(f)) { console.log('✗ ' + rel + '  [文件不存在]'); bad++; continue; }
  const r = spawnSync(EDGE, ['--headless=new', '--disable-gpu', '--virtual-time-budget=7000', '--dump-dom', 'file://' + f],
    { encoding: 'utf8', maxBuffer: 1024 * 1024 * 64, timeout: 60000 });
  const dom = (r.stdout || '');
  const ready = (dom.match(/data-lt-ready="(\d+)"/) || [])[1] ?? '?';
  const wid = (dom.match(/data-lt-widgets="(\d+)"/) || [])[1] ?? '?';
  let errs = (dom.match(/data-lt-errors="([^"]*)"/) || [])[1] ?? '?';
  errs = errs.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  let badThis = false, msgs = '';
  try {
    const list = JSON.parse(errs);
    if (list.length) { badThis = true; msgs = list.slice(0, 3).join(' ;; '); }
  } catch (e) { if (errs !== '?') { badThis = true; msgs = '无法解析错误字段: ' + errs.slice(0, 120); } }
  if (ready === '?' ) { badThis = true; msgs += ' [页面未初始化外壳，可能 JS 未执行]'; }
  if (ready !== '?' && wid !== '?' && ready !== wid) { badThis = true; msgs += ' [组件就绪数 ' + ready + ' ≠ 注册数 ' + wid + ']'; }
  totalReady += parseInt(ready) || 0; totalWid += parseInt(wid) || 0;
  if (badThis) bad++;
  console.log((badThis ? '✗' : '✓') + ' ' + rel + '  ready=' + ready + '/' + wid + (msgs ? '\n    └─ ' + msgs : ''));
}
console.log('\n页面: ' + files.length + ' · 组件: ' + totalReady + '/' + totalWid + ' 就绪 · 有问题页面: ' + bad);
process.exit(bad ? 1 : 0);
