# LLM 全景互动课程

[**English**](README.md) | 简体中文

从 Transformer 到智能体——40 个主题、7 个模块，覆盖大模型 **训练 → 对齐 → 推理 → 评测 → 应用** 的完整链路。
每个核心概念都配一个**能上手玩的可视化实验**：拖滑块、跑训练、踩坑、看后果。

> 🌐 在线访问：**[sxinyuhoo.github.io/llm-interactive-course](https://sxinyuhoo.github.io/llm-interactive-course/)**（中文）· **[/en/](https://sxinyuhoo.github.io/llm-interactive-course/en/)**（English）

## 打开方式

双击 `index.html`（中文版）或 `en/index.html`（英文版），或在浏览器里打开。
**不需要服务器、不需要构建、不需要联网**：相对链接、localStorage 学习进度、KaTeX 公式全部离线可用。

## 目录结构

```
llm-interactive-course/
├── index.html            中文首页：课程地图 + 进度总览 + 继续上次学习
├── topics/               40 个主题页（m1-01 … m7-05）
├── quizzes/              7 个模块测验页（m1.html … m7.html）
├── glossary/index.html   术语表（180+ 条，可搜索）
├── en/                   英文版镜像
│   ├── index.html
│   ├── topics/  quizzes/  glossary/
├── assets/
│   ├── course.css        全站样式（深色/浅色主题、模块色相）
│   ├── course.js         课程外壳（侧栏/目录/进度/多语言）+ LT.* 交互组件库
│   └── katex/            离线 KaTeX（MIT 许可，见 LICENSE）
└── _build/               写作规范与质检工具（维护用，阅读可忽略）
    ├── COURSE_OUTLINE.md 40 主题内容大纲
    ├── CONVENTIONS.md    页面规范
    ├── WIDGETS.md        交互组件开发指南
    ├── I18N.md           英文翻译规范
    └── tools/            qc.mjs / qc_render.mjs / scan_escapes.js / check_links.mjs
```

## 交互与学习功能

- **侧栏导航**：7 模块 × 40 主题 + 测验，支持过滤；完成项打勾。
- **学习进度**：右上角「标记完成」；测验最佳成绩；均存本机 localStorage（不上传任何数据），中英文版进度互通。
- **多语言**：中文为默认站，英文镜像在 `/en/`；顶栏 🌐 按钮可在同一页面直接切换语言版本。
- **键盘操作**：← / → 切换上一节 / 下一节；右上角 ☀️/🌙 切换深浅主题。
- **固定种子的实验**：所有随机演示使用固定随机种子，每次打开结果一致，便于笔记复盘。

## 自检工具（维护用）

```bash
cd llm-interactive-course
node _build/tools/qc.mjs all          # 静态质检：脚本语法 / 结构 / 组件挂载 / 资源（含英文站）
node _build/tools/qc_render.mjs all   # 动态质检：Edge 无头渲染，组件就绪数与报错（含英文站）
node _build/tools/scan_escapes.js topics/*.html   # JS 字符串里 KaTeX 反斜杠抽查
node _build/tools/check_links.mjs     # 全站链接与课程地图一致性（中英双站镜像）
```

## 在线访问（GitHub Pages）

本仓库可直接作为静态站发布，零构建：

1. 推送代码到 `main` 分支（根目录已备 `.nojekyll`，关闭 Jekyll 处理，保证 `_build/` 等目录原样发布）。
2. 仓库 **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**。
3. 约 1 分钟后站点上线：`https://<账号名>.github.io/<仓库名>/`（中文版为根目录，英文版在 `/en/`）。

之后每次推送 `main` 自动重新部署。也可以把 `llm-interactive-course.zip` 整包拖给 Netlify / Cloudflare Pages 等静态托管，无需任何构建命令。

## 内容来源与版权说明

- 本课程是一份**原创的中英双语学习材料**：主题清单与模块划分参考了 logitspace.com 公开的课程大纲（其 Module 1 免费部分作为结构参考），但**全部正文、图示与交互组件均为原创实现**，不是该网站的复制或翻译。
- 涉及的知识点均为公开技术文献内容（原始论文、开源模型技术报告、工程博客等）。
- 数学渲染使用本地内置的 KaTeX（MIT License，Copyright KaTeX contributors，见 `assets/katex/LICENSE`）。
- 代码与内容以 MIT 许可证开源（见 `LICENSE`）。

## 建议学习路径

1. **系统路径**：模块 1 → 2 → 3 → 4 → 5 → 6 → 7，顺序推进（约 40 站）。
2. **有 RL 基础**：直接跳模块 3（对齐与 RLHF）。
3. **只关心部署**：模块 4（推理与部署）+ 模块 5（评测）。
4. **应用开发向**：模块 7（RAG / 智能体 / 提示注入）+ 模块 4 的解码部分。
