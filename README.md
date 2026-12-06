# BK Intelligence

**Connect. Create. Trade. Innovate.**

Early-stage MIT-licensed open-source intelligence tools spanning architecture, trading research, media, emerging trends, life and automation.

## Core review candidate v0.2

A dependency-free JavaScript engine and CLI validate versioned JSON task records, prioritize overdue work, produce aggregate daily digests and merge backups without modifying inputs. No AI service, live market data or autonomous agent is connected.

## Quick start

Node.js 18+; no dependency installation required.

```sh
node --test tests/*.test.js
node cli.js validate examples/workspace.json
node cli.js digest examples/workspace.json 2026-12-06
node cli.js digest examples/workspace.json 2026-12-06 --include-titles
node cli.js merge examples/workspace.json examples/workspace.json
```

Example data is fictional. Digest output excludes user-entered text by default; counts can still be sensitive. The optional title mode exposes task titles. Inputs and outputs are unencrypted. Do not use confidential records. Never redirect merge output into either input file.

## Status

Unreleased candidate pending independent review and release approval. The separately developed browser interface is not part of this branch's verified scope. Genuine community adoption is not yet established. Contributions and reproducible feedback are welcome.

## License

MIT; see LICENSE.
