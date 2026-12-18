# 页面规范（CONVENTIONS.md）

> 每一个主题页都按本规范写。目标是：**中文原创、生动易懂、可动手、有沉浸感**——
> 读者合上页面时，应该带着"我亲手调过、亲眼见过"的机制理解，而不是读过一段百科。

## 1. 页面骨架（复制此模板）

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>【主题名】 · LLM 全景互动课程</title>
<script>try{if(localStorage.getItem('lt.theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
<link rel="stylesheet" href="../assets/katex/katex.min.css">
<link rel="stylesheet" href="../assets/course.css">
</head>
<body data-topic="mX-XX" data-module="X">
<div class="lt-shell">
  <aside class="lt-sidebar" id="lt-sidebar"></aside>
  <div class="lt-sidebar-scrim" id="lt-scrim"></div>
  <main class="lt-main">
    <header class="lt-topbar" id="lt-topbar"></header>
    <div class="lt-body">
      <article class="lt-article" id="lt-article">

        <!-- ① Hero 引导卡（固定结构） -->
        <div class="hero">
          <div class="hero-band">
            <div class="hero-kicker">模块 X · 【模块名】 · 第 XX 课</div>
            <h1>【中文主题名】</h1>
            <div class="hero-sub">【一句话：这一课解决什么问题】</div>
            <div class="hero-en">【English】· 对应自测下方</div>
          </div>
          <div class="hero-body">
            <div class="co co-intuition"><span class="co-tag">一句话直觉</span><p>……</p></div>
            <div class="co co-note"><span class="co-tag">前置知识</span><p>……（指向本课程内某课更好）</p></div>
            <div class="co co-analogy"><span class="co-tag">打个比方</span><p>……</p></div>
          </div>
        </div>

        <!-- ② 正文小节（≥5 个 h2；组件穿插其间） -->
        <h2>……</h2>
        <p>……</p>

        <!-- ③ 生产实践（必放，h2） -->
        <h2>生产实践：真实团队怎么做</h2>
        <p>……</p>

        <!-- ④ 要点回顾（必放） -->
        <div class="recap">
          <h3>要点回顾</h3>
          <ul><li>……</li></ul>
        </div>

        <!-- ⑤ 自测（必放，2-4 题） -->
        <div class="quiz" id="q1">
          <div class="w-head"><span class="w-label">自测 · 3 题</span></div>
          <div class="w-body"></div>
        </div>

      </article>
      <aside class="lt-toc" id="lt-toc"></aside>
    </div>
    <nav class="lt-pager" id="lt-pager"></nav>
  </main>
</div>
<script src="../assets/katex/katex.min.js"></script>
<script src="../assets/katex/auto-render.min.js"></script>
<script src="../assets/course.js"></script>
<script>
/* 本页组件（每个主题页 ≥3 个组件，见 WIDGETS.md） */
LT.widget('w1', function (root) { /* ... */ });
LT.quiz('q1', { questions: [ /* ... */ ] });
</script>
</body>
</html>
```

- 侧栏 / 顶栏 / 目录 / 翻页器 / 进度 **全部由 course.js 自动生成**，页面只负责 `<article>` 里的内容 + 末尾脚本。
- `data-topic` 是本页主题 id（见 COURSE_OUTLINE.md），`data-module` 是模块号。
- 少用 `h3`，不用 `h4` 以下（除组件内与 `.card` 内）。

## 2. 内容质量要求（每页硬性标准）

1. **≥5 个 h2 小节**，其中必须包含「生产实践」（标题可用具体的，如「生产实践：一个 RLHF 团队的日常」）。
2. **≥3 个交互组件**，且至少一个是"调参数→看机制"的滑块/开关实验。组件必须服务讲解，位置紧跟它解释的那段话。
3. **≥1 处「先猜一猜」** `<details class="reveal">`：先用问题勾住读者，再揭晓（放反直觉的点）。
4. **≥4 个 co- 提示卡**（直觉/类比/坑/实践…混合使用），别整页都是同一种。
5. **要点回顾** 4-7 条，每条一句话，可当复习卡片用。
6. **自测** 2-4 题：问"为什么/哪个会怎样/接下来会发生什么"，解析必须讲原理。
7. 篇幅：正文 **2500-4500 中文字**（不含组件内文字），信息密度高于百科，低于论文。

## 3. 写作风格（用户明确偏好）

- **白话进标题、进开头**。先给图景和直觉，再上公式；公式只写在需要精确的地方，配一句读法。
- 术语首现给中英对照 + 一句白话：「**因果掩码（causal mask）**：位置 t 只能看 t 及之前，像把未来那一半用贴纸盖住。」
- 用类比，但类比要**准确且短**（"像点名时只允许前面的人回头看你"）。
- 讲"为什么"：为什么这么设计、为什么有效、为什么当时会踩坑。机制要讲到"可推演"的程度。
- 数字要么给出处口径（"Chinchilla 结论：约 20 token/参数"），要么标注"示意/量级"。**不编造精确数字**。
- 中文引号用「」，中英混排加空格（`训练 LLM 时`），代码/术语用 `<code>`。
- 禁止：营销腔、"众所周知"、空话过渡段、堆术语吓人、把简单事写玄。

## 4. 组件与公式

- 组件写法严格按 `_build/WIDGETS.md`（骨架、控件、seed 随机、反模式清单）。
- 公式用 KaTeX：行内 `\( \)`，成行 `\[ \]`；不用 `$`。
- 每个组件：`w-head` 里的 `w-note` 写操作提示（如"拖动滑块 · 固定种子可复现"）；`w-foot` 写一句"怎么读"。

## 5. 视觉与主题

- 颜色只用 CSS 变量与 `LT.C.*`；不写死 hex（例外：组件内语义色可用 LT.C）。
- 模块色相由 `data-module` 自动决定，不要再设。
- 除 `<code>`/公式外不用 HTML 标签做样式效果（不要 `<b>` 当样式用、不要内联 style 配色——布局微调除外）。

## 6. 交付与自检流程（必须执行）

写完页面后，依次运行：

```bash
cd llm-interactive-course          # 在课程目录（或其上级）执行
node _build/tools/qc.mjs topics/你的文件.html     # 静态：语法/结构/组件挂载/资源
node _build/tools/qc_render.mjs topics/你的文件.html   # 动态：Edge 无头渲染，组件就绪数、报错
```

两个工具都必须全绿（✓ 且无 issues）才算完成。常见修复：
- "组件 #w1 未在脚本中挂载" → 脚本里是 `LT.widget('w1', ...)` 吗？引号/拼写核对。
- "内联脚本语法错误" → 看 node --check 报错行号；中文引号别混进代码。
- "资源不存在" → 相对路径 `../assets/...` 写错。
- 渲染 ready≠注册 → 某个组件抛异常，看 data-lt-errors 报错信息修。

## 6.5 多语言（双语架构）

本课程为双语：**中文站=根目录（默认），英文镜像=`en/` 同结构**（en/index.html、en/topics/、en/quizzes/、en/glossary/；assets/ 两站共享）。
新增/修改任何主题页或测验页时，**必须同时产出中英两版**（英文翻译规范：`_build/I18N.md`），并保证 `node _build/tools/qc.mjs all` 双站全绿。

## 7. 禁止事项

- 不修改 `assets/course.js`、`assets/course.css`、`_build/` 下任何文件、其他主题页（有需要写在报告里）。
- 不引入任何外部依赖/网络请求/图片文件；图表全部用 canvas/DOM 现场画。
- 不复制参考文本的原文；页面不出现参考站点品牌名（首页「关于」的出处声明除外——那里如实标注「主题结构参考其公开大纲」）。
- 不删文件（想调整命名先报告）。

## 8. 报告格式（写完后回传）

```
文件: topics/mX-XX-*.html
主题: 【名】  组件: w1(名称/类型) w2 ... 共 N 个
自检: qc.mjs ✓   qc_render.mjs ready=N/N errors=[]
内容自查: h2 数 / 生产实践✓ / 回顾✓ / 自测N题 / 先猜一猜N处
疑点: （不确定的技术表述、需要人工核验的数字……）
```
