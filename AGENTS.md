## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Use `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repo. See `docs/agents/domain.md`.

### Issue implementation

Implement all issues directly on `main` in this repository. Do not create per-issue branches.

### Interactive questions

Always ask the user questions (including during `/grill-with-docs`, `/grill-me`, `/grilling`, and design clarifications) using an interactive selectable format (`ask_question` tool with selectable options and the recommended option listed first) instead of plain text questions.

## Browser testing

For browser or UI testing, always use Playwright headlessly. Use the repository's Playwright configuration and helpers when available. Use `agent-browser` for manual testing only when it is truly needed and Playwright cannot answer the question; file a separate GitHub issue describing the purpose and scope before running that manual test. Never commit credentials or browser auth state.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
