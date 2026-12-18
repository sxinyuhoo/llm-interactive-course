#!/usr/bin/env node
/* check_links.mjs — 全站完整性检查
 * 1) course.js 课程地图中的每个文件都存在，且文件的 data-topic/data-quiz 与地图一致
 * 2) 所有页面中的跨页 .html 链接都能解析到实际文件
 * 3) 报告未被地图引用的多余 html（除 _smoke 等白名单）
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const courseJs = fs.readFileSync(path.join(ROOT, 'assets/course.js'), 'utf8');

/* 解析地图 */
const map = []; // {id, file}
{
  const re = /\{\s*id:\s*'([^']+)',\s*f:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(courseJs))) map.push({ id: m[1], file: m[2] });
  const re2 = /quiz:\s*'([^']+)'/g;
  let m2, n = 0;
  while ((m2 = re2.exec(courseJs))) { n++; map.push({ id: 'quiz-m' + n, file: m2[1] }); }
}
console.log('课程地图条目:', map.length, '（应 = 40 + 7 = 47）');

let bad = 0;
/* 1) 地图 → 文件存在性 + data 属性一致（中英双站镜像） */
for (const it of map) {
  for (const [dir, tag] of [['', '中文'], ['en/', '英文']]) {
    const f = dir + it.file;
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) { console.log('✗ ' + tag + '站文件缺失:', f); bad++; continue; }
    const src = fs.readFileSync(p, 'utf8');
    const attr = it.id.startsWith('quiz-') ? 'data-quiz' : 'data-topic';
    const m = src.match(new RegExp(attr + '="([^"]+)"'));
    if (!m || m[1] !== it.id) { console.log('✗ ' + f + ' 的 ' + attr + ' = ' + (m ? m[1] : '缺失') + '，期望 ' + it.id); bad++; }
  }
}

/* 2) 所有页面 → 跨页链接解析 */
function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}
const pages = walk(ROOT, []).filter(p => !p.includes('/_build/'));
const used = new Set(pages.map(p => path.relative(ROOT, p)));
for (const p of pages) {
  const rel = path.relative(ROOT, p);
  const src = fs.readFileSync(p, 'utf8');
  const re = /(?:href|src)="((?!https?:|#|mailto:|data:)[^"]+)"/g;
  let m;
  while ((m = re.exec(src))) {
    const u = m[1].split('#')[0].split('?')[0];
    if (!u || u.startsWith('//') || u.includes('+') || u.includes("'") || u.includes('${')) continue;
    const target = path.resolve(path.dirname(p), u);
    if (!fs.existsSync(target)) { console.log('✗ [' + rel + '] 链接失效: ' + u); bad++; }
  }
}

/* 3) 地图未引用的 html（提示） */
const mapped = new Set(map.map(x => x.file));
map.forEach(x => mapped.add('en/' + x.file));
for (const rel of used) {
  if (rel.startsWith('_build/')) continue;
  if (rel === 'index.html' || rel === 'glossary/index.html' || rel === 'en/index.html' || rel === 'en/glossary/index.html') continue;
  if (!mapped.has(rel)) console.log('⚠ 未被课程地图引用的页面:', rel);
}

console.log('\n检查完成：' + (bad ? bad + ' 个问题' : '全部通过 ✓'));
process.exit(bad ? 1 : 0);
