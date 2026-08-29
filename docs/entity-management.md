# Entity Management Standard

This document extends the user-management standard for the incident operations entities.

## Reused Pattern

- List state: `hooks/use-list-query.ts`.
- Shared request/response contracts: `api/BaseApi.ts`.
- Reusable management UI: `components/entity-management-page.tsx`.
- Entity-specific configuration: `components/entity-management-configs.tsx`.
- Decision support dashboard: `components/operations-overview.tsx`.
- Incident drill-down: `components/incident-detail-view.tsx`.

Entity pages should use `EntityManagementPage` instead of creating one-off pagination logic. The component owns:

- server-side `page`
- `limit` with `10`, `50`, and `"all"`
- debounced `search`
- entity filters
- metadata from the API response
- loading, empty, and error states
- create/update form dialogs when enabled
- add/edit/delete action buttons for mutable management entities
- optional detail drawer
- deep links with `?detail=<id>` and `?edit=<id>` for management pages
- page reset when filters/search/limit change
- optional localStorage persistence through `storageKey`

## Current Pages

- `/dashboard/incidents`
- `/dashboard/incidents/[id]`
- `/dashboard/operations`
- `/dashboard/logs`
- `/dashboard/shelters`
- `/dashboard/evacuation-points`

The public map at `/dashboard` stays focused on individual incident monitoring. The operations overview is separate and aggregates operational load for decision-making.

## Member Relation Fields

Reporter/coordinator relation fields are kept separate from manual contact fields:

- incidents: `reporterMemberId`, `reporterManualName`, `reporterManualCallsign`, `reporterManualPhone`
- shelters: `coordinatorMemberId` plus manual contact JSON under `contact`
- evacuation points: `coordinatorMemberId`, `contactPerson`, `contactCallsign`, `contactPhone`

The frontend uses `components/searchable-member-select.tsx`, which searches the panel.rapi member API through the BFF. The BFF enriches relation IDs into display helper fields such as `reporterMemberDisplayLabel` and `coordinatorMemberDisplayLabel`; forms still submit the raw relation ID and the manual values separately.

Run `api-server/sql/2026_05_11_entity_relation_fields.sql` on existing databases before relying on these fields. Fresh seed data should be followed by the same script if the seed schema has not yet been regenerated.

## Action Permissions

Management pages for mutable entities must expose:

- `Tambah` / create for every authenticated role.
- `Edit` for admins on every row.
- `Hapus` for admins on every row.
- `Edit` and `Hapus` for member users only when the row was created by that user or tagged to that member.

The shared `EntityManagementPage` enforces the button visibility using the active auth session:

- owner check: row `createdBy` matches `session.user.id`
- member relation check: row `memberId`, `reporterMemberId`, `coordinatorMemberId`, or `updatedBy` matches the active member id
- tag check: row `taggedMemberIds` contains the active member id

Member id checks normalize both numeric panel IDs and legacy `MBR-001` style IDs. For example, member `3` also matches `MBR-003`.

Current mutable management pages with add/edit/delete actions:

- `/dashboard/incidents`
- `/dashboard/shelters`
- `/dashboard/evacuation-points`

`/dashboard/logs` remains read-only because audit logs are not editable data. It keeps detail actions only.

Use `api-server/sql/2026_05_12_management_permissions.sql` to add `taggedMemberIds` to shelters and evacuation points on existing databases. Incidents already have `taggedMemberIds` in `2026_05_11_rapi_mock_data.sql`.

## API Endpoints

All endpoints use the existing API server envelope documented in `docs/user-management.md`.

- `Incidents-Api` / `Incidents-CRUD`
- `Logs-Api` / `Logs-CRUD` (`CRUD` is read-only and returns 403)
- `Shelters-Api` / `Shelters-CRUD`
- `EvacuationPoints-Api` / `EvacuationPoints-CRUD`
- `ActivityLogs-Api` / `ActivityLogs-CRUD`
- `Needs-Api` / `Needs-CRUD`
- `NeedDistributionHistory-Api` / `NeedDistributionHistory-CRUD`
- `Victims-Api` / `Victims-CRUD`
- `Photos-Api` / `Photos-CRUD`

List requests should go through the BFF:

```ts
service.list({
  page: 1,
  limit: 10,
  search: "banjir",
  sortBy: "createdAt",
  sortWith: "DESC",
  filters: { status: "on_progress" },
})
```

`api/BaseApi.ts` converts this into API server query params:

- `page`
- `limit`
- `q`
- `SortBy`
- `SortWith`
- controller-specific filters

`limit=all` is still capped by the API server for safety.

Incident location filters support `province`, `city`, `district`, plus legacy CSV filters such as `districts`, `statuses`, `categories`, and `severities`.

## Adding a New Entity Page

1. Create or confirm the API server model/controller route.
2. Create a frontend API service that extends `ApiRepository`/`BaseService`.
3. Add TypeScript types to `types/entities.ts`.
4. Add a config component in `components/entity-management-configs.tsx`:
   - columns
   - filters
   - form fields
   - `toFormValues`
   - `fromFormValues`
   - `createEntity`
5. Add a route under `app/dashboard/.../page.tsx` unless the entity is an incident sub-entity.
6. Add the route to `components/navbar.tsx`.
7. Update this doc with the endpoint and behavior notes.

## Incident Sub-Entities

Incident-related data is stored separately:

- `activity_logs` belongs to an `incidentId`.
- `needs` belongs to an `incidentId`.
- `need_distribution_history` belongs to a `needId`.
- `victims` belongs to an `incidentId`.
- `photos` belongs to an `incidentId`.

The map detail panel continues to monitor one incident at a time. The full incident detail page at `/dashboard/incidents/[id]` combines the incident, activity, needs, distribution history, victims, photos, related shelters, and related evacuation points.

Do not create standalone management pages for incident sub-entities. Activity logs, needs, victims, photos, and distribution history are edited from the Incident create/update/detail workflow so responders see the incident context while changing related data.

## Decision Overview

`components/operations-overview.tsx` aggregates all incident operations data for decisions:

- incidents needing immediate attention
- incidents without recent activity logs
- unmet and critical needs
- victims requiring follow-up
- distribution activity and requested-vs-distributed gaps
- shelters near or over capacity
- evacuation points near overload
- operational load by area

Cards and rows in the overview include drill-down links. Incidents link to `/dashboard/incidents/[id]`, sub-entities link to the relevant incident detail tab (`?tab=needs`, `?tab=victims`, `?tab=distribution`, or `?tab=activity`), and shelters/evacuation points link to their management drawers through `?detail=<id>` or edit forms through `?edit=<id>`.

This follows common emergency-management dashboard practice: keep the map as the common operating picture for field monitoring, then use a separate analytical view for priorities, gaps, capacity, and follow-up queues.

## Upload CORS

`api-server/.env` uses `CORS_ALLOWED_ORIGINS` as a comma-separated whitelist, for example:

```env
CORS_ALLOWED_ORIGINS='http://localhost:3000,http://127.0.0.1:3000'
```

`api-server/index.php` reads this list, mirrors only approved origins, sends credential-safe CORS headers, and handles `OPTIONS` preflight with `204`. Static files under `api-server/upload` can bypass the PHP front controller, so `api-server/upload/.htaccess` also applies the localhost upload headers when Apache `mod_headers` is enabled. Keep CORS headers out of the root `api-server/.htaccess`; otherwise PHP API routes can receive duplicate `Access-Control-Allow-Origin` values.

Reference concepts used when structuring this view:

- DHS/FEMA Common Operating Picture guidance: continuously updated incident information for situational awareness and decision support.
- FEMA ICS guidance: Essential Elements of Information should support planning, progress tracking, and decisions.
- OCHA humanitarian dashboard and response monitoring guidance: concise visual summaries of key figures, priority needs, response progress, and gaps.
