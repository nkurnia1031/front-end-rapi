# Entity Form Alignment

This note documents the May 2026 alignment between Dashboard operational forms, entity management pages, TypeScript types, API handlers, and SQL tables.

## Shared Rules

- SQL is the source of truth for persisted fields.
- Dashboard forms remain optimized for fast operational input.
- Management pages expose the complete administrative create/update surface.
- Member relation fields are stored separately from manual text fields.
- Location data uses the same structured object shape: `province`, `city`, `district`, `fullAddress`, `latitude`, `longitude`.
- List pages reuse `EntityManagementPage` and `useListQuery` for server-side pagination, search, filters, and page sizes `10`, `50`, and `All`.
- Add buttons are available for all logged-in roles. Edit/delete buttons are available to admins for all rows, and to members only when the row was created by them, is directly related to their member id, or contains their member id in `taggedMemberIds`.

## Cross-Check Summary

| Entity | Dashboard Form | Management Form | SQL/API Alignment |
| --- | --- | --- | --- |
| `incidents` | Fast report form with status, severity, location, victims summary, photos, needs, victims, reporter, tagged members | Complete form with reporter member relation, manual reporter fields, location filters, photo URL, tagged members | Existing reporter relation/manual fields retained. `taggedMemberIds` reused for role-aware updates. |
| `shelters` | Posko form now includes coordinator member relation, manual coordinator, alternate phone, active/closed timestamps, capacity, facilities | Same fields plus tagged member IDs | Migration `2026_05_12_entity_form_alignment.sql` adds `closedAt` when missing. |
| `evacuation_points` | Titik evakuasi form now includes coordinator member relation, manual contact/callsign/phone, capacity, accessibility, facilities | Same fields plus tagged member IDs | Existing coordinator/contact fields reused. `taggedMemberIds` ensured by migration. |
| `activity_logs` | Created automatically from incident workflows | Managed inside Incident create/update form and Incident Detail, not as a separate page | Migration adds `referenceId` when missing. |
| `needs` | Created inside Dashboard incident report | Managed inside Incident create/update form and Incident Detail, not as a separate page | Migration adds `createdBy` for member-scoped edit/delete. |
| `need_distribution_history` | Created from need update workflows | Shown and maintained through incident/need workflows, not as a standalone management page | `updatedBy` is used for member-scoped edit/delete. |
| `victims` | Created inside Dashboard incident report | Managed inside Incident create/update form and Incident Detail, not as a separate page | Migration adds `groupedIdentifier` and `createdBy` when missing. |
| `photos` | Dashboard upload stores files through `PhotoApi.createWithFile` and updates incident `photoUrl` with first uploaded photo | Managed inside Incident create/update form and Incident Detail; Dashboard keeps file upload | `uploadedBy` is used for member-scoped edit/delete. |
| `custom_markers` | Existing dynamic marker form remains aligned with marker type attributes | Existing custom marker management remains the complete surface | No schema changes required. |

## API Notes

Affected endpoints continue to use the same CRUD/list contract documented in `docs/user-management.md` and `docs/entity-management.md`.

Confirmed API endpoints used by management forms and incident detail workflows:

- `Incidents`
- `Shelters`
- `EvacuationPoints`
- `ActivityLogs`
- `Needs`
- `NeedDistributionHistory`
- `Victims`
- `Photos`

The backend `RapiEntityController` normalizes JSON fields after reads and enforces member-scoped update/delete checks on operational entities. For members, editable ownership can come from `createdBy`, `reporterMemberId`, `coordinatorMemberId`, `updatedBy`, `uploadedBy`, or `taggedMemberIds`.

## SQL Migration

Import:

```sql
api-server/sql/2026_05_12_entity_form_alignment.sql
```

It safely adds missing columns:

- `activity_logs.referenceId`
- `victims.groupedIdentifier`
- `victims.createdBy`
- `needs.createdBy`
- `shelters.closedAt`
- `shelters.taggedMemberIds`
- `evacuation_points.taggedMemberIds`

## Dashboard vs Management

Use Dashboard for live map monitoring, fast incident reports, photo uploads, and operational updates near the map.

Use Operations Overview and management pages for decision support, server-side filtered tables, complete edits, deletes, and drill-down review. Incident-related data stays grouped under the Incident form/detail instead of standalone management pages.
