/* ============================================================
   LLM 全景互动课程 · course.js  (v2 · 多语言)
   - 课程地图（COURSE，含中英双语）
   - 页面外壳：侧栏 / 顶栏 / 目录 / 翻页器 / 进度 / 主题 / 语言切换
   - 组件库：LT.*（滑块、图表、步进器、测验、翻卡……）
   语言判定：<html lang="en"> 的页面进入英文模式；中文站为根目录，
   英文站镜像在 /en/ 下。依赖：无（纯原生 JS，支持 file://）。
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 语言与字符串 ---------------- */
  var LANG = String(document.documentElement.getAttribute('lang') || 'zh').toLowerCase().indexOf('en') === 0 ? 'en' : 'zh';
  var STR = {
    zh: {
      brand: 'LLM 全景互动课程', brandSub: 'INTERACTIVE COURSE',
      filterPh: '过滤主题…', home: '⌂ 首页', glossary: '术语表',
      reset: '重置进度', resetTitle: '清空本机学习进度', resetConfirm: '确定清空学习进度吗？（学习记录仅存本机）',
      markDone: '标记完成', done: '✓ 已完成',
      toastDone: '已标记完成 ✓（本机记录）', toastUndone: '已取消完成标记',
      themeTitle: '切换主题', langTitle: 'Switch to English',
      tocCap: '本页目录', pagerPrev: '← 上一节', pagerNext: '下一节 →',
      stepPrev: '◀ 上一步', stepNext: '下一步 ▶', stepPlay: '▶ 自动播放', stepPause: '⏸ 暂停',
      answered: '已答', best: '历史最佳', score: '得分', redo: '↺ 重做',
      allCorrect: '🏆 全对！', goodJob: '不错，继续下一节吧。', reviewHint: '建议回到正文再看一遍相关小节。',
      quizFoot: '全部答完自动计分 · 历史最佳', resetMsg: '已重置。若选项仍处于锁定外观，请刷新页面（⌘R）后重做。',
      suggestToast: '读完了？点右上角「标记完成」记录进度 ✓',
      flipHint: '点击翻面', menuTitle: '目录',
      quizOf: function (n) { return '模块 ' + n + ' 测验'; },
      modOf: function (n) { return '模块 ' + n + ' / 7'; },
      errLoad: '组件加载失败：', errMiss: '未找到容器', errCount: function (n) { return '⚠ ' + n + ' 个组件未正常加载：'; }
    },
    en: {
      brand: 'LLM Interactive Course', brandSub: 'INTERACTIVE COURSE',
      filterPh: 'Filter topics…', home: '⌂ Home', glossary: 'Glossary',
      reset: 'Reset progress', resetTitle: 'Clear local learning progress', resetConfirm: 'Clear your learning progress? (Stored on this device only.)',
      markDone: 'Mark done', done: '✓ Done',
      toastDone: 'Marked as done ✓ (saved locally)', toastUndone: 'Completion mark removed',
      themeTitle: 'Toggle theme', langTitle: '切换到中文',
      tocCap: 'On this page', pagerPrev: '← Previous', pagerNext: 'Next →',
      stepPrev: '◀ Prev', stepNext: 'Next ▶', stepPlay: '▶ Auto-play', stepPause: '⏸ Pause',
      answered: 'Answered', best: 'Best', score: 'Score', redo: '↺ Redo',
      allCorrect: '🏆 Perfect score!', goodJob: 'Nice — on to the next lesson.', reviewHint: 'Worth reviewing the relevant sections above.',
      quizFoot: 'Scored when all answered · Best', resetMsg: 'Reset. If options still look locked, refresh the page and retry.',
      suggestToast: 'Finished? Hit “Mark done” (top right) to track progress ✓',
      flipHint: 'Click to flip', menuTitle: 'Menu',
      quizOf: function (n) { return 'Module ' + n + ' Quiz'; },
      modOf: function (n) { return 'Module ' + n + ' / 7'; },
      errLoad: 'Widget failed to load: ', errMiss: 'container not found', errCount: function (n) { return '⚠ ' + n + ' widget(s) failed to load:'; }
    }
  }[LANG];

  /* ---------------- 课程地图 ---------------- */
  var COURSE = {
    title: 'LLM 全景互动课程',
    titleEn: 'LLM Interactive Course',
    tagline: '从 Transformer 到智能体：40 个主题的动手自学课',
    taglineEn: 'From Transformers to Agents — 40 hands-on topics',
    modules: [
      { n: 1, name: 'LLM 训练管线', en: 'LLM Training Pipeline', hue: '#8b93ff', quiz: 'quizzes/m1.html', topics: [
        { id: 'm1-01', f: 'topics/m1-01-basics.html',        t: '构建块：分词·归一化·位置·损失', tag: '分词 / 归一化 / 位置编码 / 损失' },
        { id: 'm1-02', f: 'topics/m1-02-transformer.html',   t: 'Transformer 架构',              tag: '注意力、FFN、残差组装成块' },
        { id: 'm1-03', f: 'topics/m1-03-attention.html',     t: '注意力变体',                    tag: '谁能看见谁：掩码与 KV 共享' },
        { id: 'm1-04', f: 'topics/m1-04-architectures.html', t: '模型家族：编码器·解码器·编解码', tag: '同一块，三种拼法' },
        { id: 'm1-05', f: 'topics/m1-05-data.html',          t: '数据：清洗、去重与合成',         tag: '预训练数据主要是做减法' },
        { id: 'm1-06', f: 'topics/m1-06-pretraining.html',   t: '预训练：规模化训练',            tag: '下一 token 目标 + 缩放律 + 并行' },
        { id: 'm1-07', f: 'topics/m1-07-optimization.html',  t: '优化与稳定性',                  tag: '让训练不炸、不慢、不浪费' },
        { id: 'm1-08', f: 'topics/m1-08-posttraining.html',  t: '后训练全景',                    tag: '从"会续写"到"会帮忙"' },
        { id: 'm1-09', f: 'topics/m1-09-sft.html',           t: '监督微调 SFT',                  tag: '用示范数据教行为' },
        { id: 'm1-10', f: 'topics/m1-10-moe.html',           t: '混合专家 MoE',                  tag: '稀疏地变大' },
        { id: 'm1-11', f: 'topics/m1-11-ssm.html',           t: '状态空间模型（Mamba）',          tag: '线性时间的另一种序列模型' },
        { id: 'm1-12', f: 'topics/m1-12-longcontext.html',   t: '长上下文',                      tag: '把窗口从 4k 拉到 1M' }
      ]},
      { n: 2, name: '强化学习基础', en: 'RL Foundations', hue: '#34d399', quiz: 'quizzes/m2.html', topics: [
        { id: 'm2-01', f: 'topics/m2-01-rl.html',       t: '强化学习总览',            tag: '没有标准答案时怎么学' },
        { id: 'm2-02', f: 'topics/m2-02-mdp.html',      t: '马尔可夫决策过程 MDP',    tag: '把决策问题写成五元组' },
        { id: 'm2-03', f: 'topics/m2-03-explore.html',  t: '探索与利用',              tag: '试新的，还是守住已知最好的' },
        { id: 'm2-04', f: 'topics/m2-04-qlearn.html',   t: 'Q-Learning',              tag: '从经验里逼近期望价值' },
        { id: 'm2-05', f: 'topics/m2-05-pg.html',       t: '策略梯度',                tag: '直接拧动策略的旋钮' }
      ]},
      { n: 3, name: '对齐与 RLHF', en: 'Alignment / RLHF', hue: '#a78bfa', quiz: 'quizzes/m3.html', topics: [
        { id: 'm3-01', f: 'topics/m3-01-rewardmodels.html', t: '奖励模型',                   tag: '把"人更喜欢哪个"变成分数' },
        { id: 'm3-02', f: 'topics/m3-02-rlhf.html',         t: 'RLHF：三阶段配方',           tag: 'SFT → 奖励模型 → RL 微调' },
        { id: 'm3-03', f: 'topics/m3-03-ppo.html',          t: 'PPO',                       tag: '小步、多次、别跑偏' },
        { id: 'm3-04', f: 'topics/m3-04-dpo.html',          t: 'DPO',                       tag: '把 RLHF 化简成一次监督训练' },
        { id: 'm3-05', f: 'topics/m3-05-grpo.html',         t: 'GRPO',                      tag: '去掉评论家的 PPO' },
        { id: 'm3-06', f: 'topics/m3-06-rlvr.html',         t: 'RLVR：可验证奖励',           tag: '答案可验证时，直接对答案' },
        { id: 'm3-07', f: 'topics/m3-07-rlaif.html',        t: '宪法 AI 与 RLAIF',           tag: '用 AI 反馈替代人' },
        { id: 'm3-08', f: 'topics/m3-08-safety.html',       t: '安全与红队测试',             tag: '该拒绝什么，也别过度拒绝' },
        { id: 'm3-09', f: 'topics/m3-09-rlcd.html',         t: 'RLCD 与 System One 模型',    tag: '输出带诚实置信度的决策' }
      ]},
      { n: 4, name: '推理与部署', en: 'Reasoning & Inference', hue: '#fbbf24', quiz: 'quizzes/m4.html', topics: [
        { id: 'm4-01', f: 'topics/m4-01-decoding.html',     t: '解码与采样',          tag: '从 logits 到文字的每一步' },
        { id: 'm4-02', f: 'topics/m4-02-reasoning.html',    t: '推理模型训练',        tag: '给模型一块"草稿纸"' },
        { id: 'm4-03', f: 'topics/m4-03-speculative.html',  t: '投机解码',            tag: '小模型先跑，大模型批量验收' },
        { id: 'm4-04', f: 'topics/m4-04-distillation.html', t: '知识蒸馏',            tag: '让小学生模仿老师的全部答案' },
        { id: 'm4-05', f: 'topics/m4-05-quantization.html', t: '量化与推理服务',      tag: '少几个比特，多几倍吞吐' }
      ]},
      { n: 5, name: '模型评测', en: 'Evaluation', hue: '#fb7185', quiz: 'quizzes/m5.html', topics: [
        { id: 'm5-01', f: 'topics/m5-01-evalmethod.html',  t: '评测方法论',          tag: '没有单一数字可信' },
        { id: 'm5-02', f: 'topics/m5-02-evalmetrics.html', t: '评测指标',            tag: '把"好"变成可计算的数字' }
      ]},
      { n: 6, name: '多模态与扩散', en: 'Multimodal & Diffusion', hue: '#38bdf8', quiz: 'quizzes/m6.html', topics: [
        { id: 'm6-01', f: 'topics/m6-01-multimodal.html', t: '多模态模型',  tag: '把图片变成 token' },
        { id: 'm6-02', f: 'topics/m6-02-diffusion.html',  t: '扩散模型',    tag: '加噪容易，去噪生成' }
      ]},
      { n: 7, name: '应用层 LLM', en: 'Applied LLMs', hue: '#a3e635', quiz: 'quizzes/m7.html', topics: [
        { id: 'm7-01', f: 'topics/m7-01-icl.html',        t: '上下文学习 ICL',        tag: '不改权重，在 prompt 里现学' },
        { id: 'm7-02', f: 'topics/m7-02-embeddings.html', t: '嵌入与检索模型',        tag: '距离即相似' },
        { id: 'm7-03', f: 'topics/m7-03-rag.html',        t: 'RAG 检索增强生成',      tag: '开卷考试：先查资料再回答' },
        { id: 'm7-04', f: 'topics/m7-04-agents.html',     t: '智能体与工具调用',      tag: '从"会说话"到"会做事"' },
        { id: 'm7-05', f: 'topics/m7-05-injection.html',  t: '提示注入与安全',        tag: '当数据伪装成指令' }
      ]}
    ]
  };

  /* 英文标题与标签（与上方 id 一一对应） */
  var EN = {
    'm1-01': ['Building Blocks: Tokenization · Normalization · Positions · Loss', 'Tokenization / normalization / positions / loss'],
    'm1-02': ['Transformer Architecture', 'Attention, FFN and residuals assembled into a block'],
    'm1-03': ['Attention Variants', 'Who can see whom: masks and KV sharing'],
    'm1-04': ['Model Families: Encoder · Decoder · Enc-Dec', 'One block, three ways to stack it'],
    'm1-05': ['Data: Curation, Dedup & Synthetic', 'Pretraining data is mostly subtraction'],
    'm1-06': ['Pre-training at Scale', 'Next-token objective + scaling laws + parallelism'],
    'm1-07': ['Optimization & Stability', 'Keep training from blowing up or dawdling'],
    'm1-08': ['The Post-training Landscape', 'From autocomplete to helpful assistant'],
    'm1-09': ['Supervised Fine-tuning (SFT)', 'Teaching behavior with demonstrations'],
    'm1-10': ['Mixture of Experts (MoE)', 'Getting bigger, sparsely'],
    'm1-11': ['State-Space Models (Mamba)', 'Another sequence model, in linear time'],
    'm1-12': ['Long-Context Scaling', 'Stretching the window from 4k to 1M'],
    'm2-01': ['Reinforcement Learning Overview', 'How to learn when there is no answer key'],
    'm2-02': ['Markov Decision Processes', 'Writing a decision problem as a five-tuple'],
    'm2-03': ['Exploration vs Exploitation', 'Try something new, or keep the best so far'],
    'm2-04': ['Q-Learning', 'Approaching expected value from experience'],
    'm2-05': ['Policy Gradients', 'Turning the policy knobs directly'],
    'm3-01': ['Reward Models', 'Distilling "which one do humans prefer" into a score'],
    'm3-02': ['RLHF: The Three-Stage Recipe', 'SFT → reward model → RL fine-tuning'],
    'm3-03': ['PPO', 'Small steps, many updates, stay close'],
    'm3-04': ['DPO', 'Collapsing RLHF into one supervised-style training'],
    'm3-05': ['GRPO', 'PPO without the critic'],
    'm3-06': ['RLVR: Verifiable Rewards', 'When answers are checkable, just check them'],
    'm3-07': ['Constitutional AI & RLAIF', 'AI feedback instead of human labels'],
    'm3-08': ['Safety & Red-Teaming', 'Refuse what should be refused — without over-refusing'],
    'm3-09': ['RLCD & System One Models', 'Decisions with honest confidence'],
    'm4-01': ['Decoding & Sampling', 'Every step from logits to text'],
    'm4-02': ['Reasoning Model Training', 'Give the model scratch paper'],
    'm4-03': ['Speculative Decoding', 'A small model drafts, the big one verifies in batches'],
    'm4-04': ['Knowledge Distillation', 'Students mimic all of the teacher, not just the label'],
    'm4-05': ['Quantization & Serving', 'Fewer bits, more throughput'],
    'm5-01': ['Evaluation Methodology', 'No single number deserves trust'],
    'm5-02': ['Evaluation Metrics', 'Turning "good" into numbers you can compute'],
    'm6-01': ['Multimodal Models', 'Turning images into tokens'],
    'm6-02': ['Diffusion Models', 'Adding noise is easy; learning to denoise generates'],
    'm7-01': ['In-Context Learning', 'Learning inside the prompt, without touching weights'],
    'm7-02': ['Embedding & Retrieval Models', 'Distance is similarity'],
    'm7-03': ['Retrieval-Augmented Generation', 'Open-book exam: look it up, then answer'],
    'm7-04': ['Agents & Tool Use', 'From talking to doing'],
    'm7-05': ['Prompt Injection & Security', 'When data masquerades as instructions']
  };
  COURSE.modules.forEach(function (m) {
    m.topics.forEach(function (tp) {
      var e = EN[tp.id];
      if (e) { tp.t_en = e[0]; tp.tag_en = e[1]; }
    });
  });

  // 扁平化：全部条目（主题 + 模块测验），按学习顺序
  var ITEMS = [];
  COURSE.modules.forEach(function (m) {
    m.topics.forEach(function (tp) { tp.mod = m; ITEMS.push({ kind: 'topic', id: tp.id, file: tp.f, title: tp.t, m: m, tp: tp }); });
    ITEMS.push({ kind: 'quiz', id: 'quiz-m' + m.n, file: m.quiz, title: '模块 ' + m.n + ' 测验', m: m });
  });
  var TOPICS = ITEMS.filter(function (i) { return i.kind === 'topic'; });
  TOPICS.forEach(function (it, i) { it.no = i + 1; });

  function TT(tp) { return LANG === 'en' ? (tp.t_en || tp.t) : tp.t; }
  function TTag(tp) { return LANG === 'en' ? (tp.tag_en || tp.tag) : tp.tag; }
  function MName(m) { return LANG === 'en' ? m.en : m.name; }
  function qName(n) { return STR.quizOf(n); }
  function itTitle(it) { return it.kind === 'quiz' ? qName(it.m.n) : TT(it.tp); }

  /* ---------------- 基础工具 ---------------- */
  var LT = {};
  window.LT = LT;
  LT.COURSE = COURSE;
  LT.ITEMS = ITEMS;
  LT.lang = LANG;

  /* 路径计算：中文站=根目录；英文站=/en/ 镜像 */
  var IN_EN = /\/en\//.test(location.pathname);
  var IN_SUB = /\/(topics|quizzes|glossary)\//.test(location.pathname);
  var PREFIX = (IN_EN ? '../' : '') + (IN_SUB ? '../' : '');
  function url(file) { return PREFIX + (LANG === 'en' ? 'en/' : '') + file; }
  LT.url = url;
  /* 语言切换：同页切换到另一语言站 */
  LT.langSwitch = function () {
    var fn = location.pathname.split('/').pop() || 'index.html';
    var sub = IN_SUB ? (location.pathname.match(/\/(topics|quizzes|glossary)\//) || [])[1] + '/' : '';
    var rel = sub + fn;
    return PREFIX + (LANG === 'en' ? '' : 'en/') + rel;
  };

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null) return;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else el.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null) el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
      else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  LT.h = h;
  LT.$ = function (s, r) { return (r || document).querySelector(s); };
  LT.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  LT.fmt = function (v, d) {
    if (d == null) d = 2;
    if (!isFinite(v)) return String(v);
    var a = Math.abs(v);
    if (a !== 0 && (a >= 1e6 || a < 1e-3)) return v.toExponential(1).replace('e', 'e');
    return (+v.toFixed(d)).toString();
  };
  LT.pct = function (v, d) { return LT.fmt(v * 100, d == null ? 1 : d) + '%'; };
  LT.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  LT.lerp = function (a, b, t) { return a + (b - a) * t; };
  // 可复现随机（mulberry32）
  LT.rng = function (seed) {
    var s = seed >>> 0 || 42;
    return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  LT.gauss = function (rnd) { // Box-Muller
    var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  LT.sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  LT.softmax = function (a, T) {
    T = T == null ? 1 : T;
    var m = Math.max.apply(null, a), ex = a.map(function (v) { return Math.exp((v - m) / T); });
    var s = LT.sum(ex); return ex.map(function (v) { return v / s; });
  };
  LT.cosine = function (a, b) {
    var d = 0, na = 0, nb = 0;
    for (var i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return d / (Math.sqrt(na) * Math.sqrt(nb) + 1e-12);
  };
  LT.C = { blue: '#8b93ff', cyan: '#22d3ee', green: '#34d399', amber: '#fbbf24', red: '#f87171', violet: '#a78bfa', pink: '#f472b6', sky: '#38bdf8', lime: '#a3e635', slate: '#94a3b8', orange: '#fb923c' };
  LT.cssvar = function (name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); };

  /* ---------------- 存储 ---------------- */
  var mem = {};
  LT.store = function (key, val) {
    key = 'lt.' + key;
    try {
      if (arguments.length === 1) { var s = localStorage.getItem(key); return s == null ? mem[key] : JSON.parse(s); }
      localStorage.setItem(key, JSON.stringify(val)); mem[key] = val; return val;
    } catch (e) {
      if (arguments.length === 1) return mem[key];
      mem[key] = val; return val;
    }
  };
  LT.progress = function () {
    var p = LT.store('v1') || {}; p.topics = p.topics || {}; return p;
  };
  LT.isDone = function (id) { return !!LT.progress().topics[id]; };
  LT.setDone = function (id, on) {
    var p = LT.progress(); if (on) p.topics[id] = 1; else delete p.topics[id];
    LT.store('v1', p); return p;
  };
  LT.doneCount = function () { var p = LT.progress(); return Object.keys(p.topics).length; };

  /* ---------------- 错误收集 ---------------- */
  var ERRORS = [];
  window.LT_ERRORS = ERRORS;
  window.addEventListener('error', function (e) {
    ERRORS.push((e.message || 'unknown error') + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''));
  });
  function reportErrors() {
    document.documentElement.setAttribute('data-lt-errors', JSON.stringify(ERRORS));
    if (!ERRORS.length) return;
    var bar = document.getElementById('lt-errbar');
    if (!bar) { bar = h('div', { id: 'lt-errbar' }); document.body.appendChild(bar); }
    bar.textContent = STR.errCount(ERRORS.length) + '\n' + ERRORS.slice(0, 4).join('\n');
    bar.classList.add('show');
  }

  /* ---------------- 控件 ---------------- */
  LT.btn = function (label, cb, opt) {
    opt = opt || {};
    var b = h('button', { class: 'btn' + (opt.kind ? ' ' + opt.kind : '') + (opt.sm ? ' sm' : ''), type: 'button' }, label);
    if (cb) b.addEventListener('click', cb);
    return b;
  };
  LT.range = function (o) {
    o = o || {};
    var val = h('span', { class: 'val' }, o.fmt ? o.fmt(o.value) : String(o.value));
    var inp = h('input', { type: 'range', min: o.min, max: o.max, step: o.step == null ? 1 : o.step, value: o.value });
    inp.addEventListener('input', function () {
      var v = parseFloat(inp.value);
      val.textContent = o.fmt ? o.fmt(v) : String(v);
      if (o.oninput) o.oninput(v);
    });
    var lab = h('label', null, h('span', { class: 'ctl-name' }, o.label || ''), inp, val);
    var el = h('div', { class: 'ctl' }, lab);
    return {
      el: el, input: inp,
      value: function () { return parseFloat(inp.value); },
      set: function (v) { inp.value = v; val.textContent = o.fmt ? o.fmt(v) : String(v); if (o.oninput) o.oninput(v); }
    };
  };
  LT.seg = function (items, o) {
    o = o || {};
    var cur = o.value != null ? o.value : 0;
    var el = h('div', { class: 'seg' });
    items.forEach(function (it, i) {
      var label = typeof it === 'string' ? it : it.label, v = typeof it === 'string' ? i : (it.v != null ? it.v : i);
      var b = h('button', { type: 'button', class: i === cur ? 'on' : '' }, label);
      b.addEventListener('click', function () {
        LT.$$('button', el).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); cur = i;
        if (o.onchange) o.onchange(v, i);
      });
      el.appendChild(b);
    });
    return { el: el, value: function () { return typeof items[cur] === 'string' ? cur : (items[cur].v != null ? items[cur].v : cur); }, index: function () { return cur; },
      set: function (i) { LT.$$('button', el).forEach(function (x, j) { x.classList.toggle('on', j === i); }); cur = i; } };
  };
  LT.chips = function (parent, toks, opt) {
    opt = opt || {};
    var box = h('div', { class: 'flexrow', style: { gap: '0', alignItems: 'baseline' } });
    toks.forEach(function (t) {
      var cls = t.cls || 'tok-word';
      box.appendChild(h('span', { class: 'tok ' + cls + (t.dim ? ' tok-dim' : '') + (t.hl ? ' tok-new' : ''), title: t.tip || '' }, t.text));
    });
    parent.appendChild(box);
    return box;
  };
  LT.legend = function (parent, items) {
    var g = h('div', { class: 'legend' });
    items.forEach(function (it) {
      g.appendChild(h('span', null, h('i', { style: { background: it.color } }), it.label));
    });
    parent.appendChild(g); return g;
  };

  /* ---------------- 图表（canvas） ---------------- */
  LT.chart = function (parent, o) {
    o = o || {};
    var H = o.h || 220;
    var cv = h('canvas');
    parent.appendChild(cv);
    var ctx = cv.getContext('2d');
    var pad = Object.assign({ l: 48, r: 18, t: 14, b: 38 }, o.pad || {});
    var xr = o.xr || [0, 1], yr = o.yr || [0, 1];
    var W = 600;
    function size() {
      var w = cv.clientWidth || parent.clientWidth || 600;
      var dpr = window.devicePixelRatio || 1;
      cv.width = Math.max(200, Math.round(w * dpr)); cv.height = Math.round(H * dpr);
      cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = w;
    }
    size();
    var ch = {
      cv: cv, ctx: ctx, H: H, pad: pad,
      W: function () { return W; },
      setRange: function (x0, x1, y0, y1) { xr = [x0, x1]; yr = [y0, y1]; },
      X: function (v) { return pad.l + (v - xr[0]) / (xr[1] - xr[0]) * (W - pad.l - pad.r); },
      Y: function (v) { return H - pad.b - (v - yr[0]) / (yr[1] - yr[0]) * (H - pad.t - pad.b); },
      inv: function (px, py) { // 像素→数据
        return { x: xr[0] + (px - pad.l) / (W - pad.l - pad.r) * (xr[1] - xr[0]), y: yr[0] + (H - pad.b - py) / (H - pad.t - pad.b) * (yr[1] - yr[0]) };
      },
      clear: function () { ctx.clearRect(0, 0, W, H); },
      axes: function (a) {
        a = a || {};
        var xt = a.xticks == null ? 5 : a.xticks, yt = a.yticks == null ? 4 : a.yticks;
        var grid = a.grid == null ? true : a.grid;
        var xf = a.xfmt || function (v) { return LT.fmt(v, 2); };
        var yf = a.yfmt || function (v) { return LT.fmt(v, 2); };
        ctx.save();
        ctx.font = '11px ' + LT.cssvar('--mono') || '11px monospace';
        ctx.fillStyle = LT.cssvar('--text-3') || '#888';
        ctx.strokeStyle = LT.cssvar('--border-soft') || '#333';
        ctx.lineWidth = 1;
        var i;
        if (grid) {
          for (i = 0; i <= xt; i++) {
            var xv = xr[0] + (xr[1] - xr[0]) * i / xt, px = ch.X(xv);
            ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, H - pad.b); ctx.stroke(); ctx.globalAlpha = 1;
            ctx.textAlign = 'center'; ctx.fillText(xf(xv), px, H - pad.b + 15);
          }
          for (i = 0; i <= yt; i++) {
            var yv = yr[0] + (yr[1] - yr[0]) * i / yt, py = ch.Y(yv);
            ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(W - pad.r, py); ctx.stroke(); ctx.globalAlpha = 1;
            ctx.textAlign = 'right'; ctx.fillText(yf(yv), pad.l - 7, py + 4);
          }
        }
        ctx.strokeStyle = LT.cssvar('--border') || '#555';
        ctx.beginPath(); ctx.moveTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.stroke();
        if (a.xlabel) { ctx.textAlign = 'center'; ctx.fillText(a.xlabel, pad.l + (W - pad.l - pad.r) / 2, H - 4); }
        if (a.ylabel) { ctx.save(); ctx.translate(11, pad.t + (H - pad.t - pad.b) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(a.ylabel, 0, 0); ctx.restore(); }
        ctx.restore();
      },
      line: function (pts, s) {
        s = s || {};
        if (!pts.length) return;
        ctx.save();
        ctx.strokeStyle = s.color || LT.C.blue; ctx.lineWidth = s.width || 2;
        if (s.dash) ctx.setLineDash(s.dash);
        ctx.globalAlpha = s.alpha == null ? 1 : s.alpha;
        ctx.beginPath();
        pts.forEach(function (p, i) { var px = ch.X(p[0]), py = ch.Y(p[1]); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
        ctx.stroke(); ctx.restore();
      },
      area: function (pts, s) {
        s = s || {};
        if (!pts.length) return;
        ctx.save(); ctx.globalAlpha = s.alpha == null ? .18 : s.alpha;
        ctx.fillStyle = s.color || LT.C.blue;
        ctx.beginPath(); ctx.moveTo(ch.X(pts[0][0]), ch.Y(yr[0]));
        pts.forEach(function (p) { ctx.lineTo(ch.X(p[0]), ch.Y(p[1])); });
        ctx.lineTo(ch.X(pts[pts.length - 1][0]), ch.Y(yr[0])); ctx.closePath(); ctx.fill(); ctx.restore();
      },
      dot: function (x, y, s) {
        s = s || {}; ctx.save();
        ctx.fillStyle = s.color || LT.C.blue;
        ctx.beginPath(); ctx.arc(ch.X(x), ch.Y(y), s.r || 4, 0, 7); ctx.fill();
        if (s.ring) { ctx.strokeStyle = s.ring; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.restore();
      },
      bars: function (items, s) {
        s = s || {};
        items.forEach(function (b) {
          ctx.save();
          ctx.fillStyle = b.color || s.color || LT.C.blue;
          ctx.globalAlpha = b.alpha == null ? (s.alpha == null ? .9 : s.alpha) : b.alpha;
          var x0 = ch.X(b.x0), x1 = ch.X(b.x1), y0 = ch.Y(yr[0]), y1 = ch.Y(b.v);
          var r = Math.min(4, Math.abs(x1 - x0) / 2);
          ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(x0, y1 + r);
          ctx.arcTo(x0, y1, x0 + r, y1, r); ctx.lineTo(x1 - r, y1);
          ctx.arcTo(x1, y1, x1, y1 + r, r); ctx.lineTo(x1, y0); ctx.closePath(); ctx.fill();
          ctx.restore();
        });
      },
      hline: function (y, s) {
        s = s || {}; ctx.save();
        ctx.strokeStyle = s.color || LT.C.slate; ctx.lineWidth = s.width || 1.2;
        if (s.dash) ctx.setLineDash(s.dash);
        ctx.beginPath(); ctx.moveTo(pad.l, ch.Y(y)); ctx.lineTo(W - pad.r, ch.Y(y)); ctx.stroke();
        if (s.label) { ctx.fillStyle = s.color || LT.C.slate; ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.fillText(s.label, pad.l + 4, ch.Y(y) - 4); }
        ctx.restore();
      },
      vline: function (x, s) {
        s = s || {}; ctx.save();
        ctx.strokeStyle = s.color || LT.C.slate; ctx.lineWidth = s.width || 1.2;
        if (s.dash) ctx.setLineDash(s.dash);
        ctx.beginPath(); ctx.moveTo(ch.X(x), pad.t); ctx.lineTo(ch.X(x), H - pad.b); ctx.stroke();
        if (s.label) { ctx.fillStyle = s.color || LT.C.slate; ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.fillText(s.label, ch.X(x) + 4, pad.t + 12); }
        ctx.restore();
      },
      text: function (x, y, str, s) {
        s = s || {}; ctx.save();
        ctx.fillStyle = s.color || LT.cssvar('--text-2'); ctx.font = (s.size || 12) + 'px ' + (LT.cssvar('--mono') || 'monospace');
        ctx.textAlign = s.align || 'left';
        ctx.fillText(str, ch.X(x) + (s.dx || 0), ch.Y(y) + (s.dy || 0));
        ctx.restore();
      },
      setRedraw: function (fn) {
        ch._redraw = fn;
        if (!ch._ro) {
          ch._ro = new ResizeObserver(function () { size(); if (ch._redraw) ch._redraw(); });
          ch._ro.observe(cv.parentElement || cv);
        }
        fn();
      }
    };
    return ch;
  };

  /* ---------------- 热力网格 ---------------- */
  LT.makeGrid = function (parent, o) {
    // o: {r, c, rowLab, colLab, cellPx}
    var wrap = h('div', { style: { display: 'grid', gridTemplateColumns: (o.rowLab ? 'auto ' : '') + '1fr', gap: '6px' } });
    var gs = { gridTemplateColumns: 'repeat(' + o.c + ',1fr)' };
    if (o.cellPx) gs.maxWidth = (o.c * o.cellPx + (o.c - 1) * 2) + 'px';
    var grid = h('div', { class: 'mgrid', style: gs });
    var labRow = null;
    if (o.rowLab) {
      var rg = h('div', { style: { display: 'grid', gridTemplateRows: 'repeat(' + o.r + ',1fr)', gap: '2px', alignItems: 'stretch' } });
      labRow = [];
      for (var i = 0; i < o.r; i++) { var l = h('div', { class: 'mrow-lab' }, o.rowLab[i] != null ? String(o.rowLab[i]) : ''); rg.appendChild(l); labRow.push(l); }
      wrap.appendChild(rg);
    }
    var cells = [], colLabs = [];
    if (o.colLab) {
      for (var j = 0; j < o.c; j++) { var cl = h('div', { class: 'mcol-lab' }, o.colLab[j] != null ? String(o.colLab[j]) : ''); grid.appendChild(cl); colLabs.push(cl); }
    }
    for (var ii = 0; ii < o.r; ii++) {
      cells[ii] = [];
      for (var jj = 0; jj < o.c; jj++) { var c2 = h('div', { class: 'mcell' }); grid.appendChild(c2); cells[ii][jj] = c2; }
    }
    wrap.appendChild(grid); parent.appendChild(wrap);
    return {
      el: wrap, cells: cells,
      set: function (i, j, cls) { var c3 = cells[i][j]; c3.className = 'mcell' + (cls ? ' ' + cls : ''); },
      clear: function (cls) { cells.forEach(function (row) { row.forEach(function (c4) { c4.className = 'mcell' + (cls ? ' ' + cls : ''); }); }); }
    };
  };

  /* ---------------- 组件：步进器 ---------------- */
  LT.stepper = function (id, o) {
    LT.widget(id, function (root) {
      var head = root.querySelector('.w-head');
      var stage = root.querySelector('.w-body') || root;
      var stageWrap = h('div');
      stage.appendChild(stageWrap);
      if (head && o.title) { var tt = h('span', { class: 'w-title' }, o.title); head.appendChild(tt); }
      var ctlBar = h('div', { class: 'step-head' });
      var label = h('div', { class: 'step-label' }, o.steps[0].label || '');
      var prev = LT.btn(STR.stepPrev, function () { go(cur - 1); });
      var next = LT.btn(STR.stepNext, function () { go(cur + 1); }, { kind: 'primary' });
      var play = LT.btn(STR.stepPlay, function () { togglePlay(); });
      var dots = h('div', { class: 'step-dots' });
      o.steps.forEach(function (s, i) {
        var d = h('i', { title: s.label || String(i + 1) });
        d.addEventListener('click', function () { go(i); });
        dots.appendChild(d);
      });
      var ctlRow = h('div', { class: 'step-controls' }, prev, next, play);
      ctlBar.appendChild(label); ctlBar.appendChild(ctlRow);
      stageWrap.appendChild(ctlBar); stageWrap.appendChild(dots);
      var view = h('div', { class: 'step-stage' });
      stageWrap.appendChild(view);
      var cur = 0, timer = null;
      function render() {
        var s = o.steps[cur];
        label.textContent = s.label || '';
        view.innerHTML = '';
        if (s.render) s.render(view); else view.innerHTML = s.html || '';
        if (LT.renderMath) LT.renderMath(view);
        var ds = LT.$$('i', dots);
        ds.forEach(function (d, i) { d.classList.toggle('on', i === cur); d.classList.toggle('seen', i < cur); });
        prev.disabled = cur === 0; next.disabled = cur === o.steps.length - 1;
        view.style.animation = 'none'; void view.offsetWidth; view.style.animation = '';
      }
      function go(i) { cur = Math.max(0, Math.min(o.steps.length - 1, i)); render(); }
      function togglePlay() {
        if (timer) { clearInterval(timer); timer = null; play.textContent = STR.stepPlay; return; }
        play.textContent = STR.stepPause;
        timer = setInterval(function () { if (cur >= o.steps.length - 1) { go(0); } else go(cur + 1); }, o.interval || 1700);
      }
      render();
    });
  };

  /* ---------------- 组件：测验 ---------------- */
  LT.quiz = function (id, o) {
    LT.widget(id, function (root) {
      // 成绩键按页面命名空间隔离，避免各页 q1/q2 互相覆盖
      var pageKey = document.body.getAttribute('data-topic') || document.body.getAttribute('data-quiz') || document.body.getAttribute('data-page') || 'page';
      var storeKey = 'quiz.' + pageKey + '.' + id;
      var best = LT.store(storeKey) || {};
      var body = root.querySelector('.w-body') || root;
      var foot = h('div', { class: 'quiz-foot' });
      var scoreBox = h('div', { class: 'q-score' });
      var answered = 0, correct = 0;
      var optChars = ['A', 'B', 'C', 'D', 'E', 'F'];
      o.questions.forEach(function (q, qi) {
        var item = h('div', { class: 'q-item' });
        item.appendChild(h('div', { class: 'q-q', html: '<span class="qn">Q' + (qi + 1) + '</span>' + q.q }));
        var opts = h('div', { class: 'q-opts' });
        var why = h('div', { class: 'q-why' }, q.why || '');
        var locked = false;
        q.opts.forEach(function (op, oi) {
          var b = h('button', { class: 'q-opt', type: 'button' }, h('span', { class: 'qk' }, optChars[oi]), h('span', null, op));
          b.addEventListener('click', function () {
            if (locked) return; locked = true; answered++;
            var ok = oi === q.a;
            if (ok) correct++;
            LT.$$('.q-opt', opts).forEach(function (x, xi) {
              if (xi === q.a) x.classList.add('right');
              else if (xi === oi) x.classList.add('wrong');
              else x.classList.add('dim');
            });
            why.classList.add('show');
            maybeFinish();
          });
          opts.appendChild(b);
        });
        item.appendChild(opts); item.appendChild(why);
        body.appendChild(item);
      });
      body.appendChild(scoreBox);
      function bestText() { return best.best != null ? best.best + '/' + o.questions.length : '—'; }
      function maybeFinish() {
        if (answered < o.questions.length) { foot.textContent = STR.answered + ' ' + answered + ' / ' + o.questions.length + (best.best != null ? ' · ' + STR.best + ' ' + best.best + '/' + o.questions.length : ''); return; }
        var line = correct === o.questions.length ? STR.allCorrect : correct >= o.questions.length * .6 ? STR.goodJob : STR.reviewHint;
        var co = LANG === 'en' ? ': ' : '：', bo = LANG === 'en' ? ' (' : '（', bc = LANG === 'en' ? ')' : '）';
        scoreBox.innerHTML = '<b>' + STR.score + co + correct + ' / ' + o.questions.length + '</b> —— ' + line + (best.best != null ? bo + STR.best + ' ' + Math.max(best.best, correct) + '/' + o.questions.length + bc : '');
        scoreBox.classList.add('show');
        if (best.best == null || correct > best.best) { best = { best: correct, total: o.questions.length, ts: Date.now() }; LT.store(storeKey, best); }
        foot.textContent = STR.answered + ' ' + answered + ' / ' + o.questions.length + ' · ' + STR.best + ' ' + bestText();
      }
      var redo = LT.btn(STR.redo, function () { location.reload(); }, { sm: true });
      foot.appendChild(h('span', { style: { flex: '1' } }));
      foot.appendChild(redo);
      foot.textContent = STR.quizFoot + ' ' + bestText();
      root.querySelector('.w-body').appendChild(foot);
    });
  };

  /* ---------------- 组件：翻卡 ---------------- */
  LT.flip = function (id, cards) {
    LT.widget(id, function (root) {
      var body = root.querySelector('.w-body') || root;
      var g = h('div', { class: 'flipgrid' });
      cards.forEach(function (c) {
        var card = h('div', { class: 'flip' });
        card.innerHTML = '<div class="inner"><div class="face front"><b></b><span></span></div><div class="face back"></div></div>';
        card.querySelector('.front b').textContent = c.f;
        card.querySelector('.front span').textContent = STR.flipHint;
        card.querySelector('.back').textContent = c.b;
        card.addEventListener('click', function () { card.classList.toggle('flipped'); });
        g.appendChild(card);
      });
      body.appendChild(g);
    });
  };

  /* ---------------- LT.widget 注册 ---------------- */
  var queue = [];
  LT.widget = function (id, fn) { queue.push({ id: id, fn: fn }); };
  function flushWidgets() {
    var ready = 0;
    queue.forEach(function (q) {
      var el = document.getElementById(q.id);
      if (!el) { ERRORS.push('widget #' + q.id + ' ' + STR.errMiss); return; }
      try { q.fn(el); el.setAttribute('data-ready', '1'); ready++; }
      catch (e) {
        ERRORS.push('widget #' + q.id + ': ' + (e && e.message ? e.message : e));
        el.classList.add('widget-error');
        var m = h('div', { class: 'widget-error-msg' }, STR.errLoad + (e && e.message ? e.message : e));
        el.appendChild(m);
      }
    });
    document.documentElement.setAttribute('data-lt-ready', String(ready));
    document.documentElement.setAttribute('data-lt-widgets', String(queue.length));
    reportErrors();
  }

  /* ---------------- 外壳：侧栏 ---------------- */
  function buildSidebar() {
    var aside = document.getElementById('lt-sidebar');
    if (!aside) return;
    var curId = document.body.getAttribute('data-topic') || document.body.getAttribute('data-quiz') || '';
    var prog = LT.progress();
    var head = h('div', { class: 'sb-head' },
      h('div', { class: 'sb-brand' }, h('div', { class: 'logo' }),
        h('div', null, STR.brand, h('small', null, STR.brandSub))),
      h('div', { class: 'sb-filter' },
        h('span', { html: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' }),
        h('input', { type: 'search', placeholder: STR.filterPh, id: 'sb-q' }))
    );
    var scroll = h('div', { class: 'sb-scroll' });
    COURSE.modules.forEach(function (m) {
      var mod = h('div', { class: 'sb-mod' });
      mod.style.setProperty('--mh', m.hue);
      var doneN = m.topics.filter(function (tp) { return prog.topics[tp.id]; }).length;
      var headEl = h('div', { class: 'sb-mod-head' },
        h('span', { class: 'sb-mod-num' }, String(m.n)),
        h('span', { class: 'sb-mod-name' }, MName(m)),
        h('span', { class: 'sb-mod-prog' }, doneN + '/' + m.topics.length),
        h('span', { class: 'chev', html: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg>' })
      );
      headEl.addEventListener('click', function () { mod.classList.toggle('closed'); });
      mod.appendChild(headEl);
      var ul = h('ul', { class: 'sb-topics' });
      m.topics.forEach(function (tp) {
        var it = TOPICS.find(function (x) { return x.id === tp.id; });
        var li = h('li', { class: 'sb-topic' + (tp.id === curId ? ' active' : '') + (prog.topics[tp.id] ? ' is-done' : ''), 'data-search': (tp.t + ' ' + tp.tag + ' ' + (tp.t_en || '') + ' ' + (tp.tag_en || '')).toLowerCase() },
          h('span', { class: 'num' }, String(it.no).padStart(2, '0')),
          h('span', { class: 't' }, TT(tp)),
          h('span', { class: 'done' }));
        li.addEventListener('click', function () { location.href = url(tp.f); });
        ul.appendChild(li);
      });
      var qli = h('li', { class: 'sb-topic is-quiz' + (curId === 'quiz-m' + m.n ? ' active' : ''), 'data-search': ('模块 ' + m.n + ' 测验 quiz module ' + m.n).toLowerCase() },
        h('span', { class: 'num' }, '✦'),
        h('span', { class: 't' }, qName(m.n)),
        h('span', { class: 'done', style: { border: 'none' } }));
      qli.addEventListener('click', function () { location.href = url(m.quiz); });
      ul.appendChild(qli);
      mod.appendChild(ul);
      scroll.appendChild(mod);
    });
    var foot = h('div', { class: 'sb-foot' },
      h('a', { href: url('index.html') }, STR.home),
      h('a', { href: url('glossary/index.html') }, STR.glossary),
      h('span', { class: 'grow' }),
      h('a', { href: '#', title: STR.resetTitle, onclick: function (e) { e.preventDefault(); if (confirm(STR.resetConfirm)) { LT.store('v1', { topics: {} }); location.reload(); } } }, STR.reset)
    );
    aside.appendChild(head); aside.appendChild(scroll); aside.appendChild(foot);
    var q = document.getElementById('sb-q');
    q.addEventListener('input', function () {
      var kw = q.value.trim().toLowerCase();
      LT.$$('.sb-mod', scroll).forEach(function (mod) {
        var any = false;
        LT.$$('.sb-topic', mod).forEach(function (li) {
          var hit = !kw || (li.getAttribute('data-search') || '').indexOf(kw) >= 0 || li.textContent.toLowerCase().indexOf(kw) >= 0;
          li.style.display = hit ? '' : 'none'; if (hit) any = true;
        });
        mod.style.display = any ? '' : 'none';
        if (kw && any) mod.classList.remove('closed');
      });
    });
    var act = aside.querySelector('.sb-topic.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'center' });
  }

  /* ---------------- 外壳：顶栏 ---------------- */
  function buildTopbar() {
    var bar = document.getElementById('lt-topbar');
    if (!bar) return;
    var curId = document.body.getAttribute('data-topic') || document.body.getAttribute('data-quiz') || '';
    var item = ITEMS.find(function (x) { return x.id === curId; }) || TOPICS[0];
    var title = item.kind === 'quiz' ? (MName(item.m) + ' · ' + qName(item.m.n)) : itTitle(item);
    var pos = item.kind === 'quiz' ? STR.modOf(item.m.n) : (String(item.no).padStart(2, '0') + ' / 40');
    var menu = h('button', { class: 'tb-menu', title: STR.menuTitle }, '☰');
    menu.addEventListener('click', function () { document.documentElement.classList.toggle('sb-open'); });
    var posEl = h('span', { class: 'tb-pos' }, pos);
    var titleEl = h('span', { class: 'tb-title' }, title);
    var modTag = h('span', { class: 'tb-mod' }, 'M' + item.m.n + ' · ' + MName(item.m));
    var progWrap = h('span', { class: 'tb-prog' }, h('i'));
    progWrap.querySelector('i').style.width = (LT.doneCount() / TOPICS.length * 100) + '%';
    var doneBtn = null;
    if (item.kind === 'topic') {
      var isDone = LT.isDone(item.id);
      doneBtn = h('button', { class: 'tb-btn' + (isDone ? ' on' : '') }, isDone ? STR.done : STR.markDone);
      doneBtn.addEventListener('click', function () {
        var now = !LT.isDone(item.id);
        LT.setDone(item.id, now);
        doneBtn.className = 'tb-btn' + (now ? ' on' : '');
        doneBtn.textContent = now ? STR.done : STR.markDone;
        progWrap.querySelector('i').style.width = (LT.doneCount() / TOPICS.length * 100) + '%';
        LT.toast(now ? STR.toastDone : STR.toastUndone);
      });
    } else {
      doneBtn = h('span');
    }
    var langBtn = h('button', { class: 'tb-btn', title: STR.langTitle }, LANG === 'en' ? '🌐 中文' : '🌐 EN');
    langBtn.addEventListener('click', function () { location.href = LT.langSwitch(); });
    var themeBtn = h('button', { class: 'tb-btn', title: STR.themeTitle }, document.documentElement.dataset.theme === 'light' ? '🌙' : '☀️');
    themeBtn.addEventListener('click', function () {
      var isLight = document.documentElement.dataset.theme === 'light';
      document.documentElement.dataset.theme = isLight ? 'dark' : 'light';
      LT.store('theme', document.documentElement.dataset.theme);
      themeBtn.textContent = isLight ? '☀️' : '🌙';
    });
    bar.appendChild(menu); bar.appendChild(posEl); bar.appendChild(titleEl); bar.appendChild(modTag); bar.appendChild(progWrap); bar.appendChild(doneBtn); bar.appendChild(langBtn); bar.appendChild(themeBtn);
  }

  /* ---------------- 外壳：右栏目录 & 翻页器 ---------------- */
  function buildToc() {
    var toc = document.getElementById('lt-toc');
    var art = document.getElementById('lt-article');
    if (!toc || !art) return;
    var hs = LT.$$('h2', art).filter(function (x) { return !x.closest('.widget'); });
    if (!hs.length) { toc.style.display = 'none'; return; }
    var nav = h('nav');
    var cap = h('div', { class: 'toc-cap' }, STR.tocCap);
    var list = h('ul', { class: 'toc-list' });
    hs.forEach(function (hh, i) {
      if (!hh.id) hh.id = 'sec-' + (i + 1);
      var a = h('a', { href: '#' + hh.id }, hh.textContent);
      list.appendChild(h('li', null, a));
    });
    nav.appendChild(cap); nav.appendChild(list); toc.appendChild(nav);
    var links = LT.$$('a', list);
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-70px 0px -66% 0px', threshold: 0 });
    hs.forEach(function (hh) { obs.observe(hh); });
  }

  function buildPager() {
    var pg = document.getElementById('lt-pager');
    if (!pg) return;
    var curId = document.body.getAttribute('data-topic') || document.body.getAttribute('data-quiz') || '';
    var idx = ITEMS.findIndex(function (x) { return x.id === curId; });
    if (idx < 0) return;
    var prev = ITEMS[idx - 1], next = ITEMS[idx + 1];
    function card(it, dir) {
      if (!it) return h('span', { class: 'pg-empty' }, '·');
      var a = h('a', { class: 'pg-card ' + dir, href: url(it.file) },
        h('span', { class: 'k' }, dir === 'prev' ? STR.pagerPrev : STR.pagerNext),
        h('span', { class: 't' }, it.kind === 'quiz' ? qName(it.m.n) : (String(it.no).padStart(2, '0') + ' · ' + itTitle(it))));
      return a;
    }
    pg.appendChild(card(prev, 'prev')); pg.appendChild(card(next, 'next'));
  }

  /* ---------------- Toast & 其他 ---------------- */
  var toastEl = null, toastTimer = null;
  LT.toast = function (msg, ms) {
    if (!toastEl) { toastEl = h('div', { id: 'lt-toast' }); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2200);
  };

  function keyboardNav() {
    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var curId = document.body.getAttribute('data-topic') || document.body.getAttribute('data-quiz');
      if (!curId) return;
      var idx = ITEMS.findIndex(function (x) { return x.id === curId; });
      if (e.key === 'ArrowLeft' && idx > 0) location.href = url(ITEMS[idx - 1].file);
      if (e.key === 'ArrowRight' && idx >= 0 && idx < ITEMS.length - 1) location.href = url(ITEMS[idx + 1].file);
    });
  }

  function recordLast() {
    var curId = document.body.getAttribute('data-topic') || document.body.getAttribute('data-quiz');
    if (!curId) return;
    var it = ITEMS.find(function (x) { return x.id === curId; }) || {};
    var p = LT.progress(); p.last = curId; p.lastFile = it.file || ''; p.lastLang = LANG; LT.store('v1', p);
  }

  function suggestDone() {
    var curId = document.body.getAttribute('data-topic');
    if (!curId || LT.isDone(curId)) return;
    var fired = false;
    window.addEventListener('scroll', function () {
      if (fired) return;
      var nearBottom = window.scrollY + window.innerHeight > document.body.scrollHeight - 400;
      if (nearBottom) { fired = true; LT.toast(STR.suggestToast, 3200); }
    }, { passive: true });
  }

  function renderMath(el) {
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(el || document.body, {
          delimiters: [
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true }
          ],
          throwOnError: false
        });
      } catch (e) { ERRORS.push('KaTeX: ' + e.message); }
    }
  }
  LT.renderMath = renderMath;

  /* ---------------- 启动 ---------------- */
  function init() {
    // 主题（尽早应用，头部也有内联脚本兜底）
    var savedTheme = LT.store('theme');
    if (savedTheme === 'light') document.documentElement.dataset.theme = 'light';
    var isPlain = !!document.body.getAttribute('data-page');
    if (!isPlain) {
      buildSidebar(); buildTopbar(); buildToc(); buildPager();
      recordLast(); suggestDone(); keyboardNav();
    }
    flushWidgets();
    renderMath();
    if (ERRORS.length) reportErrors();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 供页面直接使用的别名 */
  LT.go = function (file) { location.href = url(file); };
})();
