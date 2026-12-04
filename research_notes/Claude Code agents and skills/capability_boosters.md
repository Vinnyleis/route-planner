# Capability boosters for a Claude Code agent (as of 2026-12-04)

Method note: this session's network blocked direct page fetches to arxiv.org, openbenchmarks.com, octomind.run, michaellivs.com, and the GitHub API, so almost every finding below comes from search-engine result summaries rather than full primary pages. github.com/upstash/context7 was the only page fetched in full. Treat specific numbers as "reported by the cited page" and re-verify before quoting them as hard facts. Many sources are vendor blogs or SEO roundups, and they are flagged below.

## Research and search: which APIs give the biggest boost over WebSearch + WebFetch?

### Takeaway
Exa and Perplexity (Sonar/Search API) are the most consistently strong on hard, multi-hop agentic search. On simple factual lookups the top providers are statistically tied, so the gain over built-in WebSearch is largest for deep or semantic research, not quick lookups. For academic work, free open-source MCPs that combine Semantic Scholar, OpenAlex and arXiv are the cheapest high-value add. Firecrawl and Jina Reader mainly help with extraction (JS-heavy pages, crawling) where WebFetch struggles. No benchmark compares these APIs against Claude Code's own WebSearch, so the size of the gain is unproven.

### Cited Findings
- On SimpleQA Verified (cloro benchmark), Exa scored 95.0%, Brave 89.7% and Tavily 88.9%. The authors say the top five providers (cloro, Perplexity, Keenable, Parallel, Exa) are statistically indistinguishable. Cloro is itself a search vendor. — [cloro benchmark README](https://github.com/cloro-dev/web-search-api-benchmark/blob/main/README.md); [cloro blog](https://cloro.dev/blog/best-search-api/)
- On BrowseComp-style multi-hop tasks, one run reported Exa 47.0, Perplexity 45.3, Brave 40.7 and Tavily 17.3. Exa's p50 latency was 0.74 s against 2.00 s for Tavily. — [cloro blog](https://cloro.dev/blog/best-search-api/) (seen only as a search summary)
- Openbenchmarks' September 2026 board reports Perplexity first by accuracy (77.3%), Exa "fast" at 66.3%, Tavily basic at 51.0%, and Brave's configuration 14th at 38.0%. Most providers cost about $5–7 per 1,000 queries; Tavily advanced costs about $16 per 1,000. — [Openbenchmarks](https://openbenchmarks.com/web-search/exa-vs-tavily-vs-brave-vs-perplexity) (fetch blocked; numbers come from a search summary)
- Conflicting result: AIMultiple's agentic benchmark ranked Brave highest overall (14.89/20), which contradicts the Openbenchmarks ordering. — [AIMultiple](https://aimultiple.com/agentic-search)
- Parallel.ai also publishes comparisons, but it is a competing vendor. — [Parallel](https://parallel.ai/articles/best-ai-search-for-agents)
- Extraction pricing: Exa Contents costs about $1 per 1,000 pages with $10/month of free credit. Jina Reader bills on output tokens (reported as roughly $0.02–0.05 per million tokens, a conflict between sources) and gives 10M free tokens with a new key. Firecrawl has a free tier of about 1,000 credits/month, and paid plans are reported at $16–19 up to $749/month (sources disagree). Firecrawl's core is AGPL-3.0. — [DevToolLab](https://devtoollab.com/blog/firecrawl-alternatives); [WebScraping.cc](https://webscraping.cc/blog/firecrawl-vs-jina/); [WebSearchAPI](https://websearchapi.space/blog/jina-reader-alternatives); [Stork](https://www.stork.ai/blog/firecrawl-alternatives-2026); [Sixtyfour](https://www.sixtyfour.ai/blog/best-exa-alternatives)
- For 20,000 pages a month, one comparison put Firecrawl at about $94, Exa at about $20, and Jina at $1.51–15.77. This is indicative only (vendor-adjacent blog). — [DevToolLab](https://devtoollab.com/blog/firecrawl-alternatives)
- I found no independent extraction-quality benchmark. A cited Proxyway figure of about 33% Firecrawl success on protected sites could not be verified. — [WebScraping.cc](https://webscraping.cc/blog/firecrawl-vs-jina/)
- Academic MCPs:
  - academic-research-mcp (alisoroushmd) has 23 tools across Google Scholar, ORCID, Semantic Scholar, arXiv and medRxiv/bioRxiv, and needs no API keys. It respects rate limits: OpenAlex polite pool 10 req/s, arXiv one request per 3 s. — [GitHub](https://github.com/alisoroushmd/academic-research-mcp)
  - Academix aggregates OpenAlex, DBLP, Semantic Scholar, arXiv and CrossRef, but may be stale (about 300 days since its last update). — [GitHub](https://github.com/xingyulu23/Academix)
  - scholarly-mcp adds Crossref, Springer Nature and PubMed. — [GitHub](https://github.com/punit-naik/scholarly-mcp)
- Risk: a 2026 paper notes that most scholarly MCPs return metadata but not citation export, and that the model may alter formatted citation text. — [arXiv 2602.01686](https://arxiv.org/pdf/2602.01686)

### Inferences
- The best buy for research quality is one semantic/agentic search API, Exa or Perplexity, used for hard multi-hop queries, plus a free academic MCP. Tavily is popular, but in these results it lags on hard tasks.
- Brave and Kagi mostly duplicate built-in web search. Their main case is a different index for diversity or privacy, not a step change in quality.
- A cloud session needs each API host allowlisted and a key stored as a network secret. That is real setup effort in this environment, which blocked many hosts during this research.

### Gaps
- No benchmark compares these APIs with Claude Code's built-in WebSearch.
- Found nothing on Kagi API benchmarks, Consensus or Elicit MCP/API availability, or current Perplexity Sonar pricing.
- Could not verify GitHub star counts for exa-mcp-server, tavily-mcp or firecrawl-mcp (GitHub API blocked in this session).

## Docs and code knowledge: Context7, DeepWiki, Ref, Sourcegraph, Serena

### Takeaway
Context7 is the most-recommended and most-adopted add-on in this category: about 65.8k GitHub stars, a free tier, and a one-command setup. DeepWiki MCP is free with no auth and is useful for questions about unfamiliar public repos. Serena (LSP-backed symbol navigation) can save many tokens on large codebases, but Claude Code often ignores it in practice.

### Cited Findings
- Context7 has 65.8k stars, 3.3k forks and 1,312 commits. It serves version-specific library docs via an MCP (`resolve-library-id`, `query-docs`) or a CLI+Skill mode (`ctx7`), sets up with `npx ctx7 setup` (Node ≥22.13 and OAuth), and has a hosted endpoint at `https://mcp.context7.com/mcp`. A free API key raises rate limits. — [GitHub upstash/context7](https://github.com/upstash/context7)
- Roundups call Context7 the first server to install. Caveat: it only covers libraries it has indexed, so pair it with web search. — [Parallel](https://parallel.ai/articles/best-mcp-servers-for-claude-code); [Bright Data](https://brightdata.com/blog/ai/best-mcp-servers-for-claude-code); [DesignRevision](https://designrevision.com/blog/best-mcp-servers-for-claude-code) (SEO roundups)
- DeepWiki MCP (Cognition) is free with no login, uses the endpoint `https://mcp.deepwiki.com/mcp` (Streamable HTTP), and covers public GitHub repos only; private repos need a paid Devin account. The legacy SSE endpoint is reported as deprecated in September 2026. The tool name is reportedly `ask_question` in the docs but `ask_wiki_question` on the live server. — [Cognition blog](https://cognition.com/blog/deepwiki-mcp-server); [MCP.Directory](https://mcp.directory/blog/deepwiki-mcp-complete-guide-2026); [AgentsCamp](https://agentscamp.com/tools/deepwiki-mcp)
- Serena adherence problem: a community analysis found that only 35.4% of Claude Code sessions with Serena available actually invoke a Serena query tool. Serena's docs reportedly say Claude Code updates "drastically reduced adherence" because the model is biased toward its built-in tools. — [ChatForest review](https://chatforest.com/reviews/serena-mcp-server/); [Parallel roundup](https://parallel.ai/articles/best-mcp-servers-for-claude-code)
- Serena's value when used: one anecdote measured about 45,000 tokens to read files whole versus about 800 tokens with Serena symbol lookup. The README says it adds little when creating code from scratch. ChatForest still calls it the most impactful code-tooling MCP for large, multi-file codebases. — [Habr](https://habr.com/en/articles/970542); [ChatForest](https://chatforest.com/reviews/serena-mcp-server/); [DEV](https://dev.to/webdeveloperhyper/how-to-use-ai-more-efficiently-for-free-serena-mcp-5gj6)

### Inferences
- For this agent: Context7 has high value and low cost. DeepWiki is free and worth adding for research on open-source projects. Serena only pays off for large-repo coding, and it needs explicit CLAUDE.md or skill instructions to get used.

### Gaps
- Found no data on Ref.tools or the Sourcegraph MCP (search returned nothing).
- No controlled benchmark shows how much Context7 reduces API-hallucination rates.

## Memory and knowledge

### Takeaway
The only quantitative evidence for memory in Claude agents is Anthropic's internal result for its memory tool plus context editing. Third-party memory-layer benchmarks (mem0 vs Zep) conflict and come mostly from vendors. Claude Code now has built-in auto memory, so practitioners recommend external memory (Basic Memory, mem0/OpenMemory, Graphiti, Obsidian MCP) only when memory must be shared across tools, machines or people. A cloud session's ephemeral container also needs storage that persists, such as a git repo, a hosted service, or a remote MCP.

### Cited Findings
- Anthropic (Sept 29, 2025): on an internal agentic-search eval, memory tool plus context editing gave +39% over baseline, and context editing alone gave +29%. In a 100-turn web-search eval, context editing cut tokens by 84% and let a workflow finish that otherwise ran out of context. These are internal, not independent. — [Claude blog: Managing context](https://claude.com/blog/context-management)
- Claude Code has shipped Auto Memory on by default since v2.1.59 (Feb 2026), alongside CLAUDE.md. Limits: it is local to one machine and one user, and it loads in full regardless of relevance. — [InfraNodus docs](https://infranodus.com/docs/claude-code-memory); [Zench guide](https://zench-aine.io/en/media/claude-code-auto-memory-guide)
- Conflicting scores: Mem0's own 2026 report claims 92.5 on LoCoMo and 94.4 on LongMemEval at about 6,900 tokens/query, and lists Zep at 71.2. A third-party comparison credits Zep/Graphiti with 71.2% on LongMemEval and Mem0 with 49%. The configurations differ, so the gap is unresolved. — [Mem0 blog](https://mem0.ai/blog/state-of-ai-agent-memory-2026); [Medium comparison](https://medium.com/@wasowski.jarek/i-compared-5-ai-agent-memory-systems-across-6-dimensions-none-wins-6a658335ed0a)
- Academic work warns about hidden confounds in agent-memory evaluation, which argues for skepticism toward leaderboard claims. — [MemDelta, arXiv 2606.29914](https://arxiv.org/pdf/2606.29914)
- Practitioner positioning:
  - Basic Memory uses plain Markdown that can be edited in Obsidian or git and is shared across Claude, Codex and Cursor.
  - mem0 offers semantic retrieval of only the relevant memories, either hosted or self-hosted with a vector DB.
  - Obsidian MCP gives manual per-vault memory.
  — [Claude memory comparison repo](https://github.com/claudememory/claude-memory); [Better-Design](https://better-design.com/blog/memory-mcp); [DEV mem0 self-host](https://dev.to/n3rdh4ck3r/how-to-give-claude-code-persistent-memory-with-a-self-hosted-mem0-mcp-server-h68); [DEV Obsidian](https://dev.to/mirekhovorka/one-memory-for-claude-chatgpt-and-codex-an-obsidian-vault-and-mcp-3480)
- A 2026 paper on persistent sycophancy in self-improving personal agents notes that memory can entrench errors. — [arXiv 2607.10526](https://arxiv.org/pdf/2607.10526)

### Inferences
- For a cloud session, the simplest durable option is a git-backed Markdown store, which is Basic Memory's model or a memory directory in a repo. It needs no new vendor and is auditable.
- Hosted mem0 or Zep adds a third-party data-retention risk.
- The risk of memory poisoning (prompt-injected content saved and replayed later) applies to every option.

### Gaps
- No coding-agent-specific memory benchmark found.
- Star counts and pricing for mem0, Zep and Basic Memory not verified (GitHub blocked).

## Reasoning and second opinions

### Takeaway
The sequential-thinking MCP is largely redundant with Claude's native extended thinking; its remaining value is visible, auditable steps. Cross-model review (PAL/zen MCP, Codex plugin, consult-llm) has real but modest, asymmetric evidence. A different-vendor reviewer finds partly different errors, so pairing one same-model review with one cross-model review beats two same-model reviews. However, a cross-model reviewer is not reliably better on its own, and in one study Codex reviewing Claude made results worse.

### Cited Findings
- arXiv 2610.01471, "When Does a Second Model Help?":
  - A top-tier cross-model reviewer was not significantly different in F1 from same-model review in a fresh session.
  - The two find partly different errors (Jaccard 41.2%).
  - At a budget of two review calls, one same-model plus one cross-model review matched more planted errors than two same-model reviews (56.7% vs a lower figure that was cut off in the snippet).
  - The cross-model reviewer caught a crash-inducing edge case that same-model review missed.
  — [arXiv 2610.01471](https://arxiv.org/abs/2610.01471) (abstract seen only via search snippet; fetch blocked)
- arXiv 2607.21656 (116 tasks): Claude reviewing Codex drafts raised the pass rate from 71.6% to 89.7%. Codex reviewing Claude drafts lowered it from 91.4% to 82.8%. Claude self-review left 91.4% unchanged. Treat as preliminary. — [arXiv 2607.21656](https://arxiv.org/abs/2607.21656)
- "When Single Agent Is Enough" (2026) questions the value of multi-agent code review. — [arXiv 2611.23283](https://arxiv.org/pdf/2611.23283)
- PAL MCP (formerly Zen MCP, BeehiveInnovations):
  - Supports Gemini, OpenAI, Anthropic, Grok, Azure, OpenRouter and Ollama models.
  - Tools include consensus (stance-steered multi-model opinions), precommit review, and `clink`, which spawns external CLIs such as Codex or Gemini CLI as subagents.
  - Every call costs per-token on the other vendor's API.
  — [mcpservers.org](https://mcpservers.org/servers/BeehiveInnovations/zen-mcp-server); [agentindex](https://agentindex.app/tool/beehiveinnovations-pal-mcp-server/); [DEV tutorial](https://dev.to/brianmello/how-to-add-multi-model-ai-code-review-to-claude-code-in-30-seconds-4aoe)
- OpenAI's Codex plugin for Claude Code is another cross-provider review route. — [MindStudio](https://www.mindstudio.ai/blog/openai-codex-plugin-claude-code-cross-provider-review-3)
- Sequential thinking: Anthropic's Dec 2025 guidance recommends extended thinking over a dedicated think tool in most cases. Practitioners call the MCP "essentially unnecessary" on Claude 4.x in Claude Code. Its advantage is logged, auditable steps and use with non-Claude clients, at the cost of extra tokens. — [ChatForest](https://chatforest.com/reviews/sequential-thinking-mcp-server/); [Zenn](https://zenn.dev/kajungbang/articles/337e3219aece8a?locale=en); [maketocreate](https://maketocreate.com/sequential-thinking-in-claude-code-a-practical-mcp-guide/)

### Inferences
- Use cross-model review as an additional reviewer for high-stakes outputs (research conclusions, security-sensitive code), not as a replacement and not on every change.
- The agent already has code-review and security-review skills plus subagents, so a fresh-context Claude reviewer (already available) captures much of the gain at no extra cost.
- Risks of cross-model review:
  - It sends code and data to another vendor, a privacy and compliance concern.
  - It needs extra API keys and allowlisted hosts.
  - An inverse effect is possible when a weaker reviewer overrides correct work.

### Gaps
- No evidence found specifically for research or fact-checking tasks (versus code).
- No adoption data verified for PAL MCP or consult-llm.

## Execution and sandboxes, data and database MCPs

### Takeaway
A cloud Claude Code session already has a sandboxed Linux container, so E2B, Modal and Daytona add little unless the agent needs GPUs, long-lived or parallel isolated environments, or a separate place to run untrusted code. Of the three, Modal suits GPU work, E2B has the strongest isolation (Firecracker), and Daytona is the cheapest to start with. Jupyter and database MCPs are niche: useful when you need stateful notebooks or live DB access.

### Cited Findings
- E2B and Daytona charge about $0.17/hr for 2 vCPU / 4 GiB. Modal costs about $0.24/hr (about 41% more per vCPU), but bills max(requested, used), so it can be cheaper for mostly idle agents. E2B and Daytona bill idle time too. — [Beri](https://www.beri.net/article/e2b-vs-modal-vs-daytona-agent-sandbox-pricing-isolation-2026); [Fly.io](https://fly.io/learn/ai-sandbox-pricing/); [DEV](https://dev.to/ytkimirti/the-best-sandboxes-for-ai-agents-in-2026-e2b-daytona-modal-upstash-box-flyio-sprites-and-57o6)
- Plans: Modal Starter is $0 with $30/month of credit (Team $250/month). E2B Pro is $150/month. Daytona is pay-as-you-go with $200 of free compute. — same sources
- Isolation: E2B uses Firecracker microVMs, Modal uses gVisor, and Daytona defaults to containers. E2B is open source; Daytona reportedly closed its source in June 2026. — [MarkTechPost](https://www.marktechpost.com/2026/08/27/best-agent-sandboxes-2026-cold-start-pricing-network-policy/); [LogRocket](https://blog.logrocket.com/comparing-ai-agent-sandbox-platforms-e2b-modal-daytona-and-more/)

### Inferences
- These are low priority for this agent. The built-in container plus Bash already covers code execution for analysis.

### Gaps
- No search results on Jupyter MCP or database MCP adoption or evidence.

## Game-changing vs hype: practitioner consensus and context cost

### Takeaway
The context cost of many MCP servers has fallen sharply since Claude Code added Tool Search (lazy schema loading). The remaining practitioner advice is to keep a small set of relevant servers, because overlapping tools confuse tool selection and large tool outputs still consume context. The add-ons most often called genuinely transformative are Context7 (docs), a good semantic search API (Exa or Perplexity), and Playwright, which this agent already has. Sequential-thinking and broad "memory" MCPs are more often called overhyped.

### Cited Findings
- Claude Code loads only tool names and instructions up front and fetches schemas on demand; the docs say more servers have minimal context impact. — [Claude Code MCP docs](https://code.claude.com/docs/en/mcp)
- Apify measured 12 popular servers at 5,848 tokens with tool search versus 63,186 without (Apify is a vendor with a stake). Tool search is disabled when ANTHROPIC_BASE_URL is non-first-party, and server instructions plus large outputs still cost tokens. — [Apify blog](https://use-apify.com/blog/claude-code-mcp-context-usage); [WindowsForum audit](https://windowsforum.com/news/claude-code-setup-audit-trim-mcp-servers-memory-and-claude-md-clutter.446680/)
- Roundups advise starting with 3–6 servers. — [Bright Data](https://brightdata.com/blog/ai/best-mcp-servers-for-claude-code); [Parallel](https://parallel.ai/articles/best-mcp-servers-for-claude-code)

### Inferences
Suggested priority for this agent, judged on evidence, cost and effort:

| Priority | Add-on | Why |
| --- | --- | --- |
| 1 | Exa or Perplexity search MCP | About $5–7 per 1,000 queries; biggest gain on multi-hop research |
| 2 | Context7 | Free tier |
| 3 | A free academic MCP (Semantic Scholar, OpenAlex, arXiv) | No keys needed |
| 4 | DeepWiki | Free |
| 5 | Git-backed Markdown memory (e.g. Basic Memory) | Persists across ephemeral cloud sessions |
| 6 | Opt-in cross-model reviewer (PAL MCP or Codex plugin) | Only for high-stakes outputs |

- Skip: sequential-thinking, external sandboxes (unless GPU is needed), and Brave or Kagi (they largely duplicate built-in search).
- Common risks:
  - Prompt injection through fetched content and memory.
  - Data sent to third-party vendors.
  - Each service's host must be allowlisted and its credentials stored in the cloud environment.

### Gaps
- No controlled end-to-end evaluation of a Claude Code agent with and without these add-ons was found. The "game-changing" claims are practitioner opinion.
- No Hacker News threads were retrieved directly.
