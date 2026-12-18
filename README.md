# LLM Interactive Course

**English** | [简体中文](README.zh-CN.md)

From Transformers to Agents — 40 topics across 7 modules, covering the full LLM pipeline: **pretraining → alignment → inference → evaluation → applied**. Every core concept ships with a hands-on interactive widget: drag sliders, run the loop, watch what breaks.

> 🌐 Online: **[sxinyuhoo.github.io/llm-interactive-course](https://sxinyuhoo.github.io/llm-interactive-course/)** (Chinese) · **[/en/](https://sxinyuhoo.github.io/llm-interactive-course/en/)** (English)

## How to open

Double-click `index.html` (Chinese edition) or `en/index.html` (English edition) — or open them in any modern browser.
**No server, no build step, no network access required.** Everything (relative links, progress tracking, KaTeX math) works offline over `file://`.

## Structure

```
llm-interactive-course/
├── index.html            中文首页：course map + progress + continue learning
├── topics/               40 topic lessons (m1-01 … m7-05)
├── quizzes/              7 module quizzes (m1.html … m7.html)
├── glossary/index.html   Glossary, 180+ terms, searchable
├── en/                   English edition (mirror of the above)
│   ├── index.html
│   ├── topics/  quizzes/  glossary/
├── assets/
│   ├── course.css        Design system (dark/light, module hues)
│   ├── course.js         Course shell (sidebar / TOC / progress / i18n) + LT.* widget library
│   └── katex/            Bundled offline KaTeX (MIT, see LICENSE)
└── _build/               Authoring specs & QA tools (safe to ignore while reading)
    ├── COURSE_OUTLINE.md 40-topic content outline
    ├── CONVENTIONS.md    Page spec
    ├── WIDGETS.md        Interactive widget guide
    ├── I18N.md           English translation spec
    └── tools/            qc.mjs / qc_render.mjs / scan_escapes.js / check_links.mjs
```

## Features

- **Sidebar navigation**: 7 modules × 40 topics + quizzes, filterable; completed items get a check.
- **Progress tracking**: “Mark done” button; quiz best scores; stored in localStorage (nothing leaves your device). Progress is shared between the Chinese and English editions.
- **Bilingual**: 中文 at the root, English under `/en/`; the 🌐 button in the top bar switches editions on the same page.
- **Keyboard**: ← / → move between lessons. Theme toggle for dark / light.
- **Deterministic demos**: all randomized widgets use fixed seeds — results are identical on every visit, so notes stay reproducible.

## QA tools (for maintenance)

```bash
cd llm-interactive-course
node _build/tools/qc.mjs all          # static: inline-script syntax / structure / widget mounts / assets
node _build/tools/qc_render.mjs all   # dynamic: headless-Edge render, widget-ready counts, errors
node _build/tools/scan_escapes.js topics/*.html   # KaTeX backslash check in JS strings
node _build/tools/check_links.mjs     # full-site links & course-map consistency (both editions)
```

## Deploy on GitHub Pages

This repo is a zero-build static site:

1. Push to `main` (the root ships `.nojekyll`, so `_build/` etc. are served as-is).
2. Repo **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
3. Live in ~1 minute at `https://<user>.github.io/<repo>/`.

Every push to `main` redeploys automatically. The zip (`llm-interactive-course.zip`) can also be dragged into Netlify / Cloudflare Pages with no build command.

## Sources & licensing

- This is an **original, independently built bilingual study course**: its topic list and module structure follow the public curriculum outline of logitspace.com (whose free Module 1 served as the structural benchmark), but **all prose, diagrams and interactive widgets are original work** — not a copy or translation of that site.
- Topics covered are standard public technical literature (papers, open model reports, engineering blogs).
- Math rendering uses bundled KaTeX (MIT License, Copyright KaTeX contributors — see `assets/katex/LICENSE`).
- Code and content are released under the MIT License (see `LICENSE`).

## Suggested learning paths

1. **Sequential**: Module 1 → 2 → 3 → 4 → 5 → 6 → 7 (~40 stops).
2. **RL background**: jump to Module 3 (alignment & RLHF).
3. **Serving only**: Module 4 (inference & deployment) + Module 5 (evaluation).
4. **App builders**: Module 7 (RAG / agents / prompt injection) + the decoding part of Module 4.
