# Corrective review and Claude handover — 2026-12-06

Base main: 6161aff4a72eeaaa52b479f1fbfc56233643dc81. PR #1 draft head: 81ca025a78a936026cd3db0b8a6c19a667d4ebc6. Candidate branch: dev/daily-intelligence-mvp. Scope: issue #2. Do not merge or release. No private BK systems, external communications, purchases or production changes.

Baseline CI: https://github.com/bacilio85-svg/BK-Intelligence/actions/runs/47629812906 — job 146019519905, Node v24.22.3, 28 passed, 0 failed; checkout action emitted Node 20 deprecation warning. New candidate test evidence must be checked against its exact commit/PR before approval.

## Corrective register
| ID | Evidence | Candidate response / outstanding |
|---|---|---|
| C01 | Main contains README, LICENSE, gitignore only; PR #1 focuses on tasks | Pivot README and new product UI; retain old modules |
| C02 | radar.js sorts topic then date, trusts supplied minutes, exact event/URL only | New computed time, explainable importance/recency/interest ranking, normalized URL/title/event dedupe; heuristic only |
| C03 | radar.js one invalid record aborts whole briefing | New per-record isolation and reason counts |
| C04 | No product UI in PR #1 | Static responsive candidate; real browser/accessibility tests outstanding |
| C05 | No live collection or source verification | Explicit unverified import, fictional fixtures; source adapters and provenance outstanding |
| C06 | No feedback | In-memory useful/hide; no learned preferences or telemetry |
| C07 | CI uses runner-default Node, one version only; checkout warning | Keep existing CI for scope control; pin supported LTS matrix/action after independent review |
| C08 | Legacy merge can exceed 2000-record limit and throw; legacy summaries bypass validation | Keep secondary; fix separately with regression tests |
| C09 | No security/contribution guidance on candidate base | Add policies; private reporting availability unverified |
| C10 | No evidence of adoption | Pilot goals only; no claims or fabricated metrics |

## Architecture and risk
Pure selector + static browser, no services. New explicit schema (event, topic, published UTC date, importance 1–5, title, fact, interpretation, optional action, source, HTTPS URL). Inputs are not evidence: date and importance are supplied, not validated against publisher. Reading estimate uses 180 words/minute plus overhead, not measured; non-space languages and reading source pages are not covered. Exact normalization can miss paraphrased duplicates or conflate similar titles. No source diversity or primary-source weighting yet. Feedback does not affect score; hiding event IDs does. Source links require user click; links may lead to untrusted sites. No independent security or accessibility review. No browser execution evidence yet.

## Competition (official sources checked 2026-12-06)
Feedly https://feedly.com/market-intelligence/pricing — paid AI monitoring and enterprise research. Inoreader https://www.inoreader.com/features/intelligence and https://www.inoreader.com/pricing — subscriptions, filters, rules, AI digests. Google News https://support.google.com/googlenews/answer/9005749 and https://support.google.com/googlenews/answer/7688469 — personalized free news and briefings. FreshRSS https://freshrss.github.io/FreshRSS/en/ — AGPL-3.0 self-hosted feeds. Miniflux https://miniflux.app/features.html and https://miniflux.app/hosting.html — self-hosted reader/API, hosted subscription; reading estimates and privacy controls already exist. Perplexity https://www.perplexity.ai/hub — cited research, free/paid services. Our differentiation is a hypothesis: fixed attention budget, explicit ranking and implications across professional interests. Test with real users; avoid rebuilding aggregation. Consider separate-process Miniflux/FreshRSS adapters; verify licenses and content terms before integration.

## Program eligibility
https://www.anthropic.com/claude-for-oss-terms and https://claude.com/contact-sales/claude-for-oss — general eligibility includes GitHub account at least two years old, recent OSS activity, qualifying license, individual eligibility. Maintainer thresholds or discretionary ecosystem dependency route are required at application submission. No verified qualifying adoption, account age or other track evidence in this audit. No duplicate application or manufactured metrics. Program personal-use rules and overage conditions apply; approval is Anthropic's decision.

## Simulated role-based reviews (not independent agent work)
Joelle: measure time saved, not activity. Vanui: keep release gated, handle empty/error states. Jack: reproduce tests, run browser and adversarial cases. Alex: reuse existing feed readers, keep adapters isolated. Emma: recruit consenting pilots only with authorization. Rojenna: require source/date/claim separation. John: no financial advice or live market claims from fixtures. Salem: verify content and software licenses, reporting route and privacy obligations. No agent execution or independent signoff claimed.

## Claude next tasks (in order)
1. Check exact branch head, diff against PR #1, reproduce tests and CI; independently audit XSS, URL handling, import limits, keyboard accessibility and mobile layouts.
2. Correct defects before extending functionality; add browser tests and supported Node matrix; avoid duplicate CI costs. Keep main and PR #1 unchanged.
3. Design a single allowlisted zero-cost public source adapter; verify terms and provenance; demonstrate real retrieval with timestamp, failure cases and no credentials. Do not call collected claims verified unless actually checked.
4. Add source diversity and meaningful local opt-in feedback; calibrate reading duration and ranking with consenting pilot users.
5. Propose release only after security review, accurate docs, passing tests and maintainer authorization. Five pilots is a goal, not an achievement.
