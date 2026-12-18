# 交互组件开发指南（WIDGETS.md）

> 课程所有交互都由页面内联脚本 + `assets/course.js` 暴露的 `LT.*` 工具库实现。
> 原则：**纯原生 JS、零依赖、离线可用（file://）、确定性可复现（随机必须有种子）**。
> 每个组件都必须是"能动手玩、玩出洞察"的——不是为了动而动，而是让读者通过操作**看见机制**。

## 0. 组件骨架（必须遵守）

```html
<div class="widget" id="w1">
  <div class="w-head"><span class="w-label">交互 · 组件名</span><span class="w-note">操作提示</span></div>
  <div class="w-body"></div>
  <div class="w-foot">这个组件想让你看见什么：……（一句话「怎么读」）</div>
</div>
```
```js
LT.widget('w1', function (root) {
  var body = root.querySelector('.w-body');
  // ……构建控件与绘图，全部 append 到 body
});
```
- 组件 id 用 `w1`、`w2`……（页面内唯一；不要与 topic id 冲突）。
- `LT.widget(id, fn)` 会自动 try/catch：组件报错不会拖垮页面，但会被质检工具抓到——**必须修到 0 错误**。
- 长内容用 `root.querySelector('.w-body')` 作为容器；`w-head`/`w-foot` 交给 HTML 写死即可。
- 所有代码写在页面末尾自己的 `<script>` 里（在 `course.js` 之后），不要新建 js 文件。

## 1. 常用控件

```js
// 滑块（返回值对象：.value() 取值, .set(v) 程序赋值, .el 插到 body）
var s = LT.range({ label: '温度 T', min: 0.1, max: 2, step: 0.05, value: 1,
  fmt: function (v) { return v.toFixed(2); },
  oninput: function (v) { redraw(); } });
body.appendChild(s.el);

// 分段控件（单选按钮组）
var seg = LT.seg(['因果掩码开', '关'], { onchange: function (v, i) { mode = i; redraw(); } });
body.appendChild(seg.el);
seg.index(); // 当前索引

// 按钮
var btn = LT.btn('重新采样', function () { sample(); }, { kind: 'primary' });   // kind: primary/ghost; sm: 小号
body.appendChild(btn);

// token 芯片行（分词/采样的可视化）
LT.chips(body, [
  { text: '编码', cls: 'tok-word' },        // 词
  { text: '##ing', cls: 'tok-sub' },        // 子词
  { text: '42', cls: 'tok-num' },           // 数字
  { text: '，', cls: 'tok-punct' },         // 标点
  { text: '<eos>', cls: 'tok-spec' },       // 特殊
  { text: '旧', cls: 'tok-word', dim: true },  // 变暗
  { text: '新', cls: 'tok-cyan tok-new' }   // 高亮脉冲：加 hl: true
]);

// 图例
LT.legend(body, [{ color: '#8b93ff', label: 'query' }, { color: '#34d399', label: 'key' }]);
```

## 2. canvas 图表（LT.chart）——滑块驱动的"活的图"

```js
var ch = LT.chart(body, { h: 230, xr: [0, 1], yr: [0, 1], xlabel: '概率', ylabel: 'token' });
function draw() {
  ch.clear();
  ch.axes();                             // 网格 + 坐标轴（自动读主题色）
  ch.line([[0, 0], [.5, .5], [1, 1]], { color: LT.C.cyan, width: 2, dash: [4, 3] });
  ch.area([[0, 0], [1, 1]], { color: LT.C.blue, alpha: .15 });
  ch.bars([{ x0: 0.1, x1: 0.3, v: .7, color: LT.C.amber }, { x0: 0.5, x1: 0.7, v: .4 }]);
  ch.dot(.5, .5, { color: LT.C.red, r: 5, ring: '#fff' });
  ch.hline(.5, { dash: [4, 4], label: '均值' });
  ch.vline(.8, { label: '阈值' });
  ch.text(.05, .95, 'softmax', { color: LT.C.green });
}
ch.setRedraw(draw);   // 首次绘制 + 随容器宽度自适应重绘（resize 时自动调用）
```
坐标全部用**数据坐标**，`LT.chart` 负责换算；`ch.X(v)/ch.Y(v)` 可把数据坐标转像素。
颜色一律 `LT.C.*`（blue/cyan/green/amber/red/violet/pink/sky/lime/orange/slate）。

常见图种：
- **折线/曲线**：`ch.line(pts, {color, width, dash, alpha})`
- **柱状**：`ch.bars([{x0, x1, v, color?}])`
- **散点**：`ch.dot(x, y, {r, color, ring})`
- **参考线**：`ch.hline(y)` / `ch.vline(x)`

## 3. 热力矩阵（LT.makeGrid）——注意力掩码/混淆矩阵那类

```js
var g = LT.makeGrid(body, { r: 8, c: 8, rowLab: labels, colLab: labels });
// 全部点亮：
for (var i = 0; i < 8; i++) for (var j = 0; j <= i; j++) g.set(i, j, 'on');   // 因果
// 权重浓度：用内联样式表达深浅（rgba 透明度）
var cell = g.cells[2][3];
cell.style.background = 'color-mix(in srgb, #8b93ff ' + Math.round(alpha * 100) + '%, transparent)';
// 悬停交互：给 cell 加 mouseenter（越过行/列高亮自行实现）
g.cells[i][j].addEventListener('mouseenter', function () { highlightRow(i); });
```
`g.cells[i][j]` 是 DOM 节点，可随意加事件、title、样式。

## 4. 步进器（LT.stepper）——把"过程"拆成可以一步步走的时间线

```js
LT.stepper('w2', {
  title: '前向传播：一次前向里发生了什么',
  steps: [
    { label: '① 输入', html: '<p>词元先变成向量……</p>' },
    { label: '② QKV 投影', render: function (stage) {
        // render 版：可以画 canvas、放动态表格
        stage.innerHTML = '<p>用三个矩阵分别投影……</p>';
        var tb = document.createElement('table'); tb.className = 'tbl';
        stage.appendChild(tb);
      }},
    { label: '③ 注意力', html: '……' }
  ]
});
```
- 每个 step 给 `html`（字符串）或 `render(stage)`（函数，自己构建 DOM）。
- 组件自带：上一步 / 下一步 / 自动播放 / 圆点跳转。

## 5. 测验（LT.quiz）——每个主题页末尾必放

```html
<div class="quiz" id="q1">
  <div class="w-head"><span class="w-label">自测 · 3 题</span></div>
  <div class="w-body"></div>
</div>
```
```js
LT.quiz('q1', { questions: [
  { q: '为什么注意力要除以 √d_k？', opts: ['为了好看', '防止点积过大导致 softmax 梯度消失', '为了省算力'], a: 1,
    why: '点积的方差随维度 d 增长，除以 √d_k 把方差拉回 1 附近，避免 softmax 饱和。' },
  // ……2-4 题，qa 用「为什么 / 哪个 / 接下来会怎样」式提问，选择题为主
]});
```
解析（why）要讲"为什么"，而不是重复答案。历史最佳自动存本机。

## 6. 翻卡（LT.flip）——术语卡 / 变体对照

```js
LT.flip('w3', [
  { f: 'MHA', b: '每个头都有独立的 Q/K/V——KV cache 最大，效果上限高。' },
  { f: 'GQA', b: '多个 query 头共享一组 K/V——KV cache 大幅缩小，现在是主流默认。' }
]);
```

## 7. 可复现随机（必须）

```js
var rnd = LT.rng(2026);            // 固定种子
var x = rnd();                     // [0,1)
var g = LT.gauss(rnd);             // 标准正态
var probs = LT.softmax(logits, T); // softmax（带温度）
```
**任何"随机"演示都必须用 LT.rng(固定种子)**，禁止 Math.random()——读者每次打开看到的数字要一致，讲解才能对得上。

## 8. 纯 DOM 数据展示（不画 canvas 时的首选）

```html
<div class="hbars">                     <!-- 水平条：显存/参数量/负载 -->
  <div class="hb"><span>策略模型 π</span><i style="width:62%"></i><b>2.8 GB</b></div>
</div>
<div class="vbars">                     <!-- 垂直条：概率分布 -->
  <div class="vb" style="--h:70%"><i style="height:70%"></i><span>cat</span></div>
</div>
```
垂直条通过 JS 更新 `i.style.height` 与 class（`hot` 高亮选中项、`pick` 表示被采样）。
表格统一 `class="tbl"`；表内数字列加 `class="num"`。

## 9. 数学公式（KaTeX，本地离线）

- 行内：`\( p_i = \dfrac{e^{z_i}}{\sum_j e^{z_j}} \)`
- 独立成行：`\[ \mathcal{L}_{\text{clip}} = \min\bigl(r_t A_t,\ \mathrm{clip}(r_t, 1-\epsilon, 1+\epsilon)\,A_t\bigr) \]`
- 用反斜杠括号 **不要用 $**（中文文本里 $ 太常见）。
- **⚠ 在 JS 字符串里写公式必须双反斜杠**：JS 会把 `\(` 里的反斜杠吃掉，所以要写成 `'\\( \\sqrt{d} \\)'`（运行时才等于 `\( \sqrt{d} \)`）。写完跑 `node _build/tools/scan_escapes.js 你的文件.html`，输出应为「共 0 处」。
- 公式必须与周围公式风格一致：向量粗体 `\mathbf{q}`、矩阵大写、期望 `\mathbb{E}`。

## 10. 讲故事的组件（高价值，鼓励多写）

- **对照实验**：把"普通问法 vs 高手问法"、"PPO vs DPO"做成并排/切换对照（`grid2` 两栏 + 高亮差异）。
- **失败画廊**：列出 3-4 个真实失败案例卡片（`cardgrid`），点开看解释（`details.reveal`）。
- **分支剧游**：给情境 + 2-3 个选择按钮，选错展示后果并可重来（适合智能体、安全、诊断类主题）。
- **预测-验证**：先问"你猜会怎样"，读者点了按钮才显示真实结果（`details` 或 button+rank reveal）。
- **旋钮一点通**：每个主题至少一个"调一个参数、立刻看见后果"的滑块实验。

## 11. 反模式（禁止）

- ❌ `Math.random()`（不可复现） ❌ `fetch`/`XMLHttpRequest`（file:// 会被拦） ❌ `<script type="module">`（CORS 拦截）
- ❌ 引外部 CDN/图片/字体 ❌ 巨型内联 base64 ❌ `alert()`/`prompt()`（破坏沉浸感；用 `LT.toast(msg)`）
- ❌ 性能陷阱：滑块 oninput 里做 O(1e6) 循环（先降采样/缓存）
- ❌ 只做"装饰性动画"，没有可操作信息量的组件

## 12. 可用 CSS 类速查

| 用途 | 类名 |
|---|---|
| 提示卡 | `.co .co-intuition / co-analogy / co-math / co-prod / co-pitfall / co-warn / co-note / co-idea`（内配 `.co-tag` 标签） |
| 折叠揭示 | `<details class="reveal"><summary>先猜一猜…</summary>…</details>` |
| 术语悬停 | `<span class="term" title="解释">术语</span>` |
| 卡片网格 | `.cardgrid > .card(h4+p)` |
| 两栏对照 | `.grid2` |
| 要点回顾 | `.recap`（h3 + ul） |
| 表格 | `table.tbl`（数字列 `.num`） |
| 药丸标签 | `.pill` |
| 高亮/标记 | `.hl`（模块色）`<mark>`（强调底色） |
| 组件内部行 | `.flexrow` `.muted` `.small` `.mono` `.center` |

字号、颜色一律走 CSS 变量（`var(--text-2)` 等），**页面里不要写死颜色**（canvas 用 `LT.C.*` 与 `LT.cssvar()`）。
