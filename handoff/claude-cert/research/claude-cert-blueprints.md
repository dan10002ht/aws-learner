# Claude Certification Program: exam blueprints (researched 2026-12-01)

## Sources

**Primary sources [official]:** the exam-guide PDFs hosted on Anthropic Partner Academy's Skilljar CDN
(`cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/...`). Each one is headed
"Claude Certification Program · Exam guide", lists certifications-support@anthropic.com as the contact, and calls itself "the authoritative
reference". I downloaded them and extracted the text with pdftotext. Local copies are here:
`/private/tmp/claude-501/-Users-dantt1002-projects-aws/be0d176e-3010-4b08-9f6f-212447cc62a3/scratchpad/tmp/claude-cert/guides/ (gitignored)`
(`*.pdf`, `*.raw` = plain text, `af.txt` = CCAR-F text with whitespace normalised).

Short names used below:
- **[G-AO-1.1]** CCAO-F guide, v1.1, effective Nov 2026: `.../1794946524/Claude_Certified_Associate_-_Foundations_Exam_Guide.pdf`
- **[G-AO-Dec7]** CCAO-F guide, v1.1, effective 7 Dec 2026: `.../1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf`
- **[G-DF-1.1]** CCDV-F guide, v1.1, effective Nov 2026: `.../1794946716/Claude_Certified_Developer_-_Foundations_Exam_Guide.pdf`
- **[G-DF-Dec7]** CCDV-F guide, v1.1, effective 7 Dec 2026: `.../1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf`
- **[G-AF]** CCAR-F guide, v1.1, effective Nov 2026: `.../1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf`
- **[G-AP-1.1]** CCAR-P guide, v1.1, effective Nov 2026: `.../1794946331/Claude_Certified_Architect_-_Professional_Exam_Guide.pdf`
- **[G-AP-Dec7]** CCAR-P guide, v1.1, effective 7 Dec 2026: `.../1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf`
- **[G-DP]** CCDV-P guide, v1.0, effective Nov 2026: `.../1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf`
- A Japanese edition of the CCAO-F guide also exists (original and Dec 7 versions). I did not use it.

Other sources:
- **[Blog]** https://www.claude.com/blog/four-role-based-claude-certifications [official]
  - Lists 4 credentials: Associate F, Developer F, Architect F and Architect P.
  - Exams are proctored and identity-verified, delivered by Pearson, with a Credly badge on passing.
  - The exams are available to Claude Partner Network members. Membership is free (claude.com/partners).
  - Prep courses are in the Anthropic Partner Academy.
  - The post gives no codes, weights or prices.
- **[PVUE]** https://www.pearsonvue.com/us/en/anthropic.html [official, delivery partner]
  - Lists **5** exams: CCAO-F, CCAR-F, CCAR-P, CCDV-F and **CCDV-P**.
  - Says "Certification exams update on December 7, 2026" for CCAO-F, CCDV-F and CCAR-P.
  - Says the updated guides have been available since 17 Nov 2026.
- **[FAQ]** https://anthropic-partners.skilljar.com/page/faq-certifications returned 403 again. Not used.

### Rules that apply to every exam (from each guide) [official]
- **Delivery:** proctored through Pearson VUE, either OnVUE online or at a test center. You register through the Anthropic Partner Academy, then "Continue to Pearson".
- **Scoring:** criterion-referenced, on a scaled score of 100–1,000. **The cut score is 720.** The score report shows pass/fail plus percent-correct by domain.
- **Validity:** 12 months. On-time renewal is a free, non-proctored assessment on Partner Academy. If the credential lapses, you retake the full exam at full fee.
- **Retakes:** wait 14 days after the 1st fail, 30 days after the 2nd and 90 days after the 3rd. Maximum 4 attempts per exam in a rolling 12 months. Every attempt is charged.
- **Changing a booking:** OnVUE can be cancelled or rescheduled up to 1 hour before. A test center needs 48 hours.
- **Prerequisites:** none are mandatory for any exam. Recommended experience is listed but not required, and the credential is awarded on exam performance alone.

---

## 1. Claude Certified Associate – Foundations: code **CCAO-F**

### Exam facts

| Fact | Current version (Nov 2026, v1.1) | From 7 Dec 2026 (v1.1 "Updated Dec 7") |
|---|---|---|
| Code | CCAO-F [G-AO-1.1][official] | CCAO-F [G-AO-Dec7][official] |
| Items | 60 | 70 (60 scored + 10 unscored, not identified) |
| Format | Multiple-choice and multiple-response; each item states how many to select | Scenario-based multiple-choice; each item states how many to select |
| Time | 120 min | 120 min |
| Pass | 720/1000 scaled | 720/1000 scaled |
| Fee | $99 USD | $99 USD |
| Prereq | None. Recommended: regular hands-on use of Claude at work; no dev or API experience needed | Same |

- **Audience** [G-AO-1.1][official]: non-developer professionals in ops, marketing, PM, education and comms who use Claude Projects and escalate technical work to Architects or Developers.
- **Note on recall** [G-AO-Dec7][official]: "Items assess judgment in work scenarios; they do not require recall of published figures such as pricing, context-window sizes, or rate limits."

### Blueprint: current version [G-AO-1.1][official]

| # | Domain | Weight |
|---|---|---|
| 1 | Prompting and Task Execution | 14% |
| 2 | Output Evaluation and Validation | 21% |
| 3 | Product and Model Selection | 12% |
| 4 | Workflow Integration and Solution Design | 16% |
| 5 | Configuration and Knowledge Management | 12% |
| 6 | Governance, Risk, and Responsible Use | 15% |
| 7 | Troubleshooting and Optimization | 10% |

Task statements:
- **D1:**
  - Create effective prompts.
  - Decompose tasks.
  - Iterate prompts.
  - Adapt prompting strategy by task type (analysis, research, drafting, brainstorming).
- **D2:**
  - Evaluate accuracy and completeness.
  - Identify hallucinations, inconsistencies and bias.
  - Fact-check and validate.
  - Decide when human review is needed.
  - Edit and adapt output for the audience.
  - Choose the output format (artifacts, inline, structured data).
- **D3:**
  - Select product features (Projects, research mode, chat, artifacts).
  - Distinguish Haiku, Sonnet and Opus.
  - Weigh cost, speed and quality.
  - Manage context and memory (restart, summarize or persist).
- **D4:**
  - Analyse requirements and use cases.
  - Use Claude for research, planning and process optimisation.
  - Support solution design and iteration.
  - Integrate Claude into workflows.
  - Communicate Claude's value and limits.
- **D5:**
  - Configure Projects (instructions and knowledge).
  - Manage uploads and connectors (Google Drive, Gmail).
  - Write system-level instructions.
  - Maintain and update configurations.
- **D6:**
  - Identify appropriate and inappropriate use cases.
  - Apply data-sensitivity, regulatory and privacy considerations.
  - Follow organisational AI policy.
  - Understand ethics.
- **D7:**
  - Diagnose underperforming prompts.
  - Adjust based on feedback.
  - Optimise workflows.

### Blueprint from 7 Dec 2026 [G-AO-Dec7][official]: 6 domains

The Dec 7 version merges Troubleshooting into the other domains.

| # | Domain | Weight | Skills |
|---|---|---|---|
| 1 | Task Definition and Prompting | 15% | Prompt Construction; Task Decomposition and Sequencing; Prompt Diagnosis and Iteration |
| 2 | Output Evaluation and Quality Control | 20% | Output Evaluation and Fitness for Purpose; Hallucination Detection and Verification; Review Depth and Escalation; Output Adaptation and Format Selection (inline, artifacts, structured data, code-executed results, Skill-produced documents) |
| 3 | Capability, Model, and Context Selection | 15% | Capability Selection (chat, Projects, Artifacts, research, code execution, Skills, connectors, memory); Model and Effort Selection; Context and Memory Management (incl. incognito chats) |
| 4 | Workflow Design and Integration | 18% | End-to-End Deliverable Workflows; Delegation and Workflow Redesign (AI-executed / human-retained / human-reviewed); Repeatable Workflow Design; Capability Communication |
| 5 | Configuration and Knowledge Management | 15% | Project Configuration (instructions, knowledge, Skills, scoped memory); Connector and Knowledge Management; Persistent-Instruction Design; Configuration Lifecycle and Degradation |
| 6 | Responsible Use, Data Protection, and Governance | 17% | Use-Case Appropriateness (incl. Anthropic Usage Policy, trust in third-party Skills and connectors); Data Protection in Practice; Policy, Ethics, and Diligence |

- **Prep material named in the guide:** the Anthropic **AI Fluency Framework**, with its 4D model of Delegation, Description, Discernment and Diligence. The guide says it "underpins objectives in every domain".
- **In-scope products:** claude.ai Projects, Artifacts, Skills, research, code execution, connectors, memory and incognito, model tiers and effort levels, and the Usage Policy. There are no API or code topics.
- **Sample questions:** each guide has 3 samples with answers.
  - v1.1 samples: D2 (verify a cited subsection), D3 (cheaper model for high volume), D6 (anonymise PII before upload).
  - Dec 7 samples: D2 (verify a competitive brief's figures against the PDFs), D5 (stale knowledge plus cross-client memory), D6 (de-identify an HR export before code-executed analysis).

---

## 2. Claude Certified Developer – Foundations: code **CCDV-F**

### Exam facts

| Fact | Current version (Nov 2026, v1.1) | From 7 Dec 2026 |
|---|---|---|
| Items | **53** [G-DF-1.1][official] | **70** (60 scored + 10 unscored) [G-DF-Dec7][official] |
| Format | Multiple-choice and multiple-response | Scenario-based multiple-choice; each item states how many to select |
| Time | 120 min | 120 min |
| Pass | 720 | 720 |
| Fee | $125 USD | $125 USD |
| Prereq | None | None |

**Recommended experience** [G-DF-1.1][official]:
- 1–5 years of software engineering.
- 6+ months hands-on with Claude or a comparable LLM.
- Python and/or TypeScript.
- REST and CLI.
- LLM, agent, context and MCP fundamentals.

### Blueprint: current version [G-DF-1.1][official]

8 domains made up of 25 weighted skills. Each skill weight is its share of the whole exam.

| # | Domain | Weight | Skills (weight) |
|---|---|---|---|
| 1 | Agents and Workflows | 14.7% | Agent Architecture (4.5); Agent Construction with Claude, i.e. Agent SDK, custom loops, self-hosted vs Anthropic-hosted, hooks (5.3); Agent Patterns and Frameworks, i.e. Strands, LangGraph, PydanticAI (4.9) |
| 2 | Applications and Integration | 33.1% | Understanding Requirements (3.4); Systems Life Cycle (2.8); Claude API Mechanics: messages, tools, streaming, vision, thinking, caching, 3rd-party vendors, batch vs realtime (6.8); Software Engineering Foundations (7.4); Claude Application Design (8.6); Configuration Management: CLAUDE.md, settings.json, model pinning, prompt versioning, plugins (4.1) |
| 3 | Claude Code | 3.1% | Claude Code Operation: Rules, Skills, Commands, Agents, memory, headless, streaming, auto-mode, CLAUDE.md hierarchy (3.1) |
| 4 | Eval, Testing, and Debugging | 2.6% | Debugging and Error Handling (2.6) |
| 5 | Model Selection and Optimization | 16.8% | LLM Fundamentals: tokens, sampling, fast mode, extended or adaptive thinking, effort levels, shot prompting (5.2); Technical Fundamentals: SDKs, websockets (6.1); Model Selection and Tradeoffs (2.7); Cost and Token Management: prompt caching, cache checkpointing (2.8) |
| 6 | Prompt and Context Engineering | 11.0% | Context Engineering: compaction, tool-output pruning, subagent isolation (3.8); Prompt Engineering (4.6); Output Handling: structured output, defensive parsing (2.6) |
| 7 | Security and Safety | 8.1% | AI Application Security: prompt injection, jailbreak, PII (3.2); Guardrails and Safe Deployment (2.3); Claude Hooks (1.0); Identity, Secrets, and Key Management (1.6) |
| 8 | Tools and MCPs | 10.6% | Tool Implementation (4.4); MCP Server Development: resources, tools, prompts, stdio and sockets (2.1); Agentic Customization: built-in tools vs custom tools vs Skills vs MCP (4.1) |

### Blueprint from 7 Dec 2026 [G-DF-Dec7][official]

Weights are now whole numbers and skills no longer carry their own weights.

| # | Domain | Weight | Skills |
|---|---|---|---|
| 1 | Agents and Workflows | 17% | Architecture and Runtime Selection (self-hosted harness vs managed sandboxed runtime); Agent SDK Construction and Hooks; Agent Pattern Diagnosis |
| 2 | Applications and Integration | 20% | Messages API Mechanics (incl. stop reasons, structured output, prompt caching, batch); Application Boundary and Surface Behavior; Configuration and SDLC Integration (incl. CI); Integration Resilience (streaming terminal events, error classes: rate limit, overloaded, invalid request, timeout; Files API) |
| 3 | Claude Code | 8% | Claude Code Operation (CLI, desktop, IDE, web, mobile; permission modes; headless); Claude Code Customization and Extension (Skill, plugin, Rules, hook, subagent, slash command; packaging) |
| 4 | Eval, Testing, and Debugging | 10% | Evaluation Design (LLM-as-judge calibrated to human labels, golden sets, regression); Failure-Mode Diagnosis |
| 5 | Model Selection and Optimization | 12% | Generation Mechanics and Model Options (adaptive thinking, effort); Model Tier Selection and Release Planning; Cost Diagnosis and Optimization (prompt caching with single, layered and rolling breakpoints; batch; token budgets) |
| 6 | Prompt and Context Engineering | 15% | Context Management for Long-Running Sessions; Prompt Revision; Structured Output and Defensive Parsing; Grounding and Source Citation (full corpus vs retrieval) |
| 7 | Security and Safety | 8% | Prompt Injection and Jailbreak Defense; Deterministic Guardrails and Least Privilege; API Key and Credential Handling (server-side proxy, workspace vs admin keys, rotation) |
| 8 | Tools and MCP | 10% | Tool Design and Response Shaping; MCP Server Development and Integration (stdio or HTTP, auth); Capability Mechanism Selection |

- **Sample questions:**
  - v1.1: D2 (Message Batches API for an overnight job), D7 (prompt injection), D8 (MCP server for a reusable inventory API).
  - Dec 7: D2 (streaming: treat `message_stop` as terminal and read the stop reason from `message_delta`), D5 (prompt caching for a repeated system prompt plus tools), and others.

---

## 3. Claude Certified Architect – Foundations: code **CCAR-F**

### Exam facts [G-AF][official]

v1.1, effective Nov 2026. Change history: v1.0 July 2026 "Formatting and layout updates", v1.1 "Registration, identification, and support updates".

| Fact | Value |
|---|---|
| Items | 60 |
| Format | Multiple-choice and multiple-response; each item states how many to select. **4 scenarios drawn at random from a bank of 6** |
| Time | 120 min |
| Pass | 720/1000 |
| Fee | **$125 USD** |
| Prereq | None mandatory. Typical candidate has 6+ months building with the Claude API, Agent SDK, Claude Code and MCP |

- **No Dec 7 update.** [PVUE][official] names only CCAO-F, CCDV-F and CCAR-P as updating, and I found no "Updated Dec 7" PDF for CCAR-F.

### Blueprint [G-AF][official]

| # | Domain | Weight |
|---|---|---|
| 1 | Agentic Architecture & Orchestration | 27% |
| 2 | Tool Design & MCP Integration | 18% |
| 3 | Claude Code Configuration & Workflows | 20% |
| 4 | Prompt Engineering & Structured Output | 20% |
| 5 | Context Management & Reliability | 15% |

### Scenarios

1. Customer Support Resolution Agent (Agent SDK with MCP tools `get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`; target 80%+ first-contact resolution)
2. Code Generation with Claude Code
3. Multi-Agent Research System
4. Developer Productivity with Claude (built-in tools plus MCP)
5. Claude Code for CI/CD
6. Structured Data Extraction (JSON schemas)

### Task statements [G-AF][official]

Each task statement has detailed "knowledge of / skills in" bullets in the guide (§6). See `af.txt`, lines 146–756.

- **Domain 1: Agentic Architecture & Orchestration**
  - 1.1 Agentic loops for autonomous task execution
  - 1.2 Multi-agent coordinator–subagent patterns
  - 1.3 Subagent invocation, context passing and spawning
  - 1.4 Multi-step workflows with enforcement and handoff
  - 1.5 Agent SDK hooks for tool-call interception and data normalization
  - 1.6 Task decomposition strategies
  - 1.7 Session state, resumption and forking
- **Domain 2: Tool Design & MCP Integration**
  - 2.1 Tool interfaces with clear descriptions and boundaries
  - 2.2 Structured error responses for MCP tools
  - 2.3 Distribute tools across agents and configure `tool_choice`
  - 2.4 Integrate MCP servers into Claude Code and agent workflows
  - 2.5 Built-in tools (Read, Write, Edit, Bash, Grep, Glob)
- **Domain 3: Claude Code Configuration & Workflows**
  - 3.1 CLAUDE.md hierarchy, scoping and modular organisation
  - 3.2 Custom slash commands and skills
  - 3.3 Path-specific rules
  - 3.4 Plan mode vs direct execution
  - 3.5 Iterative refinement
  - 3.6 Claude Code in CI/CD
- **Domain 4: Prompt Engineering & Structured Output**
  - 4.1 Explicit criteria to raise precision and cut false positives
  - 4.2 Few-shot prompting
  - 4.3 Structured output via tool use and JSON schemas
  - 4.4 Validation, retry and feedback loops
  - 4.5 Batch processing strategies
  - 4.6 Multi-instance and multi-pass review
- **Domain 5: Context Management & Reliability**
  - 5.1 Preserve critical info across long context
  - 5.2 Escalation and ambiguity resolution
  - 5.3 Error propagation across multi-agent systems
  - 5.4 Context in large-codebase exploration
  - 5.5 Human review workflows and confidence calibration
  - 5.6 Information provenance and uncertainty in multi-source synthesis

### Technologies and scope (Appendix) [G-AF][official]

**Technologies:**
- Agent SDK: `stop_reason`, hooks (PostToolUse), Task tool subagents, `allowedTools`.
- MCP: `isError`, `.mcp.json`, environment-variable expansion.
- Claude Code configuration: `.claude/rules/` with YAML path globs, `.claude/commands/`, `.claude/skills/` SKILL.md frontmatter (`context: fork`, `allowed-tools`, `argument-hint`), plan mode, `/memory`, `/compact`, `--resume`, `fork_session`, Explore subagent.
- Claude Code CLI flags: `-p`, `--output-format json`, `--json-schema`.
- `tool_choice` values: auto, any, forced.
- Message Batches API: 50% cheaper, 24-hour window, `custom_id`, no multi-turn tool calling.
- Other topics: JSON Schema (nullable, enum, "other" + detail), Pydantic, few-shot, prompt chaining, lost-in-the-middle, confidence calibration with stratified sampling.

**Out of scope:**
- Fine-tuning.
- API auth, billing, OAuth or key rotation.
- Hosting MCP servers.
- Model internals, constitutional AI and RLHF.
- Embeddings and vector DBs.
- **Computer use, vision, streaming/SSE.**
- Rate limits and pricing calculations.
- Cloud-provider configuration.
- Benchmarks.
- **Prompt caching details (only that it exists).**
- Tokenization.

**Samples:** 12 sample questions grouped by scenario (§9), plus preparation exercises (§8).

---

## 4. Claude Certified Architect – Professional: code **CCAR-P**

### Exam facts

| Fact | Current version (Nov 2026, v1.1) [G-AP-1.1][official] | From 7 Dec 2026 [G-AP-Dec7][official] |
|---|---|---|
| Items | **63** | **70** (60 scored + 10 unscored) |
| Format | Multiple-choice and multiple-response | Scenario-based multiple-choice; each item states how many to select |
| Time | 120 min | 120 min |
| Pass | 720 | 720 |
| Fee | $175 USD | $175 USD |
| Prereq | None. Recommended: 3+ years in systems architecture or platform engineering; 6+ months with Claude or an LLM in production | None. **CCAR-F is recommended but not required** |

### Blueprint: domain weights

| # | Domain | Current version (v1.1) | From Dec 7 |
|---|---|---|---|
| 1 | Solution Design & Architecture | 17% | 18% |
| 2 | Claude Models, Prompting & Context Engineering | 13% | 13% |
| 3 | Integration | 19% | 21% |
| 4 | Evaluation, Testing & Optimization | 16% | 17% |
| 5 | Governance, Safety & Risk Management | 14% | 16% |
| 6 | Stakeholder Communication & Lifecycle Management | 14% | **7%** |
| 7 | Developer Productivity & Operational Enablement | 7% | 8% |

### Task statements: current version [G-AP-1.1][official]

- **D1 Solution Design & Architecture:**
  - Translate business problems into Claude solutions.
  - Design end-to-end architectures (input → processing → output → feedback loops).
  - Choose a pattern: workflow, agentic or augmented LLM.
  - Design multi-agent systems and orchestration.
  - Decompose complex problems.
  - Align solutions to business value pillars.
- **D2 Claude Models, Prompting & Context Engineering:**
  - Select a model.
  - Design system prompts, templates and guardrails.
  - Apply zero-shot, few-shot and chain-of-thought.
  - Optimise the context window and token usage.
  - Reuse prompts via caching, modular prompts and Skills.
- **D3 Integration:**
  - Spot capability bloat in tool and agent configuration.
  - Find authN/authZ gaps.
  - Weigh accuracy against latency.
  - Choose observability at scale.
  - Design a RAG pipeline (chunking, indexing).
  - Match retrieval strategy to the data.
  - Choose MCP vs API/CLI vs agent-to-agent.
  - Choose progressive discovery vs monolithic context.
- **D4 Evaluation, Testing & Optimization:**
  - Define metrics (accuracy, latency, cost, safety, security).
  - Design eval datasets.
  - Run A/B tests.
  - Diagnose prompt failure, hallucination and model mismatch.
  - Optimise tokens, latency and cost.
  - Monitor with logging and observability.
- **D5 Governance, Safety & Risk Management:**
  - Guardrails.
  - Risks and failure modes.
  - Human-in-the-loop.
  - Compliance (GDPR, HIPAA, FedRAMP).
  - Ethics.
- **D6 Stakeholder Communication & Lifecycle Management:**
  - Discovery and requirements.
  - Communicate trade-offs.
  - Feedback loops and SLAs.
  - Documentation.
  - Lifecycle phases.
- **D7 Developer Productivity & Operational Enablement:**
  - Configure Claude Code for teams.
  - Improve developer workflows.
  - Debugging and operational issues.

### Skills from 7 Dec 2026 [G-AP-Dec7][official]

- **D1 Solution Design and Architecture:**
  - Task Delegation Between Claude and Humans
  - End-to-End Architecture Evaluation
  - Architectural Pattern Selection (workflow, agentic, augmented-LLM, Skills-based)
  - Orchestrator and Subagent Decomposition
  - Value-Based Architectural Decisions
  - **Deployment Surface and Agent Runtime Selection.** Surfaces: Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry. Runtimes: Messages API loop, self-hosted Agent SDK or headless Claude Code, Claude Managed Agents.
- **D2 Claude Models, Prompting, and Context Engineering:**
  - Model Tier Selection
  - System Prompt Diagnosis and Revision
  - Prompting Technique Selection (prompted reasoning vs native thinking)
  - Context Composition and Token Economics
  - Cache Breakpoints and Reusable Packaging
  - Reasoning Effort and Context Lifecycle (context editing, memory tool, compaction)
- **D3 Integration:**
  - Least-Privilege Tool Configuration
  - Authentication and Authorization Posture
  - Relieving the Binding Performance Constraint
  - Instrumentation and Monitoring Gaps
  - Retrieval Architecture Selection (RAG vs agentic search vs full corpus; contextual retrieval)
  - Connection Mechanism Selection
  - Progressive Discovery vs Monolithic Context Loading
  - Production Reliability Controls (rate limits, retry, idempotency, fallback routing)
- **D4 Evaluation, Testing, and Optimization:**
  - Evaluation Coverage Gaps
  - Deriving Evaluations from Business Processes
  - LLM-as-Judge Design and Bias (position, verbosity, self-preference, judge drift)
  - Experimental Design for Configuration Comparison (trials per case vs variance)
  - Root-Cause Isolation from Logs and Traces
  - Cost and Latency Optimization (cache hit rates)
  - Model Version Migration
- **D5 Governance, Safety, and Risk Management:**
  - Guardrail Placement
  - Prompt Injection Surface and Controls (retrieved docs, tool results, MCP responses, third-party Skills)
  - Risk Assessment and Ranking
  - Human-in-the-Loop Checkpoints
  - Architectural Controls for Compliance Obligations (residency, ZDR, PII redaction, audit, tenant isolation)
  - Bias Source Identification and Mitigation
- **D6 Stakeholder Communication and Lifecycle Management:**
  - Unsupportable Commitments in Requirements and SLAs
  - Architecture Decision Records
  - Operational Handoff Completeness
- **D7 Developer Productivity and Operational Enablement:**
  - Packaging and Distributing Claude Code Workflows (plugins, marketplace, managed settings)
  - Agent SDK and Claude Code Configuration (permission modes default, acceptEdits, plan, auto, dontAsk, bypassPermissions)
  - Accountability for AI-Generated Code

**Samples (v1.1):** D3 (remove unneeded refund and delete tools, i.e. least privilege), D2 (stable prefix plus prompt caching), D4 (stale RAG chunks after a document refresh).

---

## 5. Claude Certified Developer – Professional: code **CCDV-P** (5th cert)

**Status: verified as an official exam.**
- It appears on [PVUE][official] and has an official guide [G-DP][official]: v1.0, effective Nov 2026, "Initial publication".
- It is **not** in the [Blog] post, which lists only 4 credentials.
- Its launch date is unknown. The guide is effective Nov 2026, and PVUE lists it as bookable but not among the exams updating on Dec 7.

### Exam facts [G-DP][official]

| Fact | Value |
|---|---|
| Items | 70 (60 scored + 10 unscored) |
| Format | Scenario-based multiple-choice and multiple-response |
| Time | 120 min |
| Pass | 720 |
| Fee | $175 USD |
| Prereq | None. CCDV-F is recommended. **The CCDV-F scope is assumed knowledge** |

### Blueprint [G-DP][official]

| # | Domain | Weight | Skills |
|---|---|---|---|
| 1 | Advanced Agent Architecture and Orchestration | 17% | Multi-Agent Orchestration; Durable Execution and State Management; Architecture Selection at Scale; Context and Memory Architecture |
| 2 | Production Integration, Reliability, and Knowledge Grounding | 20% | Reliability Engineering (retry, circuit breakers, cross-model, cross-region and cross-platform fallback); Scale and Throughput Management; Production MCP and Change Management; Retrieval and Knowledge Grounding at Scale |
| 3 | Observability and Production Monitoring | 12% | Telemetry and Instrumentation (incl. ZDR content capture); Production Monitoring and Alerting (SLIs and SLOs, drift); Trace Analysis at Scale |
| 4 | Advanced Debugging and Incident Response | 10% | Complex Failure Diagnosis; Incident Response and Learning Loops |
| 5 | Evaluation Engineering and Quality Assurance | 12% | Evaluation System Design (CI/CD gates); LLM-as-Judge Engineering; Online Quality Measurement (A/B) |
| 6 | Cost and Latency Optimization at Scale | 8% | Cost Architecture at Scale (routing and cascades, caching); Latency Engineering (TTFT, parallel tools, effort tuning) |
| 7 | Runtime Guardrails and Production Security | 11% | Runtime Guardrail Systems; Threat Defense and Adversarial Testing (OWASP LLM Top 10, NIST AI RMF and GenAI Profile); Identity, Secrets, and Audit at Scale (workload identity federation) |
| 8 | Agent Fleet Operations for Software Delivery | 10% | Parallel Agent Orchestration (worktrees); Verification and AI Code Review Operations (shadow mode); Unattended and Event-Driven Agent Operations; Organization-Wide Coding Agent Configuration (managed settings, MCP allowlists, gateway) |

---

## Conflicts / unverified

1. **Exam code for Architect Foundations.**
   - The official code is **CCAR-F** [G-AF], and PVUE uses the same code.
   - "CCA-F" is a third-party abbreviation used by Udacity, Educative and Whizlabs; some call it "CCAR-F, formerly CCA-F". No official source uses CCA-F.
   - "CCA-001" appears only in a DEV.to study-guide title (dev.to/ajbuilds) [3rd-party]. **I found no official use of CCA-001; treat it as wrong.**
   - Similarly, the official code for Architect Professional is CCAR-P. "CCA-P" is third-party usage.
2. **CCAR-F fee.**
   - Some third-party sites say **$99**; the official guide says **$125**. The $99 figure is probably confused with CCAO-F.
3. **CCAR-F launch date.**
   - Third-party sites give 12 or 13 March 2026. Not checked against an official source.
   - The guide's change history says only "1.0 July 2026 – Formatting and layout updates", which implies an earlier pre-1.0 version existed.
4. **"Four" vs five certifications.**
   - [Blog] lists 4 credentials and its text says "three new". Only 3 are marked new, so Architect F appears to be the older one.
   - PVUE and the CDN guides confirm a **5th, CCDV-P**. Its launch announcement and date are unverified.
5. **7 Dec 2026 update: verified** [PVUE plus the Dec 7 guides].
   - It applies to CCAO-F, CCDV-F and CCAR-P only. CCAR-F and CCDV-P do not change.
   - All three updated exams move to 70 items (60 scored + 10 unscored) and scenario-based multiple-choice.
   - CCAO-F goes from 7 to 6 domains.
   - CCDV-F weights are rebalanced: Applications and Integration drops from 33.1% to 20%, and Claude Code (3.1% → 8%) and Eval (2.6% → 10%) rise.
   - In CCAR-P, Stakeholder Communication drops from 14% to 7%.
6. **Item format wording.**
   - The Dec 7 guides for CCAO-F, CCDV-F and CCAR-P say "Scenario-based multiple-choice items; each item states how many responses to select". They no longer say "multiple-response", even though candidates may still be asked to select more than one answer.
   - CCDV-P keeps the wording "multiple-choice and multiple-response".
   - It is unclear whether multi-select items still exist on the three updated exams.
7. **Third-party CCDV-F numbers.**
   - Most third-party guides (credfarmer, zehon, aicertguides) give the v1.1 weights (33.1% and so on) and 53 items. These match the official v1.1 guide.
   - Preporato gives "70 Q, 20%→8%". That matches the Dec 7 guide, not the current one.
   - Both are correct, for different dates.
8. **CCAO-F weights.**
   - The findskill search summary called the domain weights single-sourced. The official v1.1 guide now confirms them.
9. **Partner Academy FAQ** (anthropic-partners.skilljar.com/page/faq-certifications) still returns 403.
   - So it is unverified whether non-partners can register. [Blog] says the exams are available to Claude Partner Network members, and membership is free.
10. **Sample questions.**
    - These come only from the official guides: 3 per guide for CCAO-F, CCDV-F, CCAR-P and CCDV-P, and 12 for CCAR-F.
    - There is no official public practice exam. Third-party "practice tests" are unofficial.
