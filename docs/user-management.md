# User Management Integration Notes

This page documents the RAPI user-management setup for future agents and developers.

For the reusable pattern used by incident, log, shelter, evacuation point, and operations pages, also see `docs/entity-management.md`.

## Frontend

- Main UI: `components/user-management.tsx`.
- Reusable list state: `hooks/use-list-query.ts`.
- User API service: `api/UserApi.ts`.
- Shared list contracts and request helpers: `api/BaseApi.ts`.
- Member panel adapter: `api/MemberPanelApi.ts`.

Use `useListQuery()` for entity pages that need server-side pagination. It owns:

- `page`
- `limit` with options `10`, `50`, and `"all"`
- `search`
- `meta.total`
- `meta.totalPages`
- reset-to-page-1 behavior when search or limit changes

Example:

```ts
const listQuery = useListQuery({ initialLimit: 10, sortBy: "id", sortWith: "DESC" })
const result = await service.list({
  ...listQuery.queryParams,
  filters: { status: "active" },
})
listQuery.setMeta(result.meta)
```

The same list contract is also used by custom marker pages. `components/custom-marker-management.tsx` owns `useListQuery()` for marker instances, calls `customMarkerService.list(listQuery.queryParams)`, and passes the resulting rows/meta into `components/custom-markers-list.tsx`. Keep new entity lists on this same pattern: the parent owns server requests and reusable query state; the list component renders search, `10`/`50`/`All`, pagination, loading, empty, and error states from props.

`components/user-management.tsx` lists users with `getUserService().listUsers(...)`. This calls the Next BFF route `/api/bff/Users`, which forwards to `api-server/Users-Api` and enriches rows with member information from `panel.rapi/members` when `memberId` exists.

Create and update are intentionally separate from member data:

- Create user: `getUserService().createUser(...)` -> `api-server/Users-CRUD`
- Update user: `getUserService().update(id, payload)` -> `api-server/Users-CRUD`
- Only `users` fields are sent: `email`, `password`, `role`, `name`, `avatar`, `display_label`, `memberId`, `isActive`
- Member-specific fields such as callsign, KTA, phone, radio, and address are not sent to the user endpoint.

The searchable member select uses `searchPanelMembers(query)` from `api/MemberPanelApi.ts`. It calls `/api/bff/Members?q=...&limit=10`, which adapts `panel.rapi/members` into predictable member objects and then maps them into:

```ts
type MemberOption = {
  id: string
  label: string
  name?: string
  code?: string
  phone?: string
  raw?: unknown
}
```

The selected member option stores only `option.id` in `user.memberId`.

The "Update Data Anggota" link is not a user update action. It opens the external panel in a new tab:

```ts
getMemberPanelUrl(memberId) // defaults to http://localhost/2026/panel.rapi/Member?q={memberId}
```

Configure the external panel URL with `NEXT_PUBLIC_PANEL_RAPI_URL` when the default local URL is not correct.

## Backend

Base controller: `api-server/app/Controller.php`.

`IndexApi()` now supports server-side list metadata for all entity APIs that use the base controller:

- `page`
- `limit`
- `limit=all`
- `q`
- `SortBy`
- `SortWith`
- allowed filters declared by each controller, such as `role` or `isActive` on users

Response shape stays compatible with the existing app envelope:

```json
{
  "status": true,
  "data": {
    "fields": [],
    "data": [],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10,
      "offset": 0,
      "allLimitedTo": null
    },
    "filter": [],
    "primary": "id",
    "request": {},
    "tambahan": {}
  }
}
```

`limit=all` is capped at 5000 rows for safety and returns `meta.allLimitedTo: 5000`.

User endpoints:

- List: `Users-Api`
- Create/update/delete: `Users-CRUD`
- Controller: `api-server/app/Controller/UsersController.php`
- Model: `api-server/app/Model/User.php`

The base model method `countByStatement()` in `api-server/app/Model/ModelNew.php` is used by `IndexApi()` to calculate `meta.total`.

## Member Panel

The external member routes are defined in `d:/Laragon/www/2026/panel.rapi/Link.php`.

Relevant routes:

- Member page: `Member`
- Member JSON search/bulk API: `members`

The RAPI Next BFF route `app/api/bff/[entity]/route.ts` connects to `panel.rapi/members` for member search and enrichment only. Frontend code should prefer the BFF (`/api/bff/Members`) instead of calling the panel domain directly for JSON data, because the BFF normalizes output and forwards auth headers.

Member create/update/delete is intentionally disabled from the RAPI BFF. Member-specific data must be changed from the external panel opened by `getMemberPanelUrl(memberId)`. RAPI only stores the relation value in `users.memberId`.
