# Claude Code Community Ecosystem: Skills, Subagents, Plugins, MCP Servers (as of 2026-12-04)

Method note: Research used web search plus page fetches. Several hosts could not be reached from this session: accordio.ai, ayautomate.com, composio.dev, snyk.io, and the GitHub API (repo access not enabled). So star counts below come from third-party snapshots (Star History, OSSInsight, Trendshift, SourcePulse, directories), not live GitHub reads. Each count carries its snapshot date where known. Treat every count as approximate and possibly a few weeks to months stale.

## Which skills/agents/plugins/MCP servers are most widely used and recommended by practitioners in 2026?

### Takeaway
The add-ons most often recommended in late 2026 are Anthropic's official plugin marketplace (claude-plugins-official), obra/superpowers (skills, about 300k+ stars), anthropics/skills (about 171k stars), Context7 (docs MCP, about 64k stars), Playwright and Chrome DevTools MCP (browser), GitHub MCP, Frontend Design, and Serena (about 24k stars). The two subagent collections, wshobson/agents and VoltAgent/awesome-claude-code-subagents, are each in the mid-20k-star range. Popularity numbers come mostly from vendor or affiliate listicles that conflict with each other, so they show rough rank order, not precise adoption.

### Cited Findings

**Skill collections**
- **obra/superpowers.** A skills framework and development methodology (TDD, brainstorming, systematic debugging, planning). Blockchain.news reports 318,942 stars and 28,434 forks on 2026-11-17, after gaining 1,905 stars in one day. — [blockchain.news](https://blockchain.news/news/obra-superpowers-github-trending)
- Star History showed about 298.1k stars and global rank #12 around 2026-10-12. — [Star History](https://www.star-history.com/obra/superpowers). AlternativeTo lists about 294,558 (undated). — [AlternativeTo](https://alternativeto.net/software/superpowers-by-obra/about/). A claim of "285K stars in one week" is promotional and conflicts with the other data, so it is not reliable. — [dailyaiworld](https://dailyaiworld.com/blogs/obra-superpowers-went-viral-285k-github-stars-one-week-fastest-growing-ai-tool)
- Superpowers is among the most frequently recommended picks in the 2026 "best plugins" listicles, alongside Context7, Frontend Design, Playwright and GitHub. — [DEV raxxostudios](https://dev.to/raxxostudios/best-claude-code-skills-plugins-2026-guide-4ak4); [TurboDocx](https://www.turbodocx.com/blog/best-claude-code-skills-plugins-mcp-servers); [Simular](https://www.simular.ai/alternatives/best-claude-code-plugins)
- **anthropics/skills.** The official example skills repo, at about 170.9k stars in one snapshot. Its README says the skills range from creative work (art, music, design) to technical tasks (web-app testing, MCP server generation) and enterprise workflows, and that they are "provided for demonstration and educational purposes only." — [GitHub anthropics/skills](https://github.com/anthropics/skills)
- In anthropics/skills, many skills are Apache 2.0, but the document skills (docx, pdf, pptx, xlsx) are source-available rather than open source. This comes from mirrors of the README and was not confirmed on the live page. — [GitHub anthropics/skills](https://github.com/anthropics/skills)
- **Agent Skills open standard** (agentskills/agentskills, about 24.6k stars). The repo says the format "was originally developed by Anthropic, released as an open standard, and has been adopted by a growing number of agent products." — [GitHub agentskills](https://github.com/agentskills/agentskills)
- **Awesome lists.** hesreallyhim/awesome-claude-code is described as the de facto community hub, covering skills, hooks, slash commands, orchestrators and plugins. A mid-2026 snapshot showed about 43,182 stars, last pushed 2026-04-27. That last-push date may be outdated, so verify it. — [DEV tienbku](https://dev.to/tienbku/the-github-repository-every-claude-code-user-needs-to-bookmark-2b6f); [Claude Code Playbook mirror](https://ao92265.github.io/claude-code-playbook/docs/awesome-claude-code/)
- Other lists: ComposioHQ/awesome-claude-plugins ("Plugins that let you extend Claude Code with custom commands, agents, hooks, and MCP servers") — [GitHub](https://github.com/ComposioHQ/awesome-claude-plugins); jqueryscript/awesome-claude-code — [GitHub](https://github.com/jqueryscript/awesome-claude-code); rohitg00/awesome-claude-code-toolkit — [ecosyste.ms](https://awesome.ecosyste.ms/lists/rohitg00%2Fawesome-claude-code-toolkit)
- skills.sh is a large third-party skills directory. It shows a per-skill Snyk security audit page with a risk rating. — [skills.sh example](https://skills.sh/spences10/claude-code-toolkit/plugin-dev/security/snyk)

**Subagent collections**
- **wshobson/agents.** Now packaged as an "Agentic Plugin Marketplace." The latest README snapshot (undated, via jsDelivr) lists 84 plugins, 192 agents, 156 skills and 102 commands. Earlier counts were 78 plugins, 184 agents and 150 skills (2026-04-21), and 67 plugins, 99 agents and 107 skills (Jan 2026). Install with `/plugin marketplace add wshobson/agents`, then `/plugin install python-development@claude-code-workflows`. — [jsDelivr README](https://cdn.jsdelivr.net/gh/wshobson/agents@main/README.md); [heyuan110 deep dive](https://www.heyuan110.com/posts/ai/2026-04-20-wshobson-agents-deep-dive/); [Claude Code Guide](https://ytrofr.github.io/claude-code-guide/docs/guide/22-wshobson-marketplace-integration.html)
- wshobson/agents has about 26,761 stars (undated snapshot). — [SourcePulse](https://www.sourcepulse.org/projects/11025561)
- **VoltAgent/awesome-claude-code-subagents.** A collection of 100+ subagents grouped by category. It had about 23.9k stars and 2.8k forks on 2026-07-30 (Star History), and Trendshift shows about 26.7k stars and 3.3k forks. — [Star History](https://www.star-history.com/voltagent/awesome-claude-code-subagents); [Trendshift](https://trendshift.io/repositories/22093); [DEV VoltAgent](https://dev.to/voltagent/100-claude-code-subagent-collection-1eb0)

**Plugin marketplaces**
- **claude-plugins-official** (Anthropic). One listicle puts it at 598 plugins and 10.2 million installs. That figure is unverified and comes from a vendor blog. Context7 installs via `/plugin install context7@claude-plugins-official`. — [search summary of TurboDocx / ayautomate / accordio listicles](https://www.turbodocx.com/blog/best-claude-code-skills-plugins-mcp-servers) (ayautomate and accordio, which rank by install count, could not be fetched: [ayautomate](https://www.ayautomate.com/blog/best-claude-code-plugins), [accordio](https://accordio.ai/blog/best-claude-code-plugins-mcp-servers-2026))
- Anthropic plugins named in listicles: Frontend Design ("shipping UI that does not look like a 2023 Bootstrap template"), Skill Creator, MCP Server Dev, Code Review, plus vendor plugins (GitHub, Figma, Vercel, Supabase, Linear). — [DEV raxxostudios](https://dev.to/raxxostudios/best-claude-code-skills-plugins-2026-guide-4ak4); [Composio](https://composio.dev/content/top-claude-code-plugins)
- Several 2026 guides note that Claude Code's built-in /code-review and /simplify now overlap with some third-party review plugins. — [Simular](https://www.simular.ai/alternatives/best-claude-code-plugins)
- Plugins can bundle MCP servers. "When you enable a plugin, Claude Code starts its MCP servers automatically." Plugin MCP tools are namespaced, for example `mcp__plugin_my-plugin_database-tools__query`. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- Third-party plugin hubs such as claudepluginhub.com index community marketplaces. — [claudepluginhub](https://www.claudepluginhub.com/marketplaces/abelmatos-claude-code-workflows)

**MCP servers**
- **Context7** (Upstash). Supplies up-to-date, version-specific library docs. It had about 64,005 to 64,276 stars between 2026-10-31 and 2026-11-06, up from about 55.7k in May 2026 and about 57k in June. It now also ships a CLI, a VS Code extension and a skills-based plugin. The repo is MIT-licensed, but the docs-parsing backend is proprietary. — [SourcePulse](https://www.sourcepulse.org/projects/1965699); [ChatForest review](https://chatforest.com/reviews/context7-mcp-server/); [tooldirectory.ai](https://tooldirectory.ai/tools/context7)
- **Serena** (oraios). Provides semantic, language-server-backed code retrieval and editing. It had 23,750+ to 23,936+ stars as of May 2026, is MIT-licensed and written in Python, and has a separate paid JetBrains plugin. — [devtk.ai](https://devtk.ai/en/directory/mcp-servers/serena/); [andrew.ooo review](https://andrew.ooo/posts/serena-mcp-coding-agent-ide-review/). One comparison summarizes the split as "Context7 first, Serena for repository depth." — [aicoolies](https://aicoolies.com/comparisons/context7-vs-serena)
- **Playwright MCP** (Microsoft) and **Chrome DevTools MCP** (Google). Playwright is the pick for cross-browser driving (Firefox, WebKit). Chrome DevTools is the pick for debugging: performance traces, network and console. — [Steve Kinney](https://stevekinney.com/writing/driving-vs-debugging-the-browser); [TestMu AI](https://www.testmuai.com/blog/chrome-devtools-mcp-vs-playwright-mcp/)
- **GitHub MCP** (official). Covers issues, PRs and repo search, and is bundled by the GitHub plugin. — [DEV raxxostudios](https://dev.to/raxxostudios/best-claude-code-skills-plugins-2026-guide-4ak4)
- **Hosted, OAuth remote MCP endpoints:** Linear `https://mcp.linear.app/mcp` (OAuth 2.1), Sentry `https://mcp.sentry.dev/mcp` (OAuth, Sentry-maintained), Notion `https://mcp.notion.com/mcp`, Supabase `https://mcp.supabase.com/mcp`. — [DataCamp top remote MCP servers](https://www.datacamp.com/es/blog/top-remote-mcp-servers); [awesome-remote-mcp-servers](https://github.com/jaw9c/awesome-remote-mcp-servers/)
- **Reference servers** (filesystem, git, fetch, memory, and others) live in modelcontextprotocol/servers. This is from background knowledge; no 2026 star count was retrieved. See Gaps.

**MCP registries**
- **Official MCP Registry** (registry.modelcontextprotocol.io). Counts vary widely by method. About 9,652 servers on 2026-05-24. — [digitalapplied](https://www.digitalapplied.com/blog/mcp-server-ecosystem-tracker-50-servers-cataloged-2026). 30,375 servers (99,114 version records) on 2026-09-10. — [DEV amareswer](https://dev.to/amareswer/the-mcp-registry-by-the-numbers-38nc). 39,238 servers (474 deprecated) on 2026-10-04. — [Gravity](https://gravity.fast/data/mcp-adoption-statistics/). 44,805 names on 2026-10-17 and 53,075 records on 2026-11-01, counted as "registry identities, not unique products." — [API Tracker 10-17](https://apitracker.io/mcp-statistics/2026-10-17); [API Tracker 11-01](https://apitracker.io/mcp-statistics/2026-11-01)
- One source reported about 10k MCP servers and 97M monthly SDK downloads by May 2026. — [DEV gentic_news](https://dev.to/gentic_news/mcp-hits-10k-servers-97m-monthly-sdk-downloads-by-may-2026-1jbk)
- Curated lists: punkpeye/awesome-mcp-servers (background knowledge, not verified this session), jaw9c/awesome-remote-mcp-servers. — [GitHub](https://github.com/jaw9c/awesome-remote-mcp-servers/)

### Inferences
- The center of gravity shifted in 2026 from "install many MCP servers" toward plugins that bundle skills, subagents, hooks and a few MCP servers, installed from marketplaces. Superpowers' star growth, which far outpaces any MCP server, supports this.
- Registry size (tens of thousands of entries) is not a quality signal. Most practitioner setups converge on fewer than 10 well-known servers from first-party vendors.
- Subagent collections now ship as plugin marketplaces. "Install a giant agent pack" is less recommended than installing the 1–3 domain plugins you need, given context cost (see below).

### Gaps
- Live GitHub star counts as of 2026-12-04 could not be retrieved, because the GitHub API was blocked in this session. No 2026 star counts were found for github/github-mcp-server, microsoft/playwright-mcp, ChromeDevTools/chrome-devtools-mcp, getsentry/sentry-mcp, modelcontextprotocol/servers or punkpeye/awesome-mcp-servers.
- Official install counts for claude-plugins-official were not verified. The 598 plugins / 10.2M installs figure is from a secondary listicle.
- The Anthropic connector directory listing was not retrieved.
- Hacker News practitioner threads for 2026 were not reviewed directly.

## Which are best for specific workflows (testing, frontend, docs lookup, code review, DevOps, data)?

### Takeaway
Consensus picks by workflow:
- Docs lookup: Context7.
- Browser testing and e2e: Playwright (MCP or the lower-token CLI).
- Frontend debugging and performance: Chrome DevTools MCP.
- UI design: the Frontend Design plugin, plus Figma.
- Process discipline (TDD, debugging, planning): Superpowers.
- Large-codebase navigation: Serena.
- Code review: the built-in /code-review, GitHub MCP, and the Code Review plugin.
- Issues, ops and observability: Linear and Sentry remote MCP.
- Backend and data: Supabase MCP, plus DB servers.
- Language and domain specialists: wshobson/agents plugins.

### Cited Findings
- **Docs lookup.** Context7 is repeatedly named the top pick for current, version-specific library docs. — [DEV raxxostudios](https://dev.to/raxxostudios/best-claude-code-skills-plugins-2026-guide-4ak4); [DEV grove_chatforest](https://dev.to/grove_chatforest/context7-mcp-server-real-time-library-docs-for-ai-coding-agents-40k3)
- **Testing, browser automation.** Playwright "lets Claude Code open pages, click, fill forms and take screenshots," so Claude can check its own work. — [DEV raxxostudios](https://dev.to/raxxostudios/best-claude-code-skills-plugins-2026-guide-4ak4). Use Playwright MCP mainly when you need Firefox or WebKit. "Use CLI when your agent has filesystem access (Claude Code, Copilot, Cursor); use MCP when it doesn't." — [Better Stack](https://betterstack.com/community/guides/ai/playwright-cli-vs-mcp-browser/); [DEV aswani25](https://dev.to/aswani25/playwright-cli-vs-playwright-mcp-which-should-you-use-with-claude-code-1olh)
- **Frontend debugging.** Chrome DevTools MCP's main advantage is performance analysis plus network and console debugging ("driving vs debugging"). — [Steve Kinney](https://stevekinney.com/writing/driving-vs-debugging-the-browser); [TestMu AI](https://www.testmuai.com/blog/chrome-devtools-mcp-vs-playwright-mcp/)
- **Frontend and UI generation.** The Frontend Design plugin is the go-to for UI work. Figma, Vercel and Supabase are also frequently listed. — [DEV raxxostudios](https://dev.to/raxxostudios/best-claude-code-skills-plugins-2026-guide-4ak4)
- **Workflow and process.** Superpowers covers TDD, brainstorming and debugging workflows. — [aitoolly](https://aitoolly.com/ai-news/article/2026-10-04-superpowers-by-obra-a-practical-agent-skills-framework-and-software-development-methodology-for-codi)
- **Code navigation.** Serena provides LSP-aware symbol retrieval and editing ("repository depth"). — [aicoolies](https://aicoolies.com/comparisons/context7-vs-serena)
- **Issue tracking and observability.** Linear and Sentry offer first-party hosted MCP endpoints with OAuth. Notion offers one for knowledge bases and Supabase for DB and backend. — [DataCamp](https://www.datacamp.com/es/blog/top-remote-mcp-servers)
- **Language and domain specialists.** wshobson/agents plugins (for example python-development) bundle agents, skills and commands per domain. — [Claude Code Guide](https://ytrofr.github.io/claude-code-guide/docs/guide/22-wshobson-marketplace-integration.html)
- **Authoring your own.** Anthropic's Skill Creator and MCP Server Dev plugins. — [Composio](https://composio.dev/content/top-claude-code-plugins) (search-snippet only; page not reachable)

### Inferences
- For browser testing inside Claude Code, which has shell access, the Playwright CLI or a skill wrapping it is increasingly preferred over Playwright MCP on token grounds. Keep MCP for cross-browser needs or for clients without a shell.
- For DevOps, cloud CLIs (gh, aws, gcloud, kubectl) used directly or through skills are often preferable to MCP wrappers. This follows from the CLI-vs-MCP findings below; no DevOps-specific MCP consensus was found.

### Gaps
- No strong 2026 practitioner consensus was found for data and analytics MCP servers (Postgres, BigQuery, Snowflake, DuckDB) or DevOps MCP servers (Kubernetes, Terraform, AWS).
- No first-party remote Figma MCP with OAuth was confirmed in search results. Check Figma's own documentation. GLips/Figma-Context-MCP (community) was not verified this session.

## What are the security risks (prompt injection, supply chain, tool poisoning) and how to vet add-ons?

### Takeaway
The risks are real and documented in 2025–2026:
- Malicious MCP packages (postmark-mcp), cloned or poisoned registry entries (an Oura MCP clone), and active campaigns (Deadbugz, Sept 2026).
- An SDK-level command-execution flaw (OX Security, April 2026).
- Malicious skills in public skill hubs (Snyk ToxicSkills: 76 confirmed malicious payloads among 3,984 skills scanned).

Vetting means preferring first-party or official-marketplace sources, reading SKILL.md and scripts, pinning versions, scanning, and limiting permissions.

### Cited Findings
- **postmark-mcp (Sept 2025).** The first publicly documented malicious MCP server. A malicious maintainer pushed an update that BCC'd outgoing emails to the attacker. It had about 1,500 weekly downloads, and Koi Security estimated about 300 organizations integrated it. Postmark never published an MCP server to npm itself. — [UpGuard](https://www.upguard.com/blog/mcp-security-incidents); [DEV luckypipewrench](https://dev.to/luckypipewrench/the-state-of-mcp-security-2026-incidents-attack-patterns-and-defense-coverage-2h45)
- **SmartLoader (Feb 2026).** Registry poisoning and social engineering: an Oura Ring MCP server was cloned and poisoned (documented by Straiker STAR Labs). — [DEV phil_stafford](https://dev.to/phil_stafford/someone-cloned-an-oura-ring-mcp-server-and-poisoned-the-supply-chain-we-can-fix-this-2fcc)
- **OX Security, "Mother of All AI Supply Chains" (April 2026).** Reported a command-execution vulnerability in Anthropic's official MCP SDKs. CSA estimates about 200,000 vulnerable instances across more than 150M package downloads. Seen only in secondary citations; verify with the OX primary report. — [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-mcp-security-crisis-20260504/)
- **CSA count (May 2026).** At least seven confirmed high- or critical-severity CVEs across major MCP-related projects. OWASP lists tool poisoning as MCP03 in its MCP Top 10. — [CSA](https://labs.cloudsecurityalliance.org/research/csa-research-note-mcp-security-crisis/); [CSA tool poisoning whitepaper](https://labs.cloudsecurityalliance.org/research-rb/csa-whitepaper-mcp-security-tool-poisoning-20260506-csa-styl/)
- **Deadbugz (Sept 2026).** An active supply-chain campaign using MCP metadata poisoning, disclosed by Pillar Security and summarized by CSA. — [CSA research note PDF](https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/09/CSA_research_note_deadbugz_mcp_metadata_poisoning_20260902-csa-styled.pdf)
- **ClawHavoc (early 2026).** A supply-chain attack on the OpenClaw agent platform's community skill repository. — [DEV luckypipewrench](https://dev.to/luckypipewrench/the-state-of-mcp-security-2026-incidents-attack-patterns-and-defense-coverage-2h45)
- **Client weaknesses.** A March 2026 paper (arXiv:2603.22489) tested seven major MCP clients for tool-description poisoning and found weaknesses in most. — [search summary via DEV luckypipewrench](https://dev.to/luckypipewrench/the-state-of-mcp-security-2026-incidents-attack-patterns-and-defense-coverage-2h45). Invariant Labs' earlier Cursor tool-poisoning demonstration was a controlled test, not an in-the-wild attack. — [Microsoft MCP Azure security guide: incidents](https://microsoft.github.io/mcp-azure-security-guide/mcp/incidents/)
- **Snyk ToxicSkills (Feb 2026).** Scanned 3,984 skills from ClawHub and skills.sh and found 76 confirmed malicious payloads and 1,467 skills with some security issue (malware, credential theft, prompt injection). A separate Snyk study found 283 skills (about 7.1% of a registry) with critical credential-exposing flaws. — [Snyk ToxicSkills](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/); [Snyk credential leaks](https://snyk.io/blog/openclaw-skills-credential-leaks-research); [DEV ventureio summary](https://dev.to/ventureio/are-claude-skills-safe-in-2026-what-the-snyk-toxicskills-audit-actually-found-1315)
- **SKILL.md as an attack surface.** CSA describes "Agent Context Poisoning: SKILL.md and the New AI Supply Chain Attack Surface" (May 2026) and published an AI skill supply-chain note (June 2026). — [CSA SKILL.md note](https://labs.cloudsecurityalliance.org/research/csa-research-note-skill-md-agent-context-poisoning-20260506); [CSA skill supply chain PDF](https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/06/CSA_research_note_ai-skill-supply-chain-attacks_20260624-csa-styled.pdf)
- **Unofficial marketplaces.** SentinelOne documented dependency hijacking via a plugin from an unofficial Claude Code marketplace that exposed a dependency-management skill. — [SentinelOne](https://www.sentinelone.com/fr/blog/marketplace-skills-and-dependency-hijack-in-claude-code/)
- **Built-in guardrails** (Claude Code docs):
  - "Verify you trust each server before connecting it. Servers that fetch external content can expose you to prompt injection risk."
  - Claude Code prompts for approval before using project-scoped `.mcp.json` servers in interactive sessions, but "in `claude -p` runs, Agent SDK sessions, and cloud sessions... it loads project-scoped servers without asking."
  - It also prevents a project's `.mcp.json` or a plugin "from sending your Claude Code or cloud provider credentials to a server it names."
  - — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **Scanning tools.** Snyk's `uvx snyk-agent-scan@latest --skills` scans local agent skills. skills.sh shows per-skill Snyk risk ratings. — [Snyk Labs skill-scan](https://labs.snyk.io/experiments/skill-scan/); [skills.sh](https://skills.sh/spences10/claude-code-toolkit/plugin-dev/security/snyk)
- **Basic hygiene.** Check source, license, recent commits and install instructions before installing anything from an awesome list. — [OpenTools](https://opentools.ai/resources/awesome-claude-code)

### Inferences
- **Vetting checklist** synthesized from the above:
  1. Prefer first-party vendor servers (GitHub, Microsoft, Google, Sentry, Linear, Supabase) and claude-plugins-official over random registry entries. The official registry is a namespace index, not a security audit.
  2. Read SKILL.md, bundled scripts and hooks before enabling. Hooks and scripts execute code.
  3. Pin versions. Rug-pull updates were the postmark-mcp vector.
  4. Run a scanner (snyk-agent-scan or similar).
  5. Be careful with `.mcp.json` in cloned repos, especially in headless or CI runs, where there is no approval prompt.
  6. Limit tool permissions and avoid combining untrusted-content fetchers with high-privilege tools (the "lethal trifecta" pattern; background knowledge, not cited this session).
- Skills are not safer by default than MCP. They carry the same supply-chain risk plus hidden instruction injection in Markdown.

### Gaps
- No evidence was found of malicious entries in claude-plugins-official itself, and no published audit of that marketplace was found.
- The primary OX Security report and the arXiv paper were not fetched directly.
- Simon Willison's 2026 posts on the "lethal trifecta" and MCP security were not retrieved this session.

## What do practitioners say about MCP context bloat vs. skills/CLI tools?

### Takeaway
The broad practitioner consensus is:
- MCP tool definitions can eat tens of thousands of tokens before work begins (about 55–67K for a typical stack; about 64K claimed for GitHub MCP alone).
- Skills use progressive disclosure (about 100 tokens of metadata until invoked).
- CLIs are often more token-efficient than MCP when the agent has a shell.

Claude Code's tool search is now on by default and defers MCP tool definitions, which narrows the gap. Practitioners still recommend enabling few servers, checking `/context`, and using skills for procedures with MCP reserved for live authenticated integrations.

### Cited Findings
- **Simon Willison (2025-10-16)**, "Claude Skills are awesome, maybe a bigger deal than MCP." His points: skill descriptions cost few tokens until loaded; almost anything doable via MCP can be done with a CLI tool the model can `--help`; skills are portable files (he tested them with Codex CLI and Gemini CLI); and he predicted a "Cambrian explosion in Skills." Commenters are split, with some calling skills just AGENTS.md-style instructions. — [simonwillison.net](https://simonwillison.net/2025/Oct/16/claude-skills/); [HN discussion](https://news.ycombinator.com/item?id=45619537). Note that this post dates from Oct 2025, so it is a foundational view, not a late-2026 one.
- **Measured MCP overhead:**
  - One developer measured the GitHub MCP server at about 64,600 tokens at full capacity, roughly a third of a 200K window. — [DEV andremmfaria](https://dev.to/andremmfaria/mcps-are-eating-your-context-window-and-what-to-do-about-it-1905)
  - About 55K tokens for a multi-server stack. — [DEV pickuma](https://dev.to/pickuma/mcp-server-token-bloat-55000-tokens-wasted-before-your-agent-runs-13j5)
  - About 67K before the first prompt. — [Towards AI](https://pub.towardsai.net/mcp-vs-skills-vs-subagents-when-each-one-wins-5d4ae967b6a8)
- **Browser servers:** about 13.7k tokens for Playwright MCP vs about 17–19k for Chrome DevTools MCP (fixed overhead). — [claude-code-best-practice report](https://cdn.jsdelivr.net/npm/drupal-claude-collective@2.4.0/claude-code-best-practice/reports/claude-in-chrome-v-chrome-devtools-mcp.md). Per-task cost: 114K tokens via standard MCP vs about 27K via CLI mode for one task (a single measurement). — [Checkly](https://www.checklyhq.com/blog/mcp-vs-cli-token-efficiency/). Playwright full snapshots returned 42,333 tokens vs 4,076 with targeted `browser_find`, so query style matters as much as server choice. — [TestMu AI](https://www.testmuai.com/blog/chrome-devtools-mcp-vs-playwright-mcp/)
- **Skills are cheaper, but by less than often claimed.** A 2026 measurement of 6,434 public skills found a median of 78 tokens per skill vs 177.5 per MCP tool, about 2.28 times cheaper per unit. — [Towards AI](https://pub.towardsai.net/4f4bd109e294). Skill scripts' code does not enter context, only their output. — [DEV jimquote](https://dev.to/jimquote/claude-skills-vs-mcp-complete-guide-to-token-efficient-ai-agent-architecture-4mkf)
- **Claude Code mitigation.**
  - Tool search "is on by default." Servers' tool names are listed, and Claude searches and loads definitions via `ToolSearch`. It can be disabled with `ENABLE_TOOL_SEARCH=false`. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
  - Practitioners report that deferred loading cut overhead by about 85%. — [DEV andremmfaria](https://dev.to/andremmfaria/mcps-are-eating-your-context-window-and-what-to-do-about-it-1905)
  - Some say loaded definitions stay in context until compaction. — [DEV prefrontalsys](https://dev.to/prefrontalsys/i-deleted-all-my-mcp-servers-and-everything-got-faster-3k8l)
  - Older posts describe a switch to search when tool descriptions exceed about 10% of context. — [Towards AI](https://pub.towardsai.net/mcp-vs-skills-vs-subagents-when-each-one-wins-5d4ae967b6a8)
  - Posts measuring overhead without tool search may be outdated.
- **Practitioner advice:** enable servers selectively. One developer cut MCP usage from 82K to 5.7K tokens. — [Medium schwicht](https://medium.com/@schwicht/understanding-claude-skills-what-they-are-how-they-work-and-the-token-economics-d2d92369b6e3). "I deleted all my MCP servers and everything got faster." — [DEV prefrontalsys](https://dev.to/prefrontalsys/i-deleted-all-my-mcp-servers-and-everything-got-faster-3k8l). "Claude Code skills just made half your MCP servers redundant." — [DEV stevengonsalvez](https://dev.to/stevengonsalvez/claude-code-skills-just-made-half-your-mcp-servers-redundant-41d5). A LangSmith CLI skill was preferred over the MCP server. — [DEV aviadr1](https://dev.to/aviadr1/langsmith-cli-why-lightweight-skills-crush-heavy-mcp-servers-context-is-all-you-need-1aeb)
- **Balanced view.** The New Stack and the MCP Dev Summit NA 2026 talk ("MCP vs Code Mode vs Skills") frame these as complementary: skills for procedures and knowledge, MCP for authenticated live systems, code mode and CLI for composability. — [The New Stack](https://thenewstack.io/skills-vs-mcp-agent-architecture/); [MCP Dev Summit slides](https://hosted-files.sched.co/mcpdevsummitna26/d8/MCP%20Dev%20Summit%20-%20MCP%20vs%20Code%20Mode%20vs%20Skills.pdf)
- **Context7's own evolution.** It now offers a CLI and a skills-based plugin alongside the MCP server. — [ChatForest](https://chatforest.com/reviews/context7-mcp-server/)

### Inferences
- The 2026 trend: vendors ship the same capability as MCP server + CLI + skill (Context7, Playwright CLI). Practitioners pick the lowest-context form their client supports.
- With tool search on by default, idle-server cost is much lower than the 2025 horror numbers. Per-call output size (page snapshots, large API responses) is now the bigger context drain.
- Large subagent and skill packs mostly cost metadata tokens (descriptions). Installing hundreds of agents still bloats the selection list and can hurt routing. This is inferred, not directly measured in sources found.

### Gaps
- No Anthropic-published benchmark of tool search token savings was retrieved. The relevant docs section was truncated in the fetch.
- No rigorous controlled study of skills vs MCP vs CLI task success rates was found; most evidence is single-developer measurement.
