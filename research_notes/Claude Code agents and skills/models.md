# Models for agentic coding with Claude Code (main agent vs. subagent vs. orchestrator), state as of 2026-12-04

Notes on method and reliability:
- Primary sources used: Claude Code docs (code.claude.com), Anthropic model/announcement pages, and the Claude API reference bundled with Claude Code's `claude-api` skill (pricing table marked "cached: 2026-11-03"). These are the most reliable inputs.
- Benchmark aggregators (llm-stats.com, morphllm.com) could not be fetched from this session: their hosts were blocked by the session's network allowlist. Figures attributed to them below come only from search-result summaries and are marked as unverified.
- Benchmark versioning in late 2026 is fragmented. Anthropic and OpenAI now report on Terminal-Bench 4.0, FrontierCode, and SWE-bench Pro. Many third-party sites still report Terminal-Bench 2.0/2.1 and SWE-bench Verified, so their scores are not comparable with the vendor figures. Anthropic did not report SWE-bench Verified for Opus 5.5 (per secondary reporting).

## 1. Which Claude model for the main loop vs. subagents? What Anthropic's docs recommend (aliases, opusplan, per-subagent `model:`)

### Takeaway
Anthropic's current default and recommended main model for everyday work is Opus 5.5. Fable 5.2 is the top tier, for the hardest, longest-running and orchestration-heavy jobs, and must be selected explicitly. Sonnet 5.5 is the "daily coding" alias. Anthropic's model page positions Haiku 5.5 as the subagent, compaction and summarization model paired with Opus 5.5 or Sonnet 5.5. In Claude Code, subagents inherit the main model unless a `model:` field, a per-call model parameter, or `CLAUDE_CODE_SUBAGENT_MODEL` says otherwise. To save cost you must pin cheaper models on subagents yourself.

### Cited Findings
**Aliases and defaults**
- Claude Code aliases on the Anthropic API resolve as `opus` → Opus 5.5, `sonnet` → Sonnet 5.5, `haiku` → Haiku 5.5, `best` = `opus`, `fable` → Fable 5.2. Fable is "for your hardest, longest-running tasks". `sonnet` is "for daily coding", `opus` "for complex reasoning", and `haiku` "for simple tasks". — [Claude Code model config](https://code.claude.com/docs/en/model-config)
- Alias targets differ by provider. On Amazon Bedrock, `sonnet` = Sonnet 4.5 and `haiku` = Haiku 4.5. On Claude Platform on AWS, `sonnet` = Sonnet 4.6 and `haiku` = Haiku 4.5. On Vertex/Foundry, `sonnet` = Sonnet 5.5 and `haiku` = Haiku 4.5. `opus` = Opus 5.5 everywhere. You can pin targets with `ANTHROPIC_DEFAULT_{OPUS,SONNET,HAIKU,FABLE}_MODEL`. — [Claude Code model config](https://code.claude.com/docs/en/model-config)
- No Fable model is the default on any plan or provider, so you have to select it (`/model fable`, v2.1.321+). Docs recommend it for "outcome-focused tasks, ambiguous problems (root-cause analysis, outage debugging, architecture), and large tasks you would normally split up". Docs also say Fable "verifies its own work with less prompting", so verification reminders can be skipped. Fable usage may bill to usage credits instead of plan limits (the picker shows "Requires usage credits"). — [Claude Code model config](https://code.claude.com/docs/en/model-config)
- Anthropic's Fable page FAQ recommends "starting with Claude Opus 5.5 for most everyday coding and knowledge work". It describes Fable 5.2 as a strong lead agent that can run ambiguous engineering work for days and "coordinate hundreds or more than a thousand subagents". — [Anthropic: Claude Fable](https://anthropic.com/claude/fable)
- The Claude API reference calls Opus 5.5 "the current Opus and the default model". — Claude API reference bundled in Claude Code's `claude-api` skill (v2.1.336, model table cached 2026-11-03). Public equivalent: [platform.claude.com models overview](https://platform.claude.com/docs/en/about-claude/models/overview) (not fetched directly).

**opusplan**
- `opusplan` uses `opus` in plan mode, then switches to `sonnet` for execution. `opusplan[1m]` requests the 1M window in plan mode (v2.1.265+). — [Claude Code model config](https://code.claude.com/docs/en/model-config)

**Per-subagent `model:` and effort**
- A subagent's `model` field accepts `sonnet`/`opus`/`haiku`/`fable`, a full ID (e.g. `claude-opus-5-5`), or `inherit`. If the field is omitted, the subagent runs on the model of the conversation that spawns it. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- Model precedence, highest first: (1) the per-invocation `model` parameter Claude passes on the Agent tool call (aliases only), (2) the `model` field in the definition, (3) `CLAUDE_CODE_SUBAGENT_MODEL`, (4) the parent's model. Nested subagents with `inherit` or no field use their parent subagent's model. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- To force one model on every subagent, teammate and workflow agent, set `CLAUDE_CODE_SUBAGENT_MODEL=haiku` plus `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` (v2.1.257+). Force ignores `model` fields and per-call parameters. `CLAUDE_CODE_SUBAGENT_MODEL` alone does not change Explore or Plan. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- Subagent frontmatter supports `effort: low|medium|high|xhigh|max`. A subagent on a different model from the main session does not inherit the session effort level, so docs say to set the field. `CLAUDE_CODE_SUBAGENT_EFFORT` is the env fallback. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- In the `/model` picker, subagents that inherit the main model follow a `/model` switch. The docs say to set `model` in a subagent's definition "to keep it on a smaller model". — [Claude Code model config](https://code.claude.com/docs/en/model-config)

**Built-in subagents**
- Explore runs on the parent's model by default. On a Claude subscription, a Console account, or an `ANTHROPIC_BASE_URL` gateway it runs on whatever `opus` resolves to. On Bedrock, Vertex-style Google Cloud, Foundry, Claude Platform on AWS, or Claude apps gateway it "stays on Fable". Plan and general-purpose use the parent's model. statusline-setup uses Sonnet. claude-code-guide and web-fetch use Haiku. To run Explore cheaper, define your own `Explore` subagent with `model: haiku`. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- The docs give no formal Opus/Sonnet/Haiku rule. They do suggest routing tasks to "faster, lower-cost models like Haiku" to control costs. Their examples use Haiku for lightweight utility agents and Sonnet for a read-only reviewer. A subagent's context window comes from its own model. Subagents inherit the main conversation's extended-thinking setting. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- Anthropic says Haiku 5.5 "pairs well with Opus 5.5 and Sonnet 5.5 as a subagent on coding work". It recommends Haiku 5.5 for compaction, summarization, classification and quick lookups, and **not** for complex agentic coding, where "Sonnet 5.5 and Opus 5.5 remain better". The page cites Devin CLI using Haiku 5.5 as a "sidekick" with Opus 5.5 as lead. — [Anthropic: Claude Haiku 5.5](https://www.anthropic.com/claude-haiku-5-5)
- Opus 5.5 launch customer quotes: Column says it "delegates to subagents far more effectively". Stripe reports that one Opus 5.5 Claude Code session directed a dozen more sessions during a 40-PR rebase, and all 40 passed CI. Clio reports 18+ hours unattended. GitHub says it used among the fewest tokens and steps they measured. — [Anthropic: Claude Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5)

**Orchestration limits**
- By default subagents can nest 3 layers deep (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). At least 20 can run concurrently (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`). Agent teams, background agents and cross-session messaging exist for multi-session orchestration. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)

### Inferences
- A docs-consistent default stack in late 2026:
  - Main loop or orchestrator: Opus 5.5 at medium/high effort.
  - Escalate to Fable 5.2 for multi-day, ambiguous or 100+-subagent orchestration.
  - Sonnet 5.5 for implementation subagents that need judgment.
  - Haiku 5.5 for search, exploration, summarization, log triage and doc-lookup subagents, plus a `model: haiku` override for Explore.
- `opusplan` targets an older cost gap, since Sonnet 5.5 ($2/$10) is now only half the price of Opus 5.5 ($4/$20). Opus 5.5 at lower effort may beat opusplan on cost per completed task. The API guidance supports this: it tells users to measure "the most capable model at lower effort" before building multi-model cascades, because prompt caches are model-scoped. This is untested here.
- On Bedrock and Foundry, `haiku` still resolves to Haiku 4.5 ($1/$5, 200K context, effort setting not supported). Bedrock users who want the cheap subagent tier should pin `ANTHROPIC_DEFAULT_HAIKU_MODEL` if Haiku 5.5 is offered there.

### Gaps
- I found no official Anthropic table that says "use model X for subagent type Y". The guidance is spread across the docs and the model pages.
- I could not confirm whether `opusplan` still maps execution to Sonnet 5.5 or has changed. The doc text says only `sonnet`.

## 2. Pricing, context windows, fast mode, effort levels

### Takeaway
All current Claude 5-family models have 1M-token context windows and 128K max output. Prices per 1M tokens (input/output): Fable 5.2 $8/$40, Opus 5.5 $4/$20, Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 (≤100K-token prompts). Fast mode costs 2x the standard price on Opus 5.5 and Fable 5.2. Effort levels run low→max, and the 5.5 models and Fable 5.2 default to `medium` in Claude Code.

### Cited Findings
**Price and context table** (Anthropic first-party API, $/1M tokens)

| Model | ID | Context | Input | Output | Cache read | Notes |
|---|---|---|---|---|---|---|
| Fable 5.2 | `claude-fable-5-2` | 1M | $8 | $40 | $0.20 | Released 2026-11-09. Fast mode $16/$80. US-only inference 1.1x |
| Fable 5.1 / Fable 5 | `claude-fable-5-1` / `claude-fable-5` | 1M | $10 | $50 | – | previous Fable tier |
| Opus 5.5 | `claude-opus-5-5` | 1M | $4 | $20 | $0.20 | Released 2026-09-22. Cache writes $5. Fast mode $8/$40 |
| Opus 5 / 4.8 / 4.7 / 4.6 | | 1M | $5 | $25 | $0.50 (Opus 5) | older |
| Sonnet 5.5 | `claude-sonnet-5-5` | 1M | $2 | $10 | $0.10 | cache writes $2.50 |
| Sonnet 5 | `claude-sonnet-5` | 1M | $2 | $10 | | |
| Sonnet 4.6 | `claude-sonnet-4-6` | 1M ([1m] variant in Claude Code) | $3 | $15 | | |
| Haiku 5.5 | `claude-haiku-5-5` | 1M | $0.10 (≤100K) / $0.50 (>100K) | $0.50 / $2.50 | $0.01 / $0.05 | Released 2026-10-07 |
| Haiku 4.5 | `claude-haiku-4-5` | 200K | $1 | $5 | $0.10 | still the `haiku` alias on Bedrock/Vertex/Foundry |

Sources for the table:
- Pricing and context for all models: Claude API reference in Claude Code's bundled `claude-api` skill (cached 2026-11-03).
- Opus 5.5 date, cache prices, and "~40% less than Opus 5 on typical workloads": [Anthropic Opus 5.5 announcement](https://www.anthropic.com/news/claude-opus-5-5).
- Haiku 5.5 tiered pricing, date, and "~75% less to run than Haiku 4.5": [Anthropic Haiku 5.5](https://www.anthropic.com/claude-haiku-5-5).
- Fable 5.2 pricing, date, and fast-mode price: [Anthropic Fable](https://anthropic.com/claude/fable).

**Context**
- Fable models, Sonnet 5+, Haiku 5.5 and Opus 4.7+ use the 1M window by default in Claude Code. On the Anthropic API there is no long-context premium above 200K, except Haiku 5.5's >100K tier. Opus 4.6 and Sonnet 4.6 need `[1m]`, and Sonnet 4.6 1M requires usage credits on all plans. — [Claude Code model config](https://code.claude.com/docs/en/model-config)

**Fast mode**
- Fast mode runs up to 2.5x faster output on Opus 5.5 ($8/$40) and Fable 5.2 ($16/$80). On Opus 5 it is a research preview at $10/$50. Fast mode on Opus 4.8 was removed on 2026-11-30. It is not available with Batch API or Priority Tier, and switching speed invalidates the prompt cache. — Claude API reference (bundled skill); [Anthropic Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5); [Anthropic Fable](https://anthropic.com/claude/fable)
- Fast mode is available in Claude Code (`/fast`). — [Anthropic Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5); [Claude Code model config](https://code.claude.com/docs/en/model-config)

**Effort levels**
- Fable models, Opus 5.5, Sonnet 5.5, Haiku 5.5, Opus 5, Sonnet 5, Opus 4.8 and Opus 4.7 support `low|medium|high|xhigh|max`. Opus 4.6 and Sonnet 4.6 have no `xhigh`.
- Claude Code defaults: Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5 default to `medium`. Opus 4.7 defaults to `xhigh`. Others default to `high`.
- Docs guidance by level: `medium` for day-to-day work with a clear scope; `high` for bug fixes where verification matters; `xhigh` for deeper reasoning; `max` for the hardest problems, which "may show diminishing returns and overthinking".
- `ultrathink` raises a single turn. "Ultracode" (`--effort ultracode`) is a separate mode in which Claude plans dynamic workflows, starting at xhigh.
- Thinking cannot be turned off on Opus 5.5, Sonnet 5.5, Haiku 5.5 or Fable.
- Source for all of the above: [Claude Code model config](https://code.claude.com/docs/en/model-config)
- API guidance on effort:
  - Use `low` effort for subagents and simple tasks.
  - On Fable 5.2, start at `high`; use `xhigh` only where a gain is measured.
  - Lower effort on the newest models often matches prior-generation models at high effort.
  - Judge cost per completed task, not per request.
  - Source: Claude API reference (bundled `claude-api` skill)
- Haiku 5.5 is the first Haiku with adjustable effort. VentureBeat (via a secondary summary) reports that Haiku's Terminal-Bench 4.0 score drops from ~39% at max effort to ~20% at medium. — [Anthropic Haiku 5.5](https://www.anthropic.com/claude-haiku-5-5); secondary: [beam.ai](https://beam.ai/agentic-insights/claude-haiku-5-5-subagents) (unverified)

**Fallbacks**
- Claude Code supports `--fallback-model sonnet,haiku` (up to 3 models) for overload and server errors.
- Fable or Opus 5.5 requests flagged by safety classifiers are automatically re-run on Opus 5 (biology) or Opus 4.8 (cybersecurity), controlled by `switchModelsOnFlag`.
- Source: [Claude Code model config](https://code.claude.com/docs/en/model-config)

### Inferences
- Cost ratios per token, input or output: Fable 5.2 : Opus 5.5 : Sonnet 5.5 : Haiku 5.5 ≈ 80 : 40 : 20 : 1 (Haiku under 100K-token prompts).
  - Haiku subagents are therefore about 20x cheaper per token than Sonnet and 40x cheaper than Opus.
  - Haiku's price jumps 5x for prompts over 100K tokens, so keep Haiku subagent contexts small.
- The default effort is `medium` for the newest models in Claude Code. Users moving from Opus 4.7, which defaulted to `xhigh`, may see behavior change. For verification-heavy work, explicitly set `high`.

### Gaps
- Bedrock and Vertex pricing for these models was not checked; the vendor pages say partner pricing differs.
- Subscription plan limits (Pro, Max, Ultra, Team) for each model were not researched in detail, beyond the note that Opus 5.5 has higher five-hour usage limits on those plans and that Fable may bill to usage credits.

## 3. Can Claude Code use non-Anthropic models (Bedrock/Vertex/Foundry, LiteLLM, OpenRouter, claude-code-router)? How well?

### Takeaway
Bedrock, Vertex/Google Cloud, Foundry and Claude Platform on AWS are officially supported, but they serve **Claude** models only. Some aliases resolve to older versions there. LLM gateways that expose a supported API format (e.g. LiteLLM) work. Anthropic explicitly says it "doesn't support routing Claude Code to non-Claude models through any gateway". Community routers (claude-code-router, CC Router, claude-code-mux) and the Anthropic-compatible endpoints from DeepSeek, Z.ai (GLM) and Moonshot (Kimi) make non-Claude models usable in practice. Treat this as unsupported, with possible feature breakage.

### Cited Findings
- Any gateway that exposes a supported API format (Anthropic Messages, or a provider format) works. "Anthropic doesn't endorse, maintain, or audit third-party gateway products, and doesn't support routing Claude Code to non-Claude models through any gateway." — [Claude Code LLM gateways](https://code.claude.com/docs/en/llm-gateway)
- Claude Code adds capabilities with each release. "a gateway that doesn't forward them breaks the corresponding features", so the gateway must be kept updated. — [Claude Code LLM gateways](https://code.claude.com/docs/en/llm-gateway)
- With a gateway credential active, a claude.ai subscription's limits do not apply and traffic is billed per token to the credential owner. `ANTHROPIC_BASE_URL` alone, with no gateway credential, keeps the subscription login active. Admins can lock machines to the gateway with `allowedProviders: ["customEndpoint"]` (v2.1.285+). — [Claude Code LLM gateways](https://code.claude.com/docs/en/llm-gateway)
- `ANTHROPIC_BASE_URL` "does not change which model answers"; model choice still uses aliases or IDs, which can be remapped with `ANTHROPIC_DEFAULT_*_MODEL`. — [Claude Code model config](https://code.claude.com/docs/en/model-config)
- claude-code-router (musistudio) is a local gateway that translates Claude Code's Anthropic Messages requests to OpenAI-compatible APIs. It supports Kimi, DeepSeek, Z.ai, Moonshot and custom providers. — [GitHub: claude-code-router](https://github.com/musistudio/claude-code-router); [Apidog guide](https://apidog.com/blog/claude-code-router/)
- DeepSeek, Z.ai (GLM) and Moonshot (Kimi) offer Anthropic-style base URLs that Claude Code can use directly, without a router. A router helps when you want to mix providers, route by task, or fail over. — [Apidog guide](https://apidog.com/blog/claude-code-router/); [gist setup guide](https://gist.github.com/spideynolove/13785891385ed6916619ebb991b490b9)
- CC Router maps the Opus/Sonnet/Haiku slots to arbitrary models via env vars (e.g. Sonnet → DeepSeek, Opus → GLM). Other tools in this space are claude-code-mux and cc-modelrouter. — [GitHub: CC-Router](https://github.com/SSBun/CC-Router); [claude-code-mux](https://docs.rs/claude-code-mux)

### Inferences
- Practical quality is likely lower than with Claude. Newer Claude Code features need pass-through to work, for example preserved thinking, effort, mid-conversation system messages, fast mode, server-side fallbacks and tool-search deferral. Translating proxies to OpenAI-format models probably drop these. This is an inference from the gateway docs; I found no measured comparison.
- A reasonable hybrid is to keep the main loop on Claude and route only cheap subagent slots (via the `haiku` alias remapped at a router) to an open-weight model. This is unsupported and untested by Anthropic.

### Gaps
- I found no rigorous practitioner benchmark of Claude Code running GLM, Kimi, Qwen or DeepSeek versus Claude models in the same harness.
- OpenRouter's Claude Code integration was not specifically verified in this pass.

## 4. Benchmark standings for agentic coding, late 2026

### Takeaway
On vendor-reported late-2026 benchmarks, Anthropic leads agentic coding.
- Fable 5.2 is the top model on most coding benchmarks.
- Opus 5.5 beats OpenAI's GPT-6 Astra on Terminal-Bench 4.0 (66.4% vs 57.9%) at less than half the token price.
- Google's newest model in Anthropic's tables is "Gemini 4 Carbon", which trails Fable 5.2 on coding but leads on AutomationBench.
- Older-version leaderboards (Terminal-Bench 2.0) show OpenAI GPT-5.5 on top. They are stale relative to the current models.
- Open-weight leaders are Kimi K3, GLM-5.3/5.2, Qwen3.8 and DeepSeek V4. Their scores are mostly vendor-reported on older benchmarks.

### Cited Findings
**Anthropic-reported, Opus 5.5 launch** (max effort unless noted; competitor scores as reported by their vendors)

| Benchmark | Opus 5.5 | Fable 5.1 | Opus 5 | GPT-6 Astra | GPT-5.6 Sol |
|---|---|---|---|---|---|
| Terminal-Bench 4.0 | 66.4% | 55.8% | 52.3% | 57.9% | 37.3% |
| FrontierCode v1.1 main | 54.4% | 50.3% | 48.0% | 53.3% | 47.5% |
| CursorBench 4.0 | 57.8% | 51.8% | 46.6% | – | 41.7% |
| OSWorld 2.1 partial | 81.8% | 80.7% | 74.0% | – | – |

Source: [Anthropic Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5)
- The same page claims that Opus 5.5 at default (medium) effort beats GPT-6 Astra's top FrontierCode score at about 1/5 the cost per task, and matches Astra on Terminal-Bench 4.0 at about 40% of the cost. — [Anthropic Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5)
- Independent checks (secondary reporting) put Opus 5.5 on Terminal-Bench 4.0 at 65.15% (Vals AI, max effort) and 59.6% (Artificial Analysis). — [TechRepublic](https://www.techrepublic.com/article/news-anthropic-claude-opus-5-5-pricing-performance/) / [llm-stats blog](https://llm-stats.com/blog/research/claude-opus-5-5-launch) (via search summary; not fetched)

**Anthropic-reported, Fable 5.2 launch**

| Benchmark | Fable 5.2 | Fable 5.1 | Opus 5.5 | GPT-6 Astra | Gemini 4 Carbon |
|---|---|---|---|---|---|
| FrontierCode 2.0 | 49.1% | 32.4% | 45.5% | 42.8% | 41.1% |
| FrontierSWE v2 | 69.9% | 56.3% | 62.3% | 65.5% | 61.2% |
| Terminal-Bench-Science 0.1 | 74.6% | 52.6% | 58.7% | 68.1% | 64.8% |
| AutomationBench | 51.4% | 31.4% | 42.5% | 41.4% | 53.9% |
| OSWorld 2.1 | 89.3% | 83.5% | 87.2% | 79.5% | 81.5% |
| Remote Labor Index | 41.3% | 17.9% | 21.3% | 20.8% | – |

Source: [Anthropic Fable](https://anthropic.com/claude/fable)
- Artificial Analysis Intelligence Index: Fable 5.2 (max) = 65, GPT-6 Astra (max) = 57. Artificial Analysis marks GPT-6 Astra as deprecated in favor of a newer "GPT-6.2 Astra". — [Artificial Analysis: Fable 5.2](https://artificialanalysis.ai/models/releases/claude-fable-5-2); [Artificial Analysis: GPT-6 Astra](https://artificialanalysis.ai/models/gpt-6-astra) (via search summaries)

**Anthropic-reported, Haiku 5.5 launch**

| Benchmark | Haiku 5.5 | Haiku 4.5 | GPT-6 Luna | Sonnet 5.5 |
|---|---|---|---|---|
| Terminal-Bench 4.0 | 39.2% | 0.0% | 16.4% | 70.6% |
| FrontierCode 1.1 | 46.4% | – | 42.4% | 52.1% (xhigh) |
| OSWorld 2.1 offline | 72.4% | – | 48.9% | 83.9% |

Source: [Anthropic Haiku 5.5](https://www.anthropic.com/claude-haiku-5-5)
- Sonnet 5.5's Terminal-Bench 4.0 score (70.6%) is higher than Opus 5.5's launch figure (66.4%). The two launches may have used different effort settings or dates, so I would not read this as Sonnet beating Opus.

**SWE-bench Pro**
- Secondary aggregators list Fable 5.2 at 93.0%, Opus 5.5 at 89.9% and Sonnet 5.5 at 81.3%. The 89.9% matches Anthropic's reported SWE-bench Pro figure for Opus 5.5 (per secondary reporting). — [llm-stats SWE-bench Pro](https://llm-stats.com/benchmarks/swe-bench-pro), [datalearner](https://www.datalearner.com/en/benchmarks/swe-bench-pro) (via search summary; not fetched)
- **Conflict:** Scale's standardized SEAL public leaderboard (per morphllm, Nov 2026) shows a much lower top score, Muse Spark 1.1 at 61.5% and GPT-5.4 xHigh at 59.1%. The vendor-reported and standardized numbers are on very different scales. — [morphllm SWE-bench Pro](https://www.morphllm.com/swe-bench-pro) (via search summary); authoritative source to check: labs.scale.com/leaderboard/swe_bench_pro_public (not verified)

**Terminal-Bench 2.0 (older version, stale)**
- GPT-5.5 led at 0.827 on llm-stats. On Vals AI (June 2026, Terminus 2 harness) the order was GPT-5.5 73.2%, Opus 4.8 70.0%, Opus 4.7 68.5%. — [Vals AI TB2](https://www.vals.ai/benchmarks/terminal-bench-2); [llm-stats TB2](https://llm-stats.com/benchmarks/terminal-bench-2) (via search summary). FLAG: older models and benchmark version.

**OpenAI**
- GPT-6 Astra costs $10/$50 per 1M tokens, with a 1,050,000-token context and 128K max output (OpenAI docs, per search summary). A third-party guide reports Codex on Astra at about $7.47 and 29.4 min per task, versus about $2.99 and 22.3 min for Codex on GPT-6 Sol. — [OpenAI GPT-6 Astra docs](https://developers.openai.com/api/docs/models/gpt-6-astra); [developersdigest guide](https://www.developersdigest.tech/blog/gpt-6-astra-release-guide-2026) (unverified)

**Google**
- Anthropic's Fable 5.2 table compares against "Gemini 4 Carbon". A search for the latest Gemini found only Gemini 3.1 Pro ($2/$12) and Gemini 3.7 Flash (introductory $0.75/$3.75, reportedly doubling in January). The Gemini 4 pricing and context details were not found. — [Anthropic Fable](https://anthropic.com/claude/fable); [The New Stack on Gemini 3.1 Pro](https://thenewstack.io/googles-gemini-3-1-pro-is-mostly-great/); [VKTR on Gemini 3.7 Flash](https://www.vktr.com/ai-platforms/googles-gemini-37-flash-cuts-coding-costs-in-half/)

**Open-weight** (secondary roundups; mostly vendor-reported, mixed benchmark versions)
- Kimi K3 (Moonshot, custom license) is the most-cited top open-weight coder: 93.4% SWE-bench Verified (Vals AI).
- GLM-5.3 (Z.ai): 95.4% SWE-bench Verified (Vals AI), 88.2% Terminal-Bench 2.1.
- GLM-5.2 is the best MIT-licensed option at 62.1% SWE-bench Pro.
- Qwen3.8-27B (Apache-2.0, single GPU): 61.7% SWE-bench Pro.
- DeepSeek V4-Pro: 80.6% SWE-bench Verified.
- Sources: [morphllm best open-source LLM](https://www.morphllm.com/best-open-source-llm), [morphllm best coding model](https://www.morphllm.com/best-ai-model-for-coding), [Faros AI](https://www.faros.ai/blog/open-weight-models) (via search summary; not fetched; treat as unverified)

### Inferences
- For Claude Code specifically, the Claude models are both the best-scoring and the only supported choice. Competitor numbers matter mainly for teams weighing Codex CLI or a gateway hybrid.
- SWE-bench Verified is saturated (90%+ for top open and closed models) and no longer separates the top models. The frontier now shows up on Terminal-Bench 4.0, FrontierCode and FrontierSWE.

### Gaps
- I could not access a neutral, same-harness late-2026 leaderboard (tbench.ai, Scale SEAL, swebench.com). Rankings rely on vendor tables plus secondary aggregators.
- No reliable tau-bench (τ²-bench) late-2026 numbers were found for the current models.
- No LMArena (WebDev/coding) late-2026 standings were collected.
- I found no standalone Sonnet 5.5 launch page or date.

## 5. Cost/quality trade-offs for multi-agent setups

### Takeaway
Multi-agent setups multiply token spend, because each subagent has its own context and summaries flow back into the main context. Savings come from pinning subagents to cheaper models (Haiku 5.5 at 1/40 of Opus 5.5's per-token price), keeping subagent contexts small, and tuning effort per route. Anthropic's API guidance warns that a single strong model at lower effort is often cheaper per completed task than a cascade.

### Cited Findings
- Subagents use their own context windows and count toward the same usage limits, and their summaries add to the main context. Many subagents returning detailed results can use up a large part of the main context. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- Explore and Plan skip CLAUDE.md and the git status snapshot to stay cheap. Custom subagents can set `omitClaudeMd: true`. Resuming a subagent can reuse its prompt cache (`experimental.cacheTtl` 5m/1h). Startup warns when combined custom subagent descriptions exceed 15K tokens. — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- API guidance on cascades and effort:
  - Before building a multi-model cascade, measure the most capable model at lower effort first.
  - Prompt caches are model-scoped, so a cascade forfeits cache reuse.
  - Judge cost per completed task, not per request.
  - For multi-agent rosters, add a cheaper worker such as Haiku 5.5, or Sonnet 5.5 "when the worker needs more judgment", for reading-heavy sub-tasks.
  - Source: Claude API reference (bundled `claude-api` skill)
- Anthropic: Opus 5.5 at medium effort matches GPT-6 Astra on Terminal-Bench 4.0 at about 40% of the cost, and costs about 40% less than Opus 5 on typical workloads. — [Anthropic Opus 5.5](https://www.anthropic.com/news/claude-opus-5-5)
- Per-task cost can invert per-token price. A secondary analysis found GPT-6 Luna cheaper per task ($0.07) than Haiku 5.5 ($0.21), despite comparable per-token tiers. — [beam.ai](https://beam.ai/agentic-insights/claude-haiku-5-5-subagents) (secondary, unverified)
- Fable 5.2 is pitched for orchestrating hundreds to thousands of subagents over days. It costs 2x Opus 5.5 per token, and in Claude Code it may consume usage credits instead of plan limits. — [Anthropic Fable](https://anthropic.com/claude/fable); [Claude Code model config](https://code.claude.com/docs/en/model-config)
- Practitioner cost models for Haiku 5.5 as a subagent and compaction engine exist, but were not reviewed in depth. — [redreamality cost model](https://redreamality.com/blog/claude-haiku-5-5-subagent-compaction-cost-model/)

### Inferences
- Recommended tiers:

| Role | Model | Effort | Notes |
|---|---|---|---|
| Orchestrator / main loop | Opus 5.5 | medium–high | |
| Orchestrator for multi-day or massive fan-out | Fable 5.2 | start at high | |
| Implementation subagents | Sonnet 5.5 | medium | |
| Read-only exploration, search, summarize, log/test-output digestion | Haiku 5.5 | low–medium | keep prompts under 100K tokens to stay in the cheap tier |
| Review / verification subagents | Sonnet 5.5 or Opus 5.5 | high | |

- Use `CLAUDE_CODE_SUBAGENT_MODEL` plus `_FORCE` only for cost-capping. It also overrides deliberate per-agent choices.
- Haiku 5.5 is weak on complex agentic coding (Terminal-Bench 4.0: 39.2% vs Sonnet 5.5's 70.6%). Do not give Haiku subagents multi-step code changes.

### Gaps
- I found no published Anthropic data comparing total cost or quality of single-agent vs. orchestrator-plus-subagent configurations in Claude Code.
- No independent per-task cost measurements for Claude Code (vs. Codex CLI) on late-2026 models were obtained.
