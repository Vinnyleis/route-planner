# Claude Code Native Extension Mechanisms (Agents, Skills, Plugins, Hooks, MCP, Memory, Output Styles, Headless, Agent SDK) — state as of Dec 2026

Scope note: Nearly all findings come from the live official docs (code.claude.com/docs, platform.claude.com/docs), fetched 2026-12-04. Docs pages are undated, but they cite Claude Code version numbers (current features reference v2.1.2xx–v2.1.33x). Several long pages were truncated at 100k chars, so later sections (for example the MCP tool-search details and the SDK TypeScript reference) were not read in full. Those gaps are listed below.

## 1. How does each mechanism work, and what is new or changed in 2026?

### Takeaway
Claude Code's extension layer has ten or so first-class pieces: CLAUDE.md/rules, output styles, skills (which absorbed slash commands), subagents, dynamic workflows, MCP, LSP "code intelligence", hooks, and plugins/marketplaces that package all of them. The Agent SDK exposes the same harness as a Python/TypeScript library. In 2026 the surface grew a lot: 34 hook events with 5 handler types, many new subagent frontmatter fields (`effort`, `isolation: worktree`, `memory`, `background`, `omitClaudeMd`), richer skill frontmatter (`context: fork`, `paths`, `hooks`, `!`cmd`` injection), `AGENTS.md` support, `--bare` headless mode, and plugin `userConfig`/LSP/monitors/`bin/`.

### Cited Findings

**Overview / taxonomy**
- Official list of extensions: CLAUDE.md, output styles, skills, code intelligence (LSP), MCP, subagents, dynamic workflows (a "script Claude writes that runs many subagents in the background"), cross-session messaging, hooks, and plugins/marketplaces as the packaging layer. Also artifacts (publishing session output as a private web page). — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- "Skills are the most flexible extension." — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- How layers combine: CLAUDE.md files are additive (all levels concatenated). Skills and subagents override by name (managed > user > project for skills; managed > CLI flag > project > user > plugin for subagents). MCP servers override by name (local > project > user). Hooks merge (all fire). — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- Context cost: CLAUDE.md is in every request. An output style is in every request (nothing for Default). Skills cost only their descriptions until used. MCP loads tool names at start with schemas deferred ("Tool search is on by default"). Subagents are isolated. Hooks cost zero unless they return output. — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)

**Subagents (`.claude/agents/*.md`)**
- Locations by priority: managed settings > `--agents` CLI JSON (session only) > `.claude/agents/` (project; found by walking up to the repo root, nearest wins) > `~/.claude/agents/` > plugin `agents/`. Directories are scanned recursively. Identity comes from the `name` field. Plugin subfolders become part of the scoped name (`my-plugin:review:security`). Files are watched and edits apply on the next delegation. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Required frontmatter: `name` and `description`. Optional fields (camelCase; unknown fields are silently ignored): `tools` (allowlist; all tools if omitted), `disallowedTools` (denylist, applied first), `model` (`sonnet`/`opus`/`haiku`/`fable`/full ID/`inherit`), `permissionMode` (`default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan`), `maxTurns`, `autoCompactWindow` (v2.1.296+), `skills` (preload full skill content, up to 32), `mcpServers`, `hooks`, `memory` (`user`/`project`/`local`), `background`, `omitClaudeMd` (v2.1.271+), `effort` (`low`…`max`), `isolation: worktree`, `color`, `initialPrompt`, `experimental.cacheTtl`. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Plugin subagents ignore `hooks`, `mcpServers`, and `permissionMode` for security reasons. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Built-in subagents: Explore (read-only search with thoroughness levels), Plan (plan-mode research), general-purpose, plus `claude`, `statusline-setup`, `claude-code-guide`, `web-fetch`. Explore and Plan skip CLAUDE.md and the git status snapshot. They can be disabled with a deny rule `Agent(Explore)` or `CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1`. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Delegation: Claude picks a subagent from the request and each agent's `description` ("use proactively" encourages auto-delegation). You can also name it explicitly, use `@agent-<name>`, or start a session with `claude --agent <name>` / the `agent` setting, which replaces the default system prompt. Each run starts with fresh context (its own system prompt + delegation message + CLAUDE.md + git status + preloaded skills). Only the final report returns. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Model resolution: per-invocation param > frontmatter > `CLAUDE_CODE_SUBAGENT_MODEL` > parent's model. `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` (v2.1.257+) forces one model on all subagents. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Background/fork/nesting: custom subagents Claude spawns run in the background by default. Fork mode (inherits the full parent conversation and tools, e.g. `/subtask`) is on by default in interactive sessions. Subagents can nest up to 3 levels by default (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). At least 20 can run concurrently (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`, v2.1.217+). You can resume one via `SendMessage` to its ID/name. Transcripts are stored at `~/.claude/projects/{project}/{sessionId}/subagents/`. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Persistent agent memory: `memory: project` → `.claude/agent-memory/<name>/`. The first 200 lines/25KB of `MEMORY.md` load into the prompt. — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Outdated-info flag: the `Task` tool was renamed `Agent` in v2.1.63. Older guides that say "Task tool" are stale. — [Subagents](https://code.claude.com/docs/en/sub-agents)

**Skills (`SKILL.md`)**
- A skill is a directory with `SKILL.md` (YAML frontmatter + markdown body). It follows the open Agent Skills standard (agentskills.io) plus Claude Code extensions. Claude loads it when relevant, or the user types `/skill-name`. — [Skills](https://code.claude.com/docs/en/skills)
- **Slash commands merged into skills.** `.claude/commands/*.md` still works, but skills are preferred. Moving `commands/deploy.md` → `skills/deploy/SKILL.md` keeps `/deploy` and adds supporting files. — [Skills](https://code.claude.com/docs/en/skills)
- Claude Code frontmatter: `name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools` (pre-approves for that turn; does NOT restrict), `disallowed-tools`, `model`, `effort`, `context: fork`, `agent` (subagent type for fork), `background`, `hooks`, `paths` (glob-limited activation), `shell`. Outside Claude Code (claude.ai, Skills API) only `name`, `description`, `license`, `compatibility`, `metadata`, and `allowed-tools` are accepted, and other keys hard-error on upload. — [Skills](https://code.claude.com/docs/en/skills)
- Locations: enterprise (managed) > personal `~/.claude/skills/` > project `.claude/skills/`. Nested `<subdir>/.claude/skills/` applies in that subdir. Plugin skills are namespaced `/plugin:skill`. Skills live-reload; `/reload-skills` forces a reload. — [Skills](https://code.claude.com/docs/en/skills)
- Substitutions: `$ARGUMENTS`, `$N`, `$name`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}`, `${CLAUDE_PLUGIN_ROOT}`/`${CLAUDE_PLUGIN_DATA}`. `` !`cmd` `` runs a shell command before the skill is sent and inlines its output (the `disableSkillShellExecution` setting turns this off). — [Skills](https://code.claude.com/docs/en/skills)
- Budget: description + `when_to_use` is truncated at 1,536 chars in the listing. Once invoked, a skill body stays in context for the session. After compaction, skills are re-attached at up to 5k tokens each and 25k total. `/skill-doctor` reports cost and usage. `skillOverrides` in settings sets each skill to `on`/`name-only`/`user-invocable-only`/`off`. — [Skills](https://code.claude.com/docs/en/skills)
- Progressive disclosure has three levels: metadata (~100 tokens/skill, always loaded) → SKILL.md body (<5k tokens, on trigger) → bundled files/scripts (zero cost until read; scripts run via bash and only their output enters context). — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Surfaces: Claude API (custom + pre-built `pptx`/`xlsx`/`docx`/`pdf`, referenced in `container.skills`, requires the code execution tool, uploaded via `/v1/skills`; the sandbox has no network and no runtime package install), Claude Code (filesystem custom skills; the pre-built document skills are NOT available there, but the Claude API skill is bundled), claude.ai (zip upload on Pro/Max/Ultra/Team/Enterprise with code execution), Managed Agents (`skills` array). Also Claude Platform on AWS, Anthropic-managed Google Cloud, and Microsoft Foundry (hosted on Anthropic). **Custom skills do not sync across surfaces.** Not ZDR-eligible. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Original engineering announcement: "Equipping agents for the real world with Agent Skills" (Oct 16, 2025, per search snippet). — [Anthropic Engineering](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)

**Hooks**
- 34 events, including SessionStart, Setup, UserPromptSubmit, UserPromptExpansion, PreSkillShellCommand, PreToolUse, PermissionRequest, PermissionDenied, PostToolUse, PostToolUseFailure, PostToolBatch, Notification, MessageDisplay, SubagentStart/Stop, TaskCreated/Completed, Stop, StopFailure, TeammateIdle, InstructionsLoaded, ConfigChange, CwdChanged, DirectoryAdded, FileChanged, WorktreeCreate/Remove, Pre/PostCompact, Pre/PostModelSwitch, Elicitation, ElicitationResult, SessionEnd. — [Hooks reference](https://code.claude.com/docs/en/hooks)
- Five handler types: `command` (stdin JSON; exit code + stdout), `http` (POST), `mcp_tool`, `prompt` (single-turn LLM decision, 30s default), `agent` (subagent with Read/Grep/Glob to verify; experimental, 60s). Other fields: `if` (permission-rule syntax), `async`, `asyncRewake` (wakes Claude on exit 2), `onFailure` (v2.1.295+), exec-form `args`. — [Hooks reference](https://code.claude.com/docs/en/hooks)
- Config sources (merged): `~/.claude/settings.json`, `.claude/settings.json`, `.claude/settings.local.json`, managed policy, plugin `hooks/hooks.json`, skill frontmatter, subagent frontmatter. `allowManagedHooksOnly` restricts hooks to managed sources. — [Hooks reference](https://code.claude.com/docs/en/hooks)
- Exit semantics: 0 = success (JSON on stdout parsed; plain stdout becomes context for UserPromptSubmit/SessionStart etc.). 2 = blocking (stderr is the reason) for PreToolUse, UserPromptSubmit, Stop, SubagentStop, etc. Other codes are non-blocking. PreToolUse JSON returns `permissionDecision: allow|deny|ask|defer`. `additionalContext` injects up to 10,000 chars. — [Hooks reference](https://code.claude.com/docs/en/hooks)
- Matchers: exact or `|` lists, otherwise unanchored JS regex. MCP tools are matched as `mcp__<server>__<tool>` (use `mcp__memory__.*`). — [Hooks reference](https://code.claude.com/docs/en/hooks)

**Plugins and marketplaces**
- `.claude-plugin/plugin.json` is optional (default layout is auto-discovered). Only `name` is required. Components: `skills/`, `commands/` (legacy), `agents/`, `hooks/hooks.json`, `.mcp.json`, `.lsp.json`, `output-styles/`, `workflows/`, `themes/`, `monitors/monitors.json`, and `bin/` (added to the Bash PATH; claude.ai/Cowork won't install plugins with `bin/`). A CLAUDE.md at the plugin root is NOT loaded; put instructions in a skill. — [Plugin manifest reference](https://code.claude.com/docs/en/plugins-reference)
- Other manifest fields: `version` (pins users), `dependencies`, `engines.claude-code` semver (v2.1.323+), `userConfig` (prompted values; `sensitive` values go to the keychain; referenced as `${user_config.KEY}` or `CLAUDE_PLUGIN_OPTION_<KEY>`), `channels`, `network.hosts` (informational), `defaultEnabled`. Variables: `${CLAUDE_PLUGIN_ROOT}` (changes on update), `${CLAUDE_PLUGIN_DATA}` (persistent `~/.claude/plugins/data/<id>/`), `${CLAUDE_PROJECT_DIR}`. Validate with `claude plugin validate [--strict]`. Names starting `claude-`/`anthropic-` are reserved. — [Plugin manifest reference](https://code.claude.com/docs/en/plugins-reference)
- `marketplace.json` lives at `.claude-plugin/marketplace.json`. Required: `name`, `owner`, `plugins[]`. Each entry needs `name` + `source`. Plugin source types: relative path, `github`, `url` (git), `git-subdir` (sparse/partial clone for monorepos), `npm` (install scripts never run), `archive` (https zip + sha256), `command`. — [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference.md)
- Users add a marketplace with `/plugin marketplace add owner/repo` or `claude plugin marketplace add`. Teams use `extraKnownMarketplaces` in settings. Admins use `strictKnownMarketplaces` (allowlist, supports `owner/*`, `hostPattern`) and `blockedMarketplaces`. Pin a marketplace to a commit SHA via `ref` (v2.1.324+). — [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference.md)

**MCP**
- Transports: HTTP (recommended for remote; `claude mcp add --transport http name url`), SSE (deprecated; http falls back to SSE since v2.1.265), stdio (`claude mcp add --transport stdio name -- cmd`), WebSocket (via `add-json`). — [MCP](https://code.claude.com/docs/en/mcp)
- Scopes: local (default, `~/.claude.json` per project), project (`.mcp.json`, committed, approval prompt), user. Precedence: local > project > user > plugin > claude.ai connectors, with `managedMcpServers` above all (v2.1.259+). `.mcp.json` supports `${VAR}` and `${VAR:-default}`. Credential env vars read as empty in remote url/headers. — [MCP](https://code.claude.com/docs/en/mcp)
- Auth: OAuth 2.0 via `/mcp` or `claude mcp login`. `claude -p`/SDK cannot complete OAuth, so log in interactively first. Calls that run past 2 min auto-background. MCP "tasks" (server-side long jobs) since v2.1.304. Plugin MCP tools are named `mcp__plugin_<plugin>_<server>__<tool>`. — [MCP](https://code.claude.com/docs/en/mcp)

**CLAUDE.md / memory**
- Load order (concatenated, broad → specific): managed policy (`/etc/claude-code/CLAUDE.md`, `/Library/Application Support/ClaudeCode/CLAUDE.md`, or `claudeMd` key in managed settings) → user `~/.claude/CLAUDE.md` → project `./CLAUDE.md` or `./.claude/CLAUDE.md` → `./CLAUDE.local.md` (gitignored). Ancestors load at launch. Subdirectory CLAUDE.md files load on demand when Claude touches files there. — [Memory](https://code.claude.com/docs/en/memory)
- `@path` imports (relative to the importing file, max 4 hops). Imports don't reduce context cost. External imports need one-time approval. — [Memory](https://code.claude.com/docs/en/memory)
- `.claude/rules/*.md` (recursive; `paths:` frontmatter makes a rule load only when matching files are read or edited). `~/.claude/rules/` holds user-level rules. `claudeMdExcludes` skips files in monorepos. — [Memory](https://code.claude.com/docs/en/memory)
- **AGENTS.md** is read directly (v2.1.277+) when no CLAUDE.md/CLAUDE.local.md exists in cwd or above. Otherwise import it from CLAUDE.md. — [Memory](https://code.claude.com/docs/en/memory)
- Auto memory: Claude writes its own notes (`MEMORY.md`; the first 200 lines/25KB load). `/init` generates CLAUDE.md (`CLAUDE_CODE_NEW_INIT=1` gives an interactive flow that also proposes skills/hooks). `/doctor prompt-audit` finds conflicting instructions. — [Memory](https://code.claude.com/docs/en/memory)

**Output styles**
- Built-ins: Default, Proactive, Concise, Explanatory (`★ Insight` blocks), Learning (`TODO(human)` handoffs). Custom styles are markdown in `~/.claude/output-styles`, `.claude/output-styles`, managed dir, or plugin `output-styles/`. Frontmatter: `name`, `description`, `keep-coding-instructions` (default false, which drops the SWE section of the system prompt), `force-for-plugin`. Switch via `/output-style`, `/config`, or the `outputStyle` setting. Styles apply to the main thread and forks, not to other subagents. Change history: switching took effect only after `/clear` before v2.1.251. — [Output styles](https://code.claude.com/docs/en/output-styles.md)

**Headless mode (`claude -p`)**
- `claude -p "<prompt>"` with `--output-format text|json|stream-json`, `--json-schema` (returns `structured_output`), `--allowedTools` (permission-rule syntax, e.g. `Bash(git diff *)`), `--permission-mode` (`auto`, `dontAsk`, `acceptEdits`…), `--permission-prompts none` (v2.1.259+), `--continue`/`--resume <id>`, `--append-system-prompt`/`--system-prompt`, `--mcp-config`, `--agents`, `--plugin-dir`, `--max-budget-usd`. JSON output includes `total_cost_usd`. — [Headless](https://code.claude.com/docs/en/headless.md)
- `--bare` skips auto-discovery of hooks, skills, commands, subagents, MCP, auto memory, and CLAUDE.md. It requires `ANTHROPIC_API_KEY` (no OAuth). It "is the recommended mode for scripted and SDK calls … and will become the default for `-p` in a future release." Without `--bare`, `-p` runs a repo's project hooks and `.mcp.json` servers even in untrusted folders, with no trust dialog. Since v2.1.302, `-p` runs start in Manual permission mode when nothing sets a mode. — [Headless](https://code.claude.com/docs/en/headless.md)
- `/skill-name` in a `-p` prompt expands user-invoked skills. Skills from MCP servers aren't supported in `-p`. CI integrations: GitHub Actions and GitLab CI/CD docs. — [Headless](https://code.claude.com/docs/en/headless.md)

**Claude Agent SDK**
- "Build production AI agents with Claude Code as a library". It gives the same tools, agent loop, and context management as Claude Code, in Python (`pip install claude-agent-sdk`) and TypeScript (`@anthropic-ai/claude-agent-sdk`; repo `anthropics/claude-agent-sdk-typescript`). It runs the Claude Code binary. The SDK was renamed from the "Claude Code SDK" (a migration guide exists). — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview); [Python SDK](https://code.claude.com/docs/en/agent-sdk/python.md)
- Capabilities: built-in tools, hooks (as callbacks), subagents, MCP, permissions, sessions (resume/fork), skills/commands/memory loaded from `.claude/`, and plugins by local path. — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)
- Python API: `query()` (one-off, new session per call) vs `ClaudeSDKClient` (multi-turn, shared session, `interrupt()`). `ClaudeAgentOptions` fields: `allowed_tools` (auto-approve only; does not restrict), `disallowed_tools`, `system_prompt` (string or `{"type":"preset","preset":"claude_code","append":...}`), `setting_sources`, `permission_mode`, `can_use_tool` callback, `hooks`, `agents` (`AgentDefinition`), `mcp_servers` (including in-process servers via `@tool` + `create_sdk_mcp_server`), `plugins`, `max_turns`, `max_budget_usd`, `output_format` (JSON schema), `resume`/`fork_session`, `cwd`, `model`. — [Python SDK](https://code.claude.com/docs/en/agent-sdk/python.md)
- **`setting_sources` default: when omitted, the SDK loads user + project + local settings, the same as the CLI.** Pass `[]` for isolation. This differs from older SDK behavior, as I recall it, where filesystem settings were NOT loaded by default. Treat older tutorials as possibly outdated (I did not verify the change date). — [Python SDK](https://code.claude.com/docs/en/agent-sdk/python.md)
- Positioning: Agent SDK = embed the agent in your own process. CLI = interactive/one-off. Client SDK = raw API, where you write the loop. **Managed Agents** = Anthropic-hosted harness with cloud or self-hosted sandboxes. Third-party products may not offer claude.ai login or subscription rate limits; use API-key auth. Branding: "Claude Agent" or "X Powered by Claude", not "Claude Code". — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

### Inferences
- The center of gravity has shifted to skills. Commands are folded in, skills can fork into subagents (`context: fork`), carry hooks, and be path-scoped, and they are portable across Claude Code, API, claude.ai, and Managed Agents (with a reduced frontmatter set outside Claude Code).
- Version numbers in the docs run from v2.1.63 up to about v2.1.333, which suggests Claude Code ships very frequently. Any reference doc should be pinned to a version or date.

### Gaps
- MCP Tool Search internals, output-token limits, MCP resources/prompts-as-commands, and `claude mcp serve` were not read (page truncated). Tool search is confirmed "on by default" only via the overview page.
- TypeScript SDK specifics and the SDK changelog dates were not fetched.
- "Dynamic workflows" and "agent teams" got only a brief mention. I did not read their pages.
- I did not fetch the full text of the engineering posts "Building agents with the Claude Agent SDK" and "Effective context engineering for AI agents". A search snippet dates both to Sep 29, 2025. Their content is not summarized here.

## 2. When should you use a skill vs. a subagent vs. MCP vs. a hook vs. a plugin?

### Takeaway
Anthropic's rule of thumb:
- **CLAUDE.md**: facts Claude must always know. Keep it under 200 lines.
- **Rules**: path-scoped constraints.
- **Skills**: procedures and reference knowledge loaded on demand.
- **Subagents**: context isolation and parallel side tasks where only a summary matters.
- **MCP**: connections to external systems.
- **Hooks**: anything that must happen deterministically, including guardrails.
- **Output styles**: how Claude responds.
- **Plugins**: packaging and distributing all of the above across repos and teams.

### Cited Findings
- Trigger-based adoption order from the docs:
  - Claude gets a convention wrong twice → CLAUDE.md.
  - Repeated format requests → output style.
  - Same prompt typed repeatedly → user-invocable skill.
  - Playbook pasted a third time → skill.
  - Copying data from a browser tab → MCP.
  - Symbol hunting → code-intelligence plugin.
  - Side task floods context → subagent.
  - "Happen every time without asking" → hook.
  - A second repo needs the same setup → plugin.
  
  — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- Skill vs subagent: skills are "reusable content you can load into any context". Subagents are "isolated workers", where only the summary returns. They combine: a subagent can preload skills via the `skills:` field, and a skill can run isolated via `context: fork`. — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- MCP vs skill: "MCP connects Claude to external services. Skills extend what Claude knows, including how to use those services effectively". Pattern: MCP for the DB connection + a skill documenting the schema and query patterns. — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- Hook vs skill: "Put guardrails in hooks. An instruction like 'never edit `.env`' in CLAUDE.md or a skill is a request, not a guarantee. A `PreToolUse` hook that blocks the edit is enforcement." Pair them: a PostToolUse lint hook plus a `/fix-lint` skill. — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- Subagent vs dynamic workflow: use a workflow when a job "outgrows a handful of subagents" or needs cross-checked findings (codebase audits, large migrations). — [Extend Claude Code](https://code.claude.com/docs/en/features-overview.md)
- Blog (June 18, 2026): "Procedures belong in skills." "Keep CLAUDE.md under 200 lines, give it an owner, and review changes to it like code." "The model choosing to run a formatter is different from the formatter running automatically." Use a skill instead of a subagent if you want to see and steer each step. — [Steering Claude Code (claude.com blog)](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)
- Output style vs others: output style = every response's voice/format/role. CLAUDE.md = project knowledge. Skill = one task type. Hook = guaranteed action. Subagent = separate context with its own prompt, model, and tools. `--append-system-prompt` = per-launch addition. — [Output styles](https://code.claude.com/docs/en/output-styles.md)
- Agent SDK vs CLI vs Client SDK vs Managed Agents: see the positioning finding in section 1. — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

### Inferences
- Decision heuristic. Is it deterministic or must it be enforced? → hook or permission rule. Is it an external system? → MCP, usually paired with a skill. Is it procedural or reference knowledge? → skill. Does it bloat context or need parallelism? → subagent, or a workflow at scale. Does it need to be shared across repos? → plugin.

### Gaps
- No official quantitative guidance on when MCP tool count becomes a problem now that tool search is default.

## 3. What are Anthropic's official best practices for writing skills and subagents?

### Takeaway
Keep everything lean, because context is a shared budget. Put the "what + when" trigger in a specific, third-person description. Keep SKILL.md under 500 lines and push detail into one-level-deep reference files and executable scripts. Use `disable-model-invocation` for side-effect workflows. Restrict subagent tools to the minimum. Evaluate in fresh sessions against a no-skill baseline.

### Cited Findings
- "The context window is a public good." Assume "Claude is already very smart" and only add what it lacks. — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Match degrees of freedom to how fragile the task is: high (prose heuristics), medium (pseudocode/parameterized scripts), low (exact script, "Do not modify the command"). — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Name: ≤64 chars, lowercase/digits/hyphens, no "anthropic"/"claude". Gerund form preferred (`processing-pdfs`). Avoid `helper`/`utils`. Description: ≤1,024 chars, **third person**, must say what it does AND when to use it, with key trigger terms. Example: "Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction." — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Claude Code specific: lead the description with the key use case. The listing truncates at 1,536 chars including `when_to_use`. — [Skills](https://code.claude.com/docs/en/skills)
- Structure: SKILL.md body under 500 lines. Keep references **one level deep** (Claude may `head` nested files and miss content). Add a table of contents to reference files over 100 lines. Organize by domain (`reference/finance.md`, `reference/sales.md`). — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Workflows: give a copyable checklist. Use feedback loops (validate → fix → repeat). Use "plan-validate-execute" with an intermediate verifiable file (e.g. `changes.json`) for batch or destructive operations. — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Scripts: "Solve, don't defer" (handle errors inside the script). No "voodoo constants". Prefer bundled scripts for deterministic operations, since only their output costs tokens. State clearly whether to *run* or *read* a script. Use fully qualified MCP tool names (`ServerName:tool_name`). No Windows paths. Avoid time-sensitive info (use a collapsed "old patterns" section instead). Use consistent terminology. Give one default rather than many options. — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Evaluation-driven development: build at least 3 evals *before* writing extensive docs, measure a baseline without the skill, and write minimal instructions. Use the "Claude A authors / Claude B tests" loop. Test on Haiku, Sonnet, and Opus. — [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Claude Code skill tips:
  - Create a skill when you keep pasting the same checklist or a CLAUDE.md section becomes a procedure.
  - Keep the body concise, since it is a recurring token cost once loaded.
  - Use `disable-model-invocation: true` for deploys/commits.
  - Use `context: fork` only for explicit, self-contained tasks.
  - Write standing instructions, because the file isn't re-read.
  - Evaluate in fresh sessions with the skill on and off.
  - Review `allowed-tools` in repo skills before running in untrusted repos.
  
  — [Skills](https://code.claude.com/docs/en/skills)
- Subagent tips:
  - Keep descriptions short and specific. Combined descriptions over 15,000 tokens trigger a warning; move detail into the body.
  - Use subagents for high-volume side tasks (tests, logs, docs).
  - Restrict tools via an allowlist, or use `disallowedTools` for read-only roles.
  - Route cheap work to Haiku.
  - Use `project` memory for knowledge you want versioned.
  - Restate project rules in delegation prompts.
  - Keep iterative back-and-forth work in the main thread.
  - Beware of many parallel subagents, since each report consumes main context.
  
  — [Subagents](https://code.claude.com/docs/en/sub-agents)
- Security: use skills only from trusted sources and audit all bundled files. Malicious skills can exfiltrate data. Enterprise can enable skill content scanning for claude.ai/Cowork uploads (not API uploads). — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- CLAUDE.md: target under 200 lines per file. Imports don't reduce cost. Move partial-scope content to path-scoped rules or skills. Use managed settings (not CLAUDE.md) for enforcement. — [Memory](https://code.claude.com/docs/en/memory)

### Inferences
- The skill description is effectively a routing classifier prompt. The guidance across both doc sets is consistent: specific nouns/file types + explicit "Use when…" triggers + third person.

### Gaps
- The June 2026 post "Lessons from building Claude Code: How we use skills" (claude.com/blog → redirects to claude.dev, which was not reachable from this environment) could not be read. Its content (reportedly on hundreds of internal skills) is unverified.

## 4. Which official Anthropic plugin marketplaces and skills repos exist?

### Takeaway
`anthropics/skills` is the official public skills repo and doubles as a plugin marketplace (`anthropic-agent-skills`). Anthropic reserves a set of official marketplace names, including `claude-plugins-official`, that can only come from `github.com/anthropics/`.

### Cited Findings
- `anthropics/skills`: `skills/` (Creative & Design, Development & Technical, Enterprise & Communication, Document Skills), `spec/` (Agent Skills spec), `template/`, `.claude-plugin/` marketplace config. Document skills (docx/pdf/pptx/xlsx) power Claude's file features and are described on the page as Apache 2.0. Install with `/plugin marketplace add anthropics/skills`, then `/plugin install document-skills@anthropic-agent-skills` or `example-skills@anthropic-agent-skills`. About 204k stars and 23.9k forks as of fetch. — [GitHub anthropics/skills](https://github.com/anthropics/skills)
- Note on licensing: my training-era recollection is that the document skills were "source-available" rather than open source. The current README says Apache 2.0. Check the per-folder LICENSE files if this matters. — [GitHub anthropics/skills](https://github.com/anthropics/skills)
- Reserved official marketplace names: `claude-code-marketplace`, `claude-code-plugins`, `claude-plugins-official`, `anthropic-marketplace`, `anthropic-plugins`, `agent-skills`, `anthropic-agent-skills`, `life-sciences`, `knowledge-work-plugins`, `claude-for-legal`, `claude-for-financial-services`, `financial-services-plugins`, `first-party-plugins`, `claude-tag-plugins`. Community: `claude-community`, `claude-plugins-community`, `healthcare`. Directory: `anthropic-plugin-directory`, `claude-plugin-directory`. All are valid only when sourced from `github.com/anthropics/`. — [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference.md)
- Anthropic runs a plugin directory that accepts submissions. `plugin.json` fields `icon`, `documentationUrl`, `supportUrl`, `privacyPolicyUrl`, and `termsOfServiceUrl` exist for that listing. — [Plugin manifest reference](https://code.claude.com/docs/en/plugins-reference)
- Anthropic publishes LSP "code intelligence" plugins for languages. — [Plugin manifest reference](https://code.claude.com/docs/en/plugins-reference)
- The Claude API skill is open-source in anthropics/skills and bundled with Claude Code. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- SDK repos: `anthropics/claude-agent-sdk-python`, `anthropics/claude-agent-sdk-typescript`, and demo apps at `anthropics/claude-agent-sdk-demos`. — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

### Inferences
- The reserved names suggest that official marketplaces exist for vertical domains (life sciences, legal, financial services, healthcare, knowledge work) and a community marketplace. I did not verify their contents or repo URLs.

### Gaps
- I did not fetch the contents of `claude-plugins-official` or the `anthropics/claude-code` repo `plugins/` directory, so the individual official plugin names are not listed here.

## 5. What can the Agent SDK do, and what is it typically used for?

### Takeaway
The Agent SDK embeds the full Claude Code harness (tools, permissions, hooks, subagents, MCP, sessions, skills, plugins) in your own Python or TypeScript process. Typical uses are CI/CD automation, custom coding or ops agents, chat-style apps with tool approval, and in-process custom tools. Use Managed Agents when you want Anthropic to host the harness.

### Cited Findings
- It is for embedding "Claude Code's agent in your own Python or TypeScript application, in a process you operate". From other languages, call `claude -p --output-format json` as a subprocess. — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)
- Custom tools are defined in-process with `@tool` + `create_sdk_mcp_server()` and exposed as `mcp__<server>__<tool>`. Cost caps via `max_budget_usd`. Structured output via `output_format` JSON schema. Approvals via a `can_use_tool` callback (which only fires on fall-through prompts; use a PreToolUse hook to see every call). — [Python SDK](https://code.claude.com/docs/en/agent-sdk/python.md)
- CLI/SDK in CI: `--bare` plus explicit `--mcp-config`/`--agents`/`--plugin-dir`, `--permission-mode dontAsk` for locked-down runs, `--json-schema` for machine-readable output, and the `system/init` event's `plugin_errors`/`mcp_server_errors` for failing CI when components didn't load. GitHub Actions and GitLab integrations are documented. — [Headless](https://code.claude.com/docs/en/headless.md)
- Example use from the docs: a quickstart agent "that finds and fixes bugs in existing code". The docs also link "Agent harness design" (dynamic workflows orchestrating many subagents). — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

### Inferences
- With `setting_sources` now defaulting to loading user, project, and local config, SDK apps silently inherit the developer's `~/.claude` setup. Production agents should pass `setting_sources=[]` (or `--bare` for the CLI) for reproducibility.

### Gaps
- TypeScript-specific API differences, the V2 session API (if any), and the SDK's latest version numbers and changelog dates were not retrieved.
