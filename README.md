<div align="center">

<img src="app/icon.svg" width="72" alt="CodeConvert Pro icon" />

# CodeConvert Pro

**Free, self-hosted AI code converter, JavaScript deobfuscator, code explainer and beautifier.**

[Project website](https://sunilmehra21.github.io/codeconvert-pro/) · [Installation](#-quick-start) · [MIT License](LICENSE)  
No account. No limits. Bring your own API key.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-brightgreen)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/Sunilmehra21/codeconvert-pro?label=release)](https://github.com/Sunilmehra21/codeconvert-pro/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Sunilmehra21/codeconvert-pro/total?label=downloads)](https://github.com/Sunilmehra21/codeconvert-pro/releases)

[![⚡ Offline Decode](https://img.shields.io/badge/%E2%9A%A1_Offline_Decode-374151)](#%E2%9C%A8-what-is-this)
[![🌐 25+ Languages](https://img.shields.io/badge/%F0%9F%8C%90_25%2B_Languages-374151)](#-key-features)
[![🦙 Works with Ollama](https://img.shields.io/badge/%F0%9F%A6%99_Works_with_Ollama-374151)](#-add-your-first-ai-provider)
[![🔑 BYOK & Local History](https://img.shields.io/badge/%F0%9F%94%91_BYOK_%26_Local_History-374151)](#-key-features)
[![📜 MIT Licensed](https://img.shields.io/badge/%F0%9F%93%9C_MIT_Licensed-374151)](LICENSE)
[![⚡ Streaming Responses](https://img.shields.io/badge/%E2%9A%A1_Streaming_Responses-374151)](#-key-features)
[![🎨 Syntax Highlighting](https://img.shields.io/badge/%F0%9F%8E%A8_Syntax_Highlighting-374151)](#-key-features)
[![🌙 Dark Mode Included](https://img.shields.io/badge/%F0%9F%8C%99_Dark_Mode_Included-374151)](#-key-features)

[![⭐ Star this repo](https://img.shields.io/github/stars/Sunilmehra21/codeconvert-pro?style=social&label=%E2%AD%90%20Star)](https://github.com/Sunilmehra21/codeconvert-pro/stargazers)
[![🍴 Fork it](https://img.shields.io/badge/%F0%9F%8D%B4_Fork_it-374151)](https://github.com/Sunilmehra21/codeconvert-pro/fork)
[![🚀 Clone & Run](https://img.shields.io/badge/%F0%9F%9A%80_Clone_%26_Run-374151)](#-quick-start)
[![📦 Repo Stats](https://img.shields.io/badge/%F0%9F%93%A6_Repo_Stats-374151)](#-repo-stats--traffic)
[![🐛 Report an Issue](https://img.shields.io/badge/%F0%9F%90%9B_Report_an_Issue-374151)](https://github.com/Sunilmehra21/codeconvert-pro/issues)

</div>

---

## 📦 Repo Stats & Traffic

GitHub does **not** expose download/clone counts through public badges — the numbers live on the repo's **Graphs → Traffic** page (visible to the repo owner):

| What you want | Where to see it |
|---------------|-----------------|
| ⭐ **Total stars** | Live social badge below + [stargazers page](https://github.com/Sunilmehra21/codeconvert-pro/stargazers) |
| 🍴 **Forks** | Live social badge below + [fork network](https://github.com/Sunilmehra21/codeconvert-pro/network/members) |
| 👀 **Watchers** | Live social badge below |
| 📥 **Total clones & downloads** (last 14 days) | **[Graphs → Traffic](https://github.com/Sunilmehra21/codeconvert-pro/graphs/traffic)** — shows unique visitors, git clones, and downloads of the ZIP from the Code button |
| 📦 **Release asset downloads** | [Releases page](https://github.com/Sunilmehra21/codeconvert-pro/releases) — if you publish releases, each asset gets a download counter |

[![GitHub stars](https://img.shields.io/github/stars/Sunilmehra21/codeconvert-pro?style=social)](https://github.com/Sunilmehra21/codeconvert-pro/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Sunilmehra21/codeconvert-pro?style=social)](https://github.com/Sunilmehra21/codeconvert-pro/network/members)
[![GitHub watchers](https://img.shields.io/github/watchers/Sunilmehra21/codeconvert-pro?style=social)](https://github.com/Sunilmehra21/codeconvert-pro/watchers)
[![GitHub issues](https://img.shields.io/github/issues/Sunilmehra21/codeconvert-pro)](https://github.com/Sunilmehra21/codeconvert-pro/issues)
[![GitHub last commit](https://img.shields.io/github/last-commit/Sunilmehra21/codeconvert-pro)](https://github.com/Sunilmehra21/codeconvert-pro/commits/main)

---

## ✨ What is this?

CodeConvert Pro is a **free, MIT-licensed, self-hosted developer tool** for converting source code between 25+ programming languages, decoding obfuscated JavaScript, explaining unfamiliar code, adding comments and formatting source files. It supports local AI models and bring-your-own-key cloud providers. Decode and beautify run locally without an AI service.

Choose from six modes:

| Mode | What it does | AI? |
|------|-------------|-----|
| 🔓 **Decode** | Unpacks fully-obfuscated JS locally via [synchrony](https://github.com/relative/synchrony) — string arrays, control-flow flattening, hex/unicode escapes | **No** (offline) |
| 🤖 **Deobfuscate & Rename** | AI renames every minified `_0x1a2b` identifier into something readable, behavior-preserving | Yes |
| 🔄 **Convert Language** | Translates code between 25+ languages | Yes |
| 📖 **Explain Code** | Step-by-step Markdown walkthrough of what code does | Yes |
| 💬 **Add Comments** | Documents code in-place without changing logic | Yes |
| 🎨 **Beautify** | Formats JS/TS/JSON/CSS/HTML/YAML with Prettier — no network | **No** (offline) |

---

## 🚀 Key Features

- **Zero account required** — your API key goes directly to the provider, nothing is proxied through a third-party server.
- **Bring any AI model** — OpenAI, Anthropic, Google Gemini, OpenRouter, Groq, Together AI, **Ollama** (local, 100 % offline), LM Studio, or any OpenAI-compatible endpoint.
- **Streaming output** — results appear token-by-token as the model generates them.
- **Continue** button — pick up a cut-off response right where it stopped.
- **Reuse context** — keeps renamed identifiers consistent across large files processed in chunks.
- **Local history** — last 50 operations stored in your browser; one-click restore.
- **Light / dark theme** — instant toggle, preference remembered.
- **Syntax-highlighted editors** — CodeMirror 6 with per-language highlighting.
- **Export / import providers** — back up and share your provider config as JSON.

---

## 🖥️ Screenshots

> *Light mode — Convert tab*

<img width="1916" height="865" alt="image" src="https://github.com/user-attachments/assets/bce0069c-3aac-44f4-94f4-2f105661c9b6" />



---

## ⚡ Quick Start

### 1. Prerequisites

- **Node.js 18.18+** (LTS 20 recommended)

```bash
node --version   # should be ≥ 18.18
```

### 2. Clone & install

```bash
git clone https://github.com/Sunilmehra21/codeconvert-pro.git
cd codeconvert-pro
npm install
```

### 3. Run

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** — that's it.

> For a production build: `npm run build && npm run start`

---

## 🔑 Add your first AI provider

1. Click the **gear icon** (top-right) → **Add provider**.
2. Pick a template from the list:

| Provider | Notes |
|----------|-------|
| **OpenAI** | Paste your `sk-…` key, confirm model (e.g. `gpt-4o`) |
| **Anthropic** | Paste your `sk-ant-…` key, use `claude-3-5-sonnet-20241022` |
| **Google Gemini** | Paste your Gemini API key |
| **OpenRouter** | One key → access hundreds of models including free tiers |
| **Groq / Together** | Fast inference, generous free tiers |
| **Ollama** | 100 % offline. [Install Ollama](https://ollama.com), then: `ollama pull qwen2.5-coder:7b` |
| **LM Studio** | Start its local server, use the template as-is |
| **Custom** | Any OpenAI-compatible endpoint (vLLM, LocalAI, text-gen-webui…) |

3. Click **Fetch models** to load the provider's model list, then **Test connection** to verify everything works.
4. Set it **Active** and close Settings.

> **Tip for deobfuscation:** Use a strong model (`gpt-4o`, `claude-3-5-sonnet`, or `qwen2.5-coder:32b`) and keep **temperature at 0.1–0.3** for deterministic renames.

---

## 🛠️ Recommended Deobfuscation Workflow

```
1.  Paste obfuscated JS  →  Decode tab  →  run (local, no AI)
2.  Click "Send to input"  →  switch to Deobfuscate tab
3.  Run  →  AI renames all identifiers meaningfully
4.  Large file?  →  enable "Reuse last result as context"
                     for consistent naming across chunks
5.  Response cut off?  →  click Continue to resume
```

---

## 🏗️ Architecture

```
Browser  (Next.js App Router + React 19 + Tailwind)
  │
  ├── Decode / Beautify ──► Node.js (synchrony / Prettier)   [offline]
  │
  └── AI modes ──► POST /api/convert
                        │
                        ▼
               OpenAI / Anthropic / Gemini / Ollama …
                        │  (streaming response)
                        ▼
               Live token stream → output editor
```

### Key files

| Path | Purpose |
|------|---------|
| `app/page.tsx` | Main UI, all state, streaming client |
| `app/api/convert/route.ts` | Streaming AI proxy |
| `app/api/decode/route.ts` | Local synchrony full-decode |
| `app/api/beautify/route.ts` | Local Prettier formatter |
| `app/api/models/route.ts` | List a provider's available models |
| `app/api/test/route.ts` | Provider connectivity / auth check |
| `app/api/config/route.ts` | Read/write `data/settings.json` |
| `lib/providers.ts` | Per-provider streaming + model listing |
| `lib/prompts.ts` | System prompts (deobfuscation, continuation…) |
| `lib/storage.ts` | localStorage + server-file settings sync |
| `lib/defaults.ts` | Provider quick-start templates |
| `lib/languages.ts` | Language list + CodeMirror highlight map |
| `components/` | CodeEditor, SettingsModal, HistoryPanel, Icons |

---

## 🔒 Privacy & Security

- **Your keys stay local.** API keys are stored in your browser's `localStorage` and optionally mirrored to `data/settings.json` (gitignored). Nothing is sent to any third party other than the AI provider you explicitly choose.
- **Decode & Beautify are 100 % offline** — code never leaves your machine.
- **Ollama / LM Studio** make all AI modes offline too.
- Do **not** deploy this to a shared/public host with your API keys in it.

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| "No AI provider configured" | Add one in Settings and set it Active |
| 401 / 403 from provider | Wrong or expired API key, or wrong Base URL |
| 404 model not found | The model ID doesn't exist for that plan — update it in Settings |
| Ollama connection refused | Run `ollama serve` first; Base URL should be `http://localhost:11434` |
| CORS errors | Shouldn't happen — all provider calls go through the local `/api/convert` proxy |

---

## 🤝 Contributing

Issues and PRs are welcome! This is a personal/free tool — keep changes focused and practical.

---

## 📄 License

Released under the [MIT License](LICENSE). Free to use and modify, subject to the license terms. No warranty.

---

<div align="center">
Made with ❤️ — because every developer deserves unlimited deobfuscation.
</div>
