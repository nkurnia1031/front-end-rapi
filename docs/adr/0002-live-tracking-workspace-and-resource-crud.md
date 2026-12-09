# ADR 0002: Live Tracking 4-Tab Workspace, Unit Lifecycle CRUD, & Personnel Roster Management

- **Status**: Accepted
- **Date**: 2026-12-09
- **Context**: Based on field emergency operations / CAD UX research ([`live-tracking-field-ops-research.md`](../live-tracking-field-ops-research.md)) and user grill decisions.

## Decision

1. **4-Tab Operational Workspace (`/dashboard/tracking`)**:
   - Split the single-page tracking view into 4 focused tabs:
     - **Peta Live** (all authorized roles: `admin`, `member`, `viewer`): Live map, searchable unit list, selected unit roster & 30-day position history, browser GPS tracker, active dispatch overview, and SOS alert banner.
     - **Kelola Unit** (`admin`): Full Unit CRUD (Create, Edit, Description/Specs, Archive/Deactivate, Reactivate, and Safe Permanent Delete for archived units without active operational records).
     - **Roster & Personel** (`admin`): Active unit roster table/cards (Edit Role with field presets + custom, Move/Reassign Unit atomically, Unassign/Remove), Unassigned/Standby personnel list with 1-click assignment, and Quick Create Personnel modal (creates `member`/`admin` account via `Users-CRUD` with optional immediate unit assignment).
     - **Dispatch & SOS** (`admin` full control; `member`/`viewer` read-only): Dispatch creation with automatic nearest-unit recommendations (`TrackingNearest`), dispatch status progression, and SOS alert triage (`Acknowledge` / `Resolve`).
2. **Unit Lifecycle & Safety**:
   - Soft-archive (`isActive = 0`) is the default deactivation action so 30-day GPS & dispatch history remains intact, and archived units can be listed (`includeInactive=1`) and reactivated (`PUT` `isActive: true`).
   - Permanent delete (`DELETE` with `permanent: true`) is permitted **only** when the unit is already archived (`isActive = 0`) and has zero active sessions, active dispatches, active SOS alerts, or active assignments.
3. **UI Confirmation Safety**:
   - Replace browser `window.confirm` with an accessible UI `ConfirmDialog` for destructive/sensitive actions (unit archive/delete, personnel unassign, SOS trigger).
4. **Canonical Clock & MVP Boundaries**:
   - Preserve PHP `Asia/Jakarta` (`TrackingSupport::now()`) across all tracking controllers and keep 10-second live polling + browser geolocation watch intact.
