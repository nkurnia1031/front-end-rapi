# Coding Standards

Judgement-call rules for code review (`/code-review`). Mechanical rules belong in ESLint, TypeScript, or automated tests rather than here.

## Dashboard layout and scrolling

- `DashboardPageShell` (`components/dashboard-page-shell.tsx`) locks `.app-viewport` and `.app-shell-content` to `overflow: hidden` by default for split-pane workspaces (such as `EntityManagementPage` and `UserManagement`) that manage independent internal scroll panes.
- Any page rendered inside `DashboardPageShell` whose primary flow is vertical content must opt in with `<DashboardPageShell scrollable ...>` so `<main>` owns page-level scrolling. Do not rely on inner `<section>` wrappers to remember `h-full min-h-0 flex-1 overflow-y-auto`.
- Avoid menu-name special cases inside `DashboardPageShell` (e.g. checking `activeMenu === "tracking"` to alter flex or overflow behavior); model layout capabilities as explicit props.

## Playwright E2E alignment

- When changing page headings, accessible button names, or above-the-fold layout height on a page covered by `tests/e2e/*_playwright.py`, update and run the matching Playwright script in the same change.
- New Playwright scripts under `tests/e2e/` must launch Chromium through `launch_headless_chromium` from `tests/e2e/playwright_helpers.py` rather than hardcoding OS-specific browser paths.

## API POST FormData contract

- `apiFetch` serializes JSON `POST` bodies into bracket-notation `FormData` (see `docs/adr/0001-role-ownership-and-formdata-contract.md`). New `POST` endpoints that accept arrays or nested objects must wrap the payload in `{ input: ... }` on the frontend and read it via `TrackingSupport::input($Request)` in PHP.
