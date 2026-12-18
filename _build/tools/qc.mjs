#!/usr/bin/env node
/* qc.mjs — 课程页面静态质检
 * 用法: node _build/tools/qc.mjs [topic|quiz|all|文件路径...]
 * 检查: 内联脚本语法(node --check) / 结构要素 / 组件挂载匹配 / 本地资源存在性
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const args = process.argv.slice(2);
let files = [];
function expand(dir, pat) {
  const d = path.join(ROOT, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter(f => f.endsWith('.html') && pat.test(f)).map(f => path.join(d, f));
}
if (!args.length || args[0] === 'all') {
  files = [...expand('topics', /\.html$/), ...expand('quizzes', /\.html$/), ...expand('glossary', /\.html$/), path.join(ROOT, 'index.html'),
           ...expand('en/topics', /\.html$/), ...expand('en/quizzes', /\.html$/), ...expand('en/glossary', /\.html$/), path.join(ROOT, 'en/index.html')];
} else if (args[0] === 'topic') files = expand('topics', /\.html$/);
else if (args[0] === 'quiz') files = expand('quizzes', /\.html$/);
else if (args[0] === 'en') files = [...expand('en/topics', /\.html$/), ...expand('en/quizzes', /\.html$/), ...expand('en/glossary', /\.html$/), path.join(ROOT, 'en/index.html')];
else files = args.map(a => path.resolve(a));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ltqc-'));
let fail = 0;
const rows = [];

for (const file of files) {
  if (!fs.existsSync(file)) { rows.push([file, '!! missing file', '', '']); fail++; continue; }
  const rel = path.relative(ROOT, file);
  const src = fs.readFileSync(file, 'utf8');
  const issues = [];
    const inTopics = /^(en\/)?topics\//.test(rel);
    const inQuizzes = /^(en\/)?quizzes\//.test(rel);
    const isHome = rel === 'index.html' || rel === 'en/index.html';
    const isGlossary = /^(en\/)?glossary\//.test(rel);

  /* ---- 1. 内联脚本语法 ---- */
  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m, si = 0, syntaxOk = true;
  while ((m = scriptRe.exec(src))) {
    const code = m[1];
    if (!code.trim()) continue;
    si++;
    const tf = path.join(tmp, path.basename(file) + '.' + si + '.js');
    fs.writeFileSync(tf, code);
    const r = spawnSync('node', ['--check', tf], { encoding: 'utf8' });
    if (r.status !== 0) {
      syntaxOk = false;
      issues.push('内联脚本#' + si + ' 语法错误: ' + (r.stderr || '').split('\n').slice(0, 4).join(' | '));
    }
  }

  /* ---- 2. 结构要素 ---- */
  if (inTopics || inQuizzes) {
    if (!/data-topic=|data-quiz=/.test(src)) issues.push('缺少 data-topic/data-quiz 属性');
    if (!/data-module=/.test(src)) issues.push('缺少 data-module 属性');
    for (const id of ['lt-sidebar', 'lt-topbar', 'lt-article', 'lt-pager', 'lt-toc']) {
      if (!src.includes('id="' + id + '"')) issues.push('缺少容器 #' + id);
    }
    if (!src.includes('../assets/course.css')) issues.push('未引用 ../assets/course.css');
    if (!src.includes('../assets/course.js')) issues.push('未引用 ../assets/course.js');
    if (!src.includes('katex.min.css')) issues.push('未引用 katex.min.css');
    if (inTopics && !src.includes('class="hero"')) issues.push('缺少 hero 引导卡');
    if (inTopics) {
      const h2 = (src.match(/<h2[\s>]/g) || []).length;
      if (h2 < 3) issues.push('h2 小节数不足 (=' + h2 + ', 建议≥4)');
      const hasProd = src.includes('生产实践') || /In production/i.test(src);
      const hasRecap = src.includes('要点回顾') || src.includes('class="recap"');
      const hasQuiz = /LT\.(quiz|stepper)\(/.test(src);
      if (!hasProd) issues.push('缺少「生产实践」小节');
      if (!hasRecap) issues.push('缺少「要点回顾」区块');
      if (!hasQuiz) issues.push('缺少自测(quiz)');
    }
  }

  /* ---- 3. 组件挂载匹配 ---- */
  const widgets = [...src.matchAll(/<div[^>]*class="widget[^"]*"[^>]*id="([^"]+)"/g)].map(x => x[1]);
  const regs = new Set([...src.matchAll(/LT\.(?:widget|stepper|quiz|flip)\(\s*['"]([^'"]+)['"]/g)].map(x => x[1]));
  for (const w of widgets) if (!regs.has(w)) issues.push('组件 #' + w + ' 未在脚本中挂载 (LT.widget/stepper/quiz/flip)');
  for (const r of regs) if (!widgets.includes(r) && !src.includes('id="' + r + '"')) issues.push('脚本挂载 #' + r + ' 但页面无对应容器');
  const nReg = regs.size;

  /* ---- 4. 本地资源存在性（.html 目标单独作为警告，允许指向未完成页面） ---- */
  const warns = [];
  const resRe = /(?:href|src)="((?!https?:|#|mailto:|data:)[^"]+)"/g;
  let mm;
  while ((mm = resRe.exec(src))) {
    const u = mm[1].split('#')[0].split('?')[0];
    if (!u || u.startsWith('//')) continue;
    if (u.includes('+') || u.includes("'") || u.includes('${')) continue; // 跳过 JS 拼接生成的链接
    const resolved = path.resolve(path.dirname(file), u);
    if (!fs.existsSync(resolved)) {
      if (/\.html$/i.test(u)) warns.push('跨页链接暂未就绪: ' + u);
      else issues.push('资源不存在: ' + u);
    }
  }

  /* ---- 5. 禁用模式 ---- */
  if (/<script[^>]*type="module"/.test(src)) issues.push('禁止 ES module（file:// 下会被 CORS 拦截）');
  if (/<(iframe|video|audio)[\s>]/.test(src)) issues.push('禁止 iframe/媒体外链');
  if (/fetch\(|XMLHttpRequest|import\(/.test(src)) issues.push('禁止 fetch/XHR/动态 import（离线课程）');

  /* ---- 6. JS 字符串中的 KaTeX 转义抽查（\( 单反斜杠会被 JS 吞掉） ---- */
  {
    const scriptRe2 = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
    let s2;
    while ((s2 = scriptRe2.exec(src))) {
      const code = s2[1];
      const re = /(?<!\\)\\\(/g;   // 前面不是反斜杠的单个 \(
      let hit;
      while ((hit = re.exec(code))) {
        // 排除正则字面量上下文（简单启发：同小段里有 /\( 或 RegExp）
        const ctx = code.slice(Math.max(0, hit.index - 40), hit.index + 20).replace(/\n/g, ' ');
        if (/\/[^\/]*\\\(/.test(ctx)) continue;          // 疑似正则
        warns.push('JS 字符串中疑有单反斜杠 "\\(" → 运行时会丢失，KaTeX 需写成 \\\\( ｜ 上下文: …' + ctx.slice(-52) + '…');
      }
    }
  }

  rows.push([rel, syntaxOk ? 'OK' : 'SYNTAX', nReg + ' 组件', issues.join(' ;; '), warns.join(' ;; ')]);
  if (issues.length) fail++;
}

console.log('\n===== 静态质检报告 =====');
for (const [f, s, n, iss, wns] of rows) {
  console.log((iss ? '✗' : '✓') + ' ' + f + '  [' + s + ', ' + n + ']' + (iss ? '\n    └─ ' + iss : '') + (wns ? '\n    ⚠ ' + wns : ''));
}
console.log('\n文件: ' + rows.length + ' · 有问题: ' + fail);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
