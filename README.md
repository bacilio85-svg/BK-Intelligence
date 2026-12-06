# BK Intelligence

A local-first, open-source experiment in daily intelligence for busy professionals. The goal is a useful five-minute briefing rather than an endless feed or a task manager.

## Unreleased daily intelligence review candidate

Open index.html from a local checkout in a modern browser, or serve this directory locally (no paid service required). The initial demo uses entirely fictional data and a fixed as-of date. Select interests, reading budget and freshness; build a briefing; hide or mark items useful. Feedback is in memory only and does not train a model. Import a local JSON array using the format in demo-data.js (export it with node -e "console.log(JSON.stringify(require('./demo-data'),null,2))" > demo.json). Imported claims are always unverified. No remote fetch, AI, telemetry, account, persistent storage or publication mechanism exists in this candidate. Do not import confidential data.

## Tests

Use a supported Node.js LTS (22 or 24). Run:

    node --test tests/*.test.js

The legacy task-management CLI remains available (node cli.js validate examples/workspace.json). It is secondary and not part of the intelligence UI.

## Architecture

briefing.js is the deterministic pure selector shared by browser and Node. demo-data.js contains synthetic input. briefing-ui.js uses textContent and validated HTTPS links; index.html and briefing.css are static. The old radar.js and core.js remain intact for rollback and separate review. See docs/CORRECTIVE-REVIEW.md for known limitations and roadmap. No external dependencies or code copied from other projects.

## Status and contributions

Unreleased branch pending independent review. Real adoption, live collection, accessibility and reading-time accuracy have not been established. See CONTRIBUTING.md and SECURITY.md. MIT license (LICENSE).
