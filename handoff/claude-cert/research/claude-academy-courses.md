# Anthropic learning content for Claude certifications (researched 2026-12-01)

Method: WebFetch returned 403 on skilljar, but plain `curl` with a browser UA returned the full catalog HTML
for both Skilljar sites, and `academy.claude.com` (the new "Claude Academy" site) returned full course pages
including lesson lists. Raw dumps are in `scratchpad/sj/`, `scratchpad/ac/`, `scratchpad/pdf/` (exam guide PDFs + text).
All facts below are [official] unless tagged [3rd-party].

## 0. Big picture (what changed vs the "13–17 courses" reports)

- The public academy now has TWO front-ends: `anthropic.skilljar.com` (legacy Skilljar catalog, 21 entries) and
  **`academy.claude.com`** ("Claude Academy", 30 courses with lesson counts, hours, quizzes, badges). Same content, academy.claude.com is newer
  and has more (Claude Tag, Tool use with the Messages API, Introduction to evals, AI-native SDLC playbook, Human-agent teams).
  [official] https://academy.claude.com/courses , https://anthropic.skilljar.com/
- There are now **5 certifications**, not 4: Associate – Foundations ($99), Developer – Foundations ($125),
  **Developer – Professional ($175, new)**, Architect – Foundations ($125), Architect – Professional ($175).
  [official] https://anthropic-partners.skilljar.com/page/faq-certifications
  (The certifications table page still lists only 4; the FAQ + prep page list 5.) [official] https://anthropic-partners.skilljar.com/page/partner-certifications
- Exams are partner-only (Claude Partner Network, company email domain), delivered by **Pearson VUE** (OnVUE or test center) since 2026-11-12.
  Associate does NOT count toward partner-tier eligibility. Validity 12 months; on-time renewal = free non-proctored assessment on Partner Academy.
  Retake waits 14/30/90 days, max 4 attempts per rolling 12 months. **The old practice exam was retired in the move to Pearson**;
  the exam guide's sample questions are the only official practice. Exams + prep available in English and Japanese. [official] FAQ above.

## 1. Exam guides (official PDFs, v1.0, effective July 2026)

All: multiple-choice + multiple-response, 120 min, scaled 100–1000, pass 720, per-domain % on score report, 3 sample questions in §8.

| Cert | Code | Items | Domains (weight) | PDF |
|---|---|---|---|---|
| Associate – Foundations | CCAO-F | 60 | 1 Prompting & Task Execution 14 · 2 Output Evaluation & Validation 21 · 3 Product & Model Selection 12 · 4 Workflow Integration & Solution Design 16 · 5 Configuration & Knowledge Mgmt 12 · 6 Governance, Risk & Responsible Use 15 · 7 Troubleshooting & Optimization 10 | [link](https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F6nizmqk8tpzpfjvt6qmmav7rh%2Fpublic%2F1783542847%2FClaude+Certified+Associate+%E2%80%93+Foundations+Exam+Guide.pdf) |
| Developer – Foundations | CCDV-F | 53 | 1 Agents & Workflows 14.7 · 2 Applications & Integration 33.1 · 3 Claude Code 3.1 · 4 Eval, Testing & Debugging 2.6 · 5 Model Selection & Optimization 16.8 · 6 Prompt & Context Engineering 11.0 · 7 Security & Safety 8.1 · 8 Tools & MCPs 10.6 | [link](https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F6nizmqk8tpzpfjvt6qmmav7rh%2Fpublic%2F1783542875%2FClaude+Certified+Developer+%E2%80%93+Foundations+Exam+Guide.pdf) |
| Architect – Foundations | CCAR-F | 60 | 1 Agentic Architecture & Orchestration 27 · 2 Tool Design & MCP Integration 18 · 3 Claude Code Config & Workflows 20 · 4 Prompt Engineering & Structured Output 20 · 5 Context Mgmt & Reliability 15. 4 scenarios drawn from bank of 6 | [link](https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F6nizmqk8tpzpfjvt6qmmav7rh%2Fpublic%2F1783542750%2FClaude+Certified+Architect+%E2%80%93+Foundations+Exam+Guide.pdf) |
| Architect – Professional | CCAR-P | 63 | 1 Solution Design & Architecture 17 · 2 Models, Prompting & Context Eng 13 · 3 Integration 19 · 4 Evaluation, Testing & Optimization 16 · 5 Governance, Safety & Risk 14 · 6 Stakeholder Comms & Lifecycle 14 · 7 Developer Productivity & Operational Enablement 7 | [link](https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F6nizmqk8tpzpfjvt6qmmav7rh%2Fpublic%2F1783542810%2FClaude+Certified+Architect+%E2%80%93+Professional+Exam+Guide.pdf) |
| Developer – Professional | ? | ? | 8 domains (from prep page): Advanced Agent Architecture & Orchestration; Production Integration, Reliability & Knowledge Grounding; Observability & Production Monitoring; Advanced Debugging & Incident Response; Evaluation Engineering & QA; Cost & Latency Optimization at Scale; Runtime Guardrails & Production Security; Agent Fleet Operations for Software Delivery. No public guide PDF found. | — |

Developer – Foundations sub-skills (official PDF): D1 Agent Architecture 4.5 / Agent Construction 5.3 / Agent Patterns & Frameworks 4.9;
D2 Understanding Requirements 3.4 / Systems Life Cycle 2.8 / Claude API Mechanics 6.8 / Software Eng Foundations 7.4 / Claude Application Design 8.6 / Configuration Mgmt 4.1;
D3 Claude Code Operation 3.1; D4 Debugging & Error Handling 2.6; D5 LLM Fundamentals 5.2 / Technical Fundamentals 6.1 / Model Selection & Tradeoffs 2.7 / Cost & Token Mgmt 2.8;
D6 Context Engineering 3.8 / Prompt Engineering 4.6 / Output Handling 2.6; D7 Security & Safety 8.1; D8 Tools & MCPs 10.6.

Architect – Foundations scenarios: 1 Customer Support Resolution Agent, 2 Code Generation with Claude Code, 3 Multi-Agent Research System,
4 Developer Productivity with Claude, 5 Claude Code for CI, 6 Structured Data Extraction. 30 task statements (1.1–1.7, 2.1–2.5, 3.1–3.6, 4.1–4.6, 5.1–5.6),
e.g. 1.5 Agent SDK hooks, 1.7 session state/resumption/forking, 2.2 structured MCP error responses, 3.3 path-specific rules, 3.4 plan mode vs direct, 3.6 CI/CD,
4.3 structured output via tool use + JSON schema, 4.5 batch processing, 5.2 escalation, 5.6 provenance. Recommended 6+ months building with API/Agent SDK/Claude Code/MCP.

## 2. Partner Academy prep courses (anthropic-partners.skilljar.com) — partner login required to take lessons; catalog/path pages are public

Index: [official] https://anthropic-partners.skilljar.com/page/claude-certification-exam-prep-courses

### 2.1 Claude Certified Associate – Foundations Prep Course (8 modules, ~6.5 h)
URL: https://anthropic-partners.skilljar.com/path/claude-certified-associate-foundations [official]
Audience: knowledge workers already using AI tools (ops, marketing, PM, education, comms). Recommended first: Claude 101, AI Fluency: Framework & Foundations, AI Capabilities and Limitations.
Modules (minutes) — map 1:1 to the 7 exam domains:
1. Claude Platform & Model Foundations (59) — entry point, capability features, model, context → D3
2. Prompting & Task Execution (53) → D1
3. Evaluating & Validating Claude's Output (74) → D2
4. Workflow Integration & Solution Design (63) → D4
5. Configuration & Knowledge Management (47) — Projects, instructions, knowledge sources → D5
6. Governance, Risk & Responsible Use (55) → D6
7. Troubleshooting & Optimization (30) → D7
8. Course Summary & Next Steps (8)

### 2.2 Claude Certified Developer – Foundations Prep Course (5 modules, ~13 h)
URL: https://anthropic-partners.skilljar.com/path/claude-certified-developer-foundations [official]
Audience: hands-on builder who writes production code, builds agents, runs evals. Recommended first: Claude 101, Claude Code 101, Claude Platform 101, Claude Code in Action,
AI Fluency F&F, Building with the Claude API, Intro to MCP, MCP Advanced Topics, AI Capabilities and Limitations.
Modules (minutes):
1. MSO Foundations (57) — tokens, context window as budget, sampling/non-determinism, model tiers, SDK vs REST → D5
2. Production-Grade Prompting, Agents & Tool Use (209) → D1, D6, D8, D2 (API mechanics)
3. Claude Code, MCP & Integration (142) — permission model, project context, Skills/plugins, MCP without leaking creds → D3, D8, D2
4. Production Engineering, Evals & Security (211) — eval suites, tracing, cost/latency/reliability budgets, prompt injection, secrets → D4, D7, D5
5. Accelerators & IP Contribution (155) — packaging reusable accelerators, platform choice → D2 (lifecycle/config)

### 2.3 Claude Certified Developer – Professional Prep Courses (8 modules, ~6.6 h + curated reading list)
URL: https://anthropic-partners.skilljar.com/path/claude-certified-developer-professional [official]
Audience: senior/staff/platform/SRE/solutions engineers owning Claude systems in production. Developer–Foundations recommended, not required.
Modules = exam domains (minutes): Production Integration, Reliability & Knowledge Grounding (13); Advanced Agent Architecture & Orchestration (109);
Observability & Production Monitoring (29); Evaluation Engineering & QA (14); Runtime Guardrails & Production Security (79);
Advanced Debugging & Incident Response (40); Agent Fleet Operations for Software Delivery (52); Cost & Latency Optimization at Scale (58).
Lessons are re-used from public courses (e.g. "Designing effective subagents", "What are managed agents?", "Sharing skills", "Hooks as approval gates",
"Permission modes", "Parallel tool calling", "Streaming tool calls", "Continuous evals in CI", "Visibility: what you can measure", "Managing spend", "Steering long sessions").
The page also lists a per-domain study list of docs/cookbooks/engineering posts, e.g. rate limits, errors, streaming, contextual retrieval, citations, search results,
multi-agent research system, effective harnesses for long-running agents, context-engineering cookbook, OpenTelemetry tracing, Claude Code monitoring,
demystifying evals for agents, tool evaluation cookbook, writing tools for agents, secure deployment / hosting Agent SDK, mitigate jailbreaks, postmortems,
prompt caching, batch processing, cost optimization cookbook, academy "Introduction to evals". (Full link list in scratchpad/sj/…developer-professional.txt.)

### 2.4 Claude Certified Architect – Foundations Prep Courses (7 public courses, no dedicated module set)
URL: https://anthropic-partners.skilljar.com/page/claude-certified-architect-foundations-prep-courses [official]
List: AI Fluency: Framework & Foundations; Building with the Claude API; Claude on Google Cloud; Claude Code in Action; Claude 101; Claude with Amazon Bedrock; Introduction to MCP.
Mapping: Building with the Claude API → D1/D2/D4/D5; Intro MCP → D2; Claude Code in Action → D3; AI Fluency/Claude 101 → background; Bedrock/Vertex → platform choice.
Note gap: Agent SDK (hooks, sessions/forking, subagent spawning) is weight-heavy in D1 but has no dedicated course — use Claude Agent SDK docs + Intro to subagents.

### 2.5 Claude Certified Architect – Professional Prep Course (5 modules, ~12 h)
URL: https://anthropic-partners.skilljar.com/path/claude-certified-architect-professional [official]
Audience: end-to-end system designers in an architect role. Recommended first: Claude 101, Claude Code in Action, AI Fluency F&F, Building with the Claude API, Intro MCP, AI Capabilities & Limitations.
Modules (minutes):
1. Claude Platform & Solution Design (238) → D1, D2
2. Enterprise Integration & Production (158) → D3, D4
3. Responsible AI, Safety & Risk for Architects (114) → D5
4. Stakeholder Engagement, Lifecycle & GTM (178) → D6
5. Team Enablement & Operational Productivity (45) → D7

### 2.6 Other partner-only learning (not cert prep but relevant)
Role paths: Claude Associate, Claude Developer, Claude Architect, Claude FDE, Claude Administrator, Claude Enterprise, Claude Security, Claude Code, Claude Cowork,
Claude Developer Platform (e.g. /path/claude-architect = AI Fluency for Builders, Claude Code 101, Claude Platform 101, Claude Platform & Model Foundations,
Delivery Methodology, Deployment Architecture, Intro MCP, Intro subagents, Product Foundations). Claude Code partner badge path (10 courses: Product Foundations,
Deployment Architecture, Security & Governance, Administration & Measurement, Delivery Methodology, capstone). Model briefings ("Upgrade a client's build to the
Claude 5.5 models", "Working with Claude Fable 5.1"), CPN Connect webinars, Partner Basecamp prework, role reading lists. [official] https://anthropic-partners.skilljar.com/

## 3. Public courses (academy.claude.com / anthropic.skilljar.com) — free, no Anthropic account needed

Lessons/hours from https://academy.claude.com/courses [official]. "Cert" = which prep list cites it (A=Associate, DF=Dev Foundations, DP=Dev Pro, AF=Architect Foundations, AP=Architect Pro).

| Course | Lessons / quiz / length | Audience | Cert |
|---|---|---|---|
| Claude 101 | 13 / 1 / 2.5 h | anyone using Claude at work | A, DF, AF, AP |
| Claude Code 101 | 12 / 1 / 1.5 h | devs new to coding agents | DF (+DP lessons) |
| Claude Platform 101 | 13 / 1 / 1.5 h | devs starting on API | DF (+DP lessons) |
| Introduction to Claude Cowork | 14 / 1 / 2.5 h | non-coders, desktop | (A background) |
| Introduction to Claude Tag | 11 / 1 / 2.5 h | teams using Claude in Slack | (DP lessons) |
| Claude Code in Action | 9 / 1 / 1 h | devs already using Claude Code | DF, AF, AP (+DP) |
| Introduction to Model Context Protocol | 10 / 1 / 1 h | Python devs | DF, AF, AP |
| MCP: Advanced Topics | 11 / 1 / 1.5 h | MCP devs | DF |
| Introduction to subagents | 4 / – / 45 min | Claude Code users | (DP lessons) |
| Introduction to agent skills | 6 / – / 1 h | Claude Code users | (DP lessons) |
| The AI-native SDLC playbook | 14 / – / 1.5 h | eng/platform/security leads | (DP lessons) |
| Deploying Claude Enterprise with Confidence | 14 / 1 / 2.5 h | admins/rollout owners | (DP lessons) |
| AI Fluency: Framework & Foundations | 14 / 1 / 4 h | everyone | A, DF, AF, AP |
| AI Capabilities and Limitations | 13 / 1 / 3.5 h | everyone | A, DF, AP |
| Building effective human-agent teams (beta) | 5 / 1 / 45 min | team leads | (DP lessons) |
| Building with the Claude API | 67 / 8 / 9 h | software engineers (Python) | DF, AF, AP |
| Tool use with the Messages API | 9 / 1 / 1.5 h | API devs | (DP lessons) |
| Introduction to evals | 4 / 1 / 1 h | API devs | DP |
| Claude with Amazon Bedrock | 65 / 8 / 8 h | devs on AWS | AF |
| Claude on Google Cloud (Vertex AI) | 66 / 9 / 8.5 h | devs on GCP | AF |
| AI Fluency for builders / creative work / educators / pK-12 / facilitators (Teaching AI Fluency) / nonprofits / small businesses / students | 4–10 lessons each | role-specific | none |

### 3.1 Syllabi (lesson titles, official, academy.claude.com/courses/<slug>)

**Claude 101** — Meet Claude: What is Claude?; Your first conversation; Getting better results; How you'll work with Claude on your desktop · Organizing work: Intro to projects; Creating with artifacts; Working with skills · Expanding reach: Connecting your tools; Enterprise search; Research for deep dives · Putting it together: Use-cases by role; Other ways to work with Claude · Conclusion: What's next?; Course quiz.

**Claude Code 101** — What is Claude Code?; How Claude Code works · Installing Claude Code; Your first prompt · Explore→plan→code→commit workflow; Context management; Code review · CLAUDE.md file; Subagents; Skills; MCP; Hooks · quiz.

**Claude Platform 101** — What is the Claude Platform?; Your first API call; Choosing the right model · The agent loop explained; What is tool use?; What is thinking? · Built-in tools; Skills; MCP; Context management · What are managed agents?; Building your first managed agent · Building with Claude Code · quiz.

**Claude Code in Action** (rewritten; old 15-lesson version replaced) — Steer: Steering long sessions · Configure: Writing a CLAUDE.md that Claude actually follows; Verification skills; Permission modes; Hooks · Automate: Scheduled tasks and headless; GitHub Actions and Code Review · Verify & share: Trust it: verifying unsupervised runs; Plugins · quiz.

**Introduction to MCP** — Introducing MCP; MCP clients · Defining tools with MCP; The server inspector · Implementing a client; Defining resources; Accessing resources; Defining prompts; Prompts in the client · Final assessment; MCP review. (Python SDK, async.)

**MCP: Advanced Topics** — Sampling (+walkthrough); Log & progress notifications (+walkthrough); Roots (+walkthrough) · JSON message types; STDIO transport; StreamableHTTP transport; StreamableHTTP in depth; State and StreamableHTTP · assessment.

**Introduction to agent skills** — What are skills?; Creating your first skill; Configuration and multi-file skills; Skills vs other Claude Code features; Sharing skills; Troubleshooting skills.

**Introduction to subagents** — What are subagents?; Creating a subagent; Designing effective subagents; Using subagents effectively.

**Building with the Claude API** (67 lessons, 8 quizzes, final assessment) — Accessing the API (API key, request, multi-turn, system prompts, temperature, streaming, structured data) · Prompt evaluation (eval workflow, test datasets, running evals, model-based & code-based grading) · Prompt engineering (clear/direct, specific, XML tags, examples) · Tool use (13: functions, schemas, message blocks, tool results, multi-turn, multiple tools, fine-grained tool calling, text edit tool, web search tool) · RAG & agentic search (chunking, embeddings, full RAG flow, BM25, multi-index) · Features (extended thinking, images, PDF, citations, prompt caching ×3, code execution & Files API) · MCP (11) · Claude Code & computer use (4) · Agents & workflows (parallelization, chaining, routing, agents & tools, environment inspection, workflows vs agents).

**Claude with Amazon Bedrock** (65/8) and **Claude on Google Cloud** (66/9) — same skeleton as Building with the Claude API on Bedrock / Vertex (Agent Platform): API, prompt evals, prompt engineering, tool use (incl. batch tool, structured data with tools, flexible tool extraction), RAG (adds reranking + contextual retrieval), features, MCP (+ MCP review), agents (Bedrock: Claude Code, parallelizing Claude Code, automated debugging, Computer Use).

**Tool use with the Messages API** — Creating tools that Claude picks; Strict tool use; Parallel tool calling; Streaming tool calls; Code execution; Web search (site-limited); Computer use; Cut the cost of tool-heavy workflows (prompt caching + programmatic tool calling) · quiz.

**Introduction to evals** — When to use what model; Build a minimum viable eval; Iterate the prompt before upgrading the model; Evals in production: CI, batch, and drift · quiz.

**AI-native SDLC playbook** — What changes and where to start · Capture as intent.md · Requirements and design · Plan mode default; The CLAUDE.md; Skills as institutional knowledge; Parallel sessions and subagents · Give Claude a feedback loop; Continuous evals in CI · AI in the PR review loop; Hooks as approval gates; CI/CD integration and deployment · Closing the loop on metrics · Closing.

**Deploying Claude Enterprise with Confidence** — Five decisions and the frame; Owners and intake; Prerequisites · One org or many; Your groups · Surfaces each group gets; Connectors · Governing customizations · Spend caps; Managing spend · Visibility: what you can measure; Adoption signals · How the decisions connect; When a new product arrives · quiz.

**Introduction to Claude Cowork** — What is Cowork; Setting up; What it can do; First task · Get better results faster; Global instructions and projects; Skills; Plugins · Claude in Chrome; Claude for Microsoft 365 · Working safely; Validating skills for plugins; Share with team; Wrap up · quiz.

**Introduction to Claude Tag** — Tag Claude; DM; public channel; private channel; pick the right place · Memory & instructions; Proactivity; Put recurring work on a schedule · Write a request Claude can work with · Expand what Claude owns; Review your team's habits · quiz.

**AI Fluency: Framework & Foundations** (with Dakan & Feller, CC BY-NC-SA) — Intro to AI Fluency; Why AI Fluency; The 4D Framework · What is generative AI; Capabilities & limitations · Delegation; Project planning & Delegation · Description; Effective prompting techniques · Discernment; Description-Discernment loop · Diligence · Conclusion · quiz.

**AI Capabilities and Limitations** — Getting started (3: intro, what we mean by AI, how AI gets its character) · Next token prediction (2) · Knowledge (2) · Working memory (2) · Steerability (2) · When properties collide; Next steps · quiz.

**Building effective human-agent teams (beta)** — Why multiplayer AI matters; How a multiplayer agent differs; What a strong human-agent team looks like; Organizational checklist; Ways to get started · quiz.

## 4. Other official study materials

- Exam guides (PDF, above) — the authoritative scope; each has 3 sample questions with rationale. Only remaining official "practice". [official] FAQ.
- Developer – Professional prep page doubles as a curated reading list of platform.claude.com docs, Claude Cookbook recipes, anthropic.com/engineering posts, Code w/ Claude 2026 talks. [official]
- Claude Platform docs: https://platform.claude.com/docs (prompt engineering, tool use, prompt caching, batch, citations, streaming, errors/rate limits, guardrails). Claude Code docs: https://code.claude.com/docs (incl. Agent SDK, monitoring, secure deployment). [official]
- Claude Cookbooks: https://github.com/anthropics/claude-cookbooks (active, pushed 2026-11-20); also surfaced at https://platform.claude.com/cookbook . [official]
- Prompt engineering interactive tutorial: https://github.com/anthropics/prompt-eng-interactive-tutorial (active). [official]
- https://github.com/anthropics/courses — ARCHIVED; contains anthropic_api_fundamentals, prompt_engineering_interactive_tutorial, prompt_evaluations, real_world_prompting, tool_use notebooks. Still useful for practice. [official]
- https://github.com/anthropics/skills — public Agent Skills repo. [official]
- academy.claude.com also has Tutorials, Use cases, Webinars sections (e.g. tutorial "Choose between a cloud session and Remote Control for a long task"). [official]
- Announcement: "Four role-based certifications…" https://claude.com/blog/four-role-based-claude-certifications [official, not fetched in detail]
- 3rd-party writeups (not verified): https://brendanjameslynskey.github.io/Claude/certifications-report/ , https://medium.com/@Sathariels/anthropic-is-giving-away-free-ai-certifications-heres-how-to-get-one-bc5e06b5c199 [3rd-party]

## 5. Caveats
- Lesson titles inside partner prep modules (2.1, 2.2, 2.5) require login; only module titles/minutes/descriptions are public.
- Developer – Professional exam guide PDF and item count not found publicly.
- The anthropic.skilljar.com public course pages were not fully fetched (slow); syllabi taken from academy.claude.com, which mirrors them.
