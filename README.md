<div align="center">

<img width="1024" height="1024" alt="appicon_1024" src="https://github.com/user-attachments/assets/de04baf3-8f78-4bdd-89ab-d8ce3655f8a3" />


# Hydra

### One endpoint. Every free LLM. Unlimited potential.

**The universal gateway that turns 28+ free AI providers into a single, intelligent OpenAI-compatible API.**

[![CI](https://github.com/MOHAMED-EL-HADDIOUI/Hydra/actions/workflows/ci.yml/badge.svg)](https://github.com/MOHAMED-EL-HADDIOUI/Hydra/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/MOHAMED-EL-HADDIOUI/Hydra?style=flat&logo=github&color=orange)](https://github.com/MOHAMED-EL-HADDIOUI/Hydra/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](#contributing)
[![Docker](https://img.shields.io/badge/ghcr.io-Hydra-2496ED?logo=docker&logoColor=white)](https://github.com/MOHAMED-EL-HADDIOUI/Hydra/pkgs/container/Hydra)

<br />

## 🎥 Video Demo

<img width="1363" height="948" alt="image" src="https://github.com/user-attachments/assets/7ef53f4e-d582-489e-b052-5a8e0f80a686" />

**[▶ Watch on YouTube](https://www.youtube.com/watch?v=UczBKiueL_4)**

<br />


**[hydra.netlify.app](https://hydra.netlify.app/?utm_source=github&utm_medium=readme&utm_campaign=repository&utm_content=readme_top)** — Browse the full catalog: 235 model families, 339 free endpoints

<br />

![Hydra Dashboard](repo-assets/fallback-chain.png)

</div>

---

> *"Why pay for inference when the internet gives you 4 billion tokens per month for free?"*

Hydra is the missing layer between you and every free-tier LLM API. Point one endpoint at your codebase, and let the router figure out which provider has quota, which model is fastest, and where to fail over when one hits its limit. Zero vendor lock-in. Zero cost. Full OpenAI compatibility.

---


## Table of Contents

<details>
<summary><strong>Navigation</strong></summary>

- [Features](#features)
- [Supported Providers](#supported-providers)
- [Quick Start](#quick-start)
- [How It Works](#how-it-works)
- [API Reference](#api-reference)
- [Coding Agents](#coding-agents)
- [Docker](#docker)
- [Desktop App](#desktop-app)
- [Languages](#languages)
- [Premium](#premium-live-catalog)
- [Contributing](#contributing)
- [Author](#author)
- [License](#license)

</details>

---

## Features

<table>
<tr>
<td width="50%">

**Core**
- **OpenAI-compatible** — Drop-in replacement for OpenAI SDK
- **Responses API** — Full streaming + tool calls
- **Anthropic Messages API** — Claude Code ready
- **Fusion** — Multi-model synthesis with judge
- **Smart routing** — 6 strategies: priority, balanced, smartest, fastest, reliable, custom
- **Automatic failover** — Up to 20 retries per request
- **Tool calling** — Round-trips across all providers
- **Structured outputs** — JSON schema, response format passthrough

</td>
<td width="50%">

**Platform**
- **Encrypted key storage** — AES-256-GCM at rest
- **Per-key rate tracking** — RPM, RPD, TPM, TPD
- **Response cache** — Zero-quota identical requests
- **Health checks** — Auto-skip dead keys
- **Analytics** — Latency, tokens, success rate, cost savings
- **Admin dashboard** — React + Vite UI
- **Interactive docs** — OpenAPI at `/v1/docs`
- **MCP server** — Agent introspection at `/mcp`

</td>
</tr>
</table>

---

## Supported Providers

<div align="center">

| | | | |
|:---:|:---:|:---:|:---:|
| **Google** | **Groq** | **Cerebras** | **OpenCode Zen** |
| Gemini 2.5 Flash | Llama 3.3, Llama 4 | Qwen3 235B | DeepSeek V4 Flash |
| **Mistral** | **OpenRouter** | **GitHub Models** | **Cloudflare** |
| Large 3, Codestral | 21 free-tier models | GPT-4.1, GPT-4o | Kimi K2, GLM-4.7 |
| **Cohere** | **Z.ai (Zhipu)** | **NVIDIA NIM** | **HuggingFace** |
| Command R+, Command-A | GLM-4.5, GLM-4.7 Flash | 40 RPM free | DeepSeek V4, Qwen3 |
| **MiMo AI** | **Cline AI** | **Custom** | +14 more |
| Xiaomi's MIMO series | Claude-X models | Any OpenAI endpoint | ... |

</div>

> **[hydra.netlify.app/models](https://hydra.netlify.app/models.html)** — Full catalog with rate limits, context windows, and token budgets

---

## Quick Start

### One-liner (Docker)

```bash
curl -fsSL https://hydra.netlify.app/install.sh | bash
```

### Docker Compose

```bash
git clone https://github.com/MOHAMED-EL-HADDIOUI/Hydra.git
cd Hydra

# Generate encryption key
ENCRYPTION_KEY="$(openssl rand -hex 32)"
printf "ENCRYPTION_KEY=%s\nPORT=3001\n" "$ENCRYPTION_KEY" > .env

docker compose up -d
```

Open **http://localhost:3001**, add your provider keys, and start building.

### Local Development

```bash
git clone https://github.com/MOHAMED-EL-HADDIOUI/Hydra.git
cd Hydra
npm install
npm run dev    # server :3001, dashboard :5173
```

---

## How It Works

```
┌──────────────────┐   Bearer Hydra-…        ┌─────────────────────────┐
│  OpenAI SDK /    │ ──────────────────────▶│  Express proxy (:3001)   │
│  curl / any      │ ◀──────────────────────│  /v1/chat/completions    │
│  OpenAI client   │      streamed tokens    └────────────┬────────────┘
└──────────────────┘                                      │
                                                          ▼
                            ┌────────────────────────────────────────────────┐
                            │  Router                                        │
                            │   1. Pick highest-priority healthy model       │
                            │   2. Decrypt key, call provider                │
                            │   3. On 429/5xx → cooldown + retry next        │
                            └────────────────────────────────────────────────┘
                                         │
  ┌──────────────┬────────────┬──────────┴─────────┬─────────────┬──────────┐
  ▼              ▼            ▼                    ▼             ▼          ▼
Google         Groq        Cerebras           OpenRouter        HF       …22 more
```

---

## API Reference

### Chat Completions

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:3001/v1",
    api_key="Hydra-your-unified-key",
)

resp = client.chat.completions.create(
    model="auto",  # router picks the best available
    messages=[{"role": "user", "content": "Hello!"}],
)
print(resp.choices[0].message.content)
```

### Streaming

```python
stream = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Write a haiku about code."}],
    stream=True,
)
for chunk in stream:
    print(chunk.choices[0].delta.content or "", end="", flush=True)
```

### Tool Calling

```python
tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get weather for a city.",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    },
}]

resp = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Weather in Paris?"}],
    tools=tools,
)
```

### Embeddings

```python
resp = client.embeddings.create(
    model="auto",
    input=["hello world"],
)
```

### Anthropic / Claude

```bash
curl http://localhost:3001/v1/messages \
  -H "x-api-key: Hydra-your-unified-key" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-4-5",
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "hi"}]
  }'
```

---

## Coding Agents

| Agent | Setup |
|-------|-------|
| **Claude Code** | `ANTHROPIC_BASE_URL=http://localhost:3001` + `ANTHROPIC_AUTH_TOKEN=<key>` |
| **Codex CLI** | `base_url = "http://localhost:3001/v1"` in `~/.codex/config.toml` |
| **Cline / Roo Code** | OpenAI Compatible provider, base URL `http://localhost:3001/v1` |
| **Continue** | `apiBase: http://localhost:3001/v1` |
| **Aider** | `OPENAI_API_BASE=http://localhost:3001/v1` |
| **opencode** | OpenAI-compatible provider |
| **Cursor** | Custom OpenAI base URL (needs public access) |

---

## Docker

```bash
docker pull ghcr.io/MOHAMED-EL-HADDIOUI/Hydra:latest
docker compose up -d
```

Multi-arch: `linux/amd64` + `linux/arm64` (Raspberry Pi ready).

---

## Desktop App

A native menu-bar app with the full router + dashboard in your tray.

**[Download from Releases](https://github.com/MOHAMED-EL-HADDIOUI/Hydra/releases/latest)**

| OS | Location |
|----|----------|
| Windows | `%APPDATA%\Hydra\` |
| macOS | `~/Library/Application Support/Hydra/` |
| Linux | `~/.config/Hydra/` |

---

## Languages

| Language | Code |
|----------|------|
| English | `en` |
| 中文 (简体) | `zh-CN` |
| Français | `fr` |
| Español | `es` |
| Português (Brasil) | `pt-BR` |
| Italiano | `it` |

---

## Screenshots

<div align="center">
<table>
<tr>
<td align="center"><img src="repo-assets/keys.png" alt="Keys" width="400" /><br/><b>Keys Management</b></td>
<td align="center"><img src="repo-assets/playground.png" alt="Playground" width="400" /><br/><b>Playground</b></td>
<td align="center"><img src="repo-assets/analytics.png" alt="Analytics" width="400" /><br/><b>Analytics</b></td>
</tr>
</table>
</div>

---

## Premium

The router auto-syncs a signed catalog from [hydra.netlify.app](https://hydra.netlify.app) twice a day — new models, quota changes, and fixes land without a `git pull`.

**[Go live at hydra.netlify.app →](https://hydra.netlify.app/?utm_source=github&utm_medium=readme&utm_campaign=premium&utm_content=readme_bottom#pricing)**

- $19/year or $49 once (lifetime)
- Stripe checkout; cancel anytime
- The router stays MIT-licensed and fully free, forever

---

## Contributing

Contributors welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

**Good first PRs:**
- Add a provider
- Add an endpoint (moderations, etc.)
- Improve the router
- Dashboard polish
- Documentation

```bash
npm install
npm run dev      # server :3001, dashboard :5173
npm test         # vitest
npm run build    # compile everything
```

---

## Author

<div align="center">

**Mohamed El Haddioui**

Full-stack Developer | Open Source Enthusiast

<br />

[![GitHub](https://img.shields.io/badge/-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/MOHAMED-EL-HADDIOUI)
[![LinkedIn](https://img.shields.io/badge/-LinkedIn-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/mohamed-el-haddioui-ba8ba8170/)
[![Website](https://img.shields.io/badge/-Website-F97316?style=for-the-badge&logo=googlechrome)](https://mohamedelhaddioui.netlify.app/)
[![Email](https://img.shields.io/badge/-Email-EA4335?style=for-the-badge&logo=gmail)](mailto:mohamedelhaddioui99@gmail.com)

<br />

*Building tools that make AI accessible to everyone.*

</div>

---

## License

[MIT](./LICENSE) — Use it however you want.

---

<div align="center">

**[hydra.netlify.app](https://hydra.netlify.app)** — Built with passion for the open-source community.

</div>
