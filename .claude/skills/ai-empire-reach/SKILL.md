---
name: ai-empire-reach
description: >
  Read-only internet access for AI EMPIRE employees (researcher, trend_analyst, content_creator)
  via Agent Reach. Use when an AI EMPIRE research, trend-analysis or content task needs to search
  or read YouTube, Reddit, X/Twitter, GitHub, web pages, Bilibili, V2EX, Facebook, LinkedIn or
  TikTok/YouTube oEmbed. Never uses paid services or paid API keys.
---

# AI EMPIRE × Agent Reach

1. If `agent-reach version` fails, run `ai-empire/integrations/agent_reach/install.sh` (official GitHub repo only — never the PyPI package named agent-reach; normally the environment's setup script already installed it).
2. Pick the employee role, then call through the wrapper so role permissions apply:
   ```bash
   python3 ai-empire/integrations/agent_reach/client.py <role> <channel> <action> <args> [--limit N]
   ```
   Roles and their allowed channels/actions: `ai-empire/integrations/agent_reach/roles.json`.
3. Results: `ok`, `items[]` (title, url, author, published_at, text), `error.code`. Follow the rules in the upstream `agent-reach` skill for each error code (no retry loops; stop on NEED_LOGIN / PLATFORM_BLOCKED / RATE_LIMITED).
4. X, Facebook, Instagram and LinkedIn always go through the public route (the wrapper adds `--backend public-web`). Video metadata without yt-dlp: `client.py <role> oembed youtube|tiktok <url>`. YouTube blocks yt-dlp from cloud servers; report that instead of working around it.
5. Red lines: read-only (no posting, commenting, liking, DMs). Never log in for the user or ask for passwords/cookies. Never run `agent-reach configure groq-key|openai-key` or the `xiaoyuzhou` / `youtube transcribe` paths — they need paid keys.
6. Prefer your own built-in web search/fetch for plain public pages; use Agent Reach for platform-specific actions (subtitles, subreddit listings, hot lists, threads).
