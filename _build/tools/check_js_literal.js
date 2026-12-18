#!/usr/bin/env node
/* check_js_literal.js — 验证页面 JS 字符串字面量里 KaTeX 反斜杠的运行时形态
 * 用法: node _build/tools/check_js_literal.js <html文件> <marker> [...]
 * 逻辑: 找包含 marker 的单引号字符串字面量，eval 后报告其中 \( 或 \\ 序列的形态
 */
const fs = require('fs');
const file = process.argv[2];
const markers = process.argv.slice(3);
const src = fs.readFileSync(file, 'utf8');

function findLiteral(marker) {
  const idx = src.indexOf(marker);
  if (idx < 0) return null;
  // 向前找最近的未转义单引号（简化：直接回扫，遇到 ' 且前一字符不是 \ 即停）
  let a = -1;
  for (let i = idx; i >= 0; i--) {
    if (src[i] === "'" && src[i - 1] !== '\\') { a = i; break; }
    if (src[i] === '\n') break;
  }
  if (a < 0) return null;
  let b = -1;
  for (let j = a + 1; j < src.length; j++) {
    if (src[j] === "'" && src[j - 1] !== '\\') { b = j; break; }
    if (src[j] === '\n') break;
  }
  if (b < 0) return null;
  return src.slice(a + 1, b);
}

let bad = 0;
for (const mk of markers) {
  const raw = findLiteral(mk);
  if (raw == null) { console.log('?? 未找到字面量:', mk); bad++; continue; }
  let val;
  try { val = eval("'" + raw.replace(/\\'/g, "\\'") + "'"); }
  catch (e) { console.log('✗ eval 失败:', mk, e.message); bad++; continue; }
  const m = val.match(/\\+/g);
  const katexOpen = /\\\(/.test(val), katexClose = /\\\)/.test(val) || /\\\]/.test(val);
  const problems = [];
  if (/\\\\\(/.test(val)) problems.push('出现了双反斜杠 \\( → KaTeX 不识别');
  if (!katexOpen && /\(.*\\sqrt|\\mathbf|\\beta|\\log|\\mathrm/.test(val)) problems.push('缺少 \( 定界');
  console.log((problems.length ? '✗' : '✓') + ' [' + mk + ']', '运行时样本:', val.slice(0, 90).replace(/\n/g, ' '));
  if (problems.length) { console.log('    └─ ' + problems.join(' ;; ')); bad++; }
}
process.exit(bad ? 1 : 0);
