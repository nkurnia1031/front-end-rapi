# Graph Report - front-end  (2026-08-29)

## Corpus Check
- 157 files · ~107,338 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1527 nodes · 3751 edges · 123 communities (68 shown, 55 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25051c26`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- cn
- user-management.tsx
- operations-overview.tsx
- entities.ts
- sidebar.tsx
- CustomMarker
- hooks/use-toast.ts
- utils.ts
- incident-detail-view.tsx
- devDependencies
- incident-report-form-mutations.ts
- report-form.tsx
- Member
- route.ts
- dashboard/page.tsx
- react
- compilerOptions
- custom-markers-list.tsx
- entity-management-page.tsx
- Incident
- context-menu.tsx
- incident-detail.tsx
- incident-impact-summary.tsx
- dropdown-menu.tsx
- statusBadge
- PhotoApi.ts
- Need
- useAuth
- navbar.tsx
- drawer.tsx
- BaseApi.ts
- components.json
- Shelter
- menubar.tsx
- UserApi.ts
- sidebar-panel.tsx
- incident-report.tsx
- carousel.tsx
- BaseService
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- form.tsx
- dependencies
- EvacuationPoint
- Victim
- ActivityLog
- IncidentReportExportApi.ts
- LogRepository
- dashboard-page-shell.tsx
- auth-guard.tsx
- breadcrumb.tsx
- navigation-menu.tsx
- pagination.tsx
- ApiRepository
- Konfigurasi Authentication Aktual
- getAuthService
- BaseRepository
- default-session-indicator.tsx
- Entity Form Alignment
- toggle-group.tsx
- proxy.ts
- form-fields.tsx
- popover.tsx
- hover-card.tsx
- User Management Integration Notes
- lucide-react
- class-variance-authority
- clsx
- cmdk
- date-fns
- embla-carousel-react
- eslint.config.mjs
- @hookform/resolvers
- input-otp
- leaflet
- @radix-ui/react-avatar
- next.config.mjs
- next-env.d.ts
- next-themes
- @radix-ui/react-accordion
- @radix-ui/react-alert-dialog
- @radix-ui/react-aspect-ratio
- @radix-ui/react-checkbox
- @radix-ui/react-collapsible
- @radix-ui/react-context-menu
- @radix-ui/react-dialog
- @radix-ui/react-dropdown-menu
- @radix-ui/react-hover-card
- @radix-ui/react-menubar
- @radix-ui/react-navigation-menu
- @radix-ui/react-tabs
- @radix-ui/react-progress
- @radix-ui/react-radio-group
- @radix-ui/react-scroll-area
- @radix-ui/react-select
- @radix-ui/react-separator
- @radix-ui/react-slider
- @radix-ui/react-slot
- @radix-ui/react-switch
- @radix-ui/react-toggle
- @radix-ui/react-toggle-group
- react-day-picker
- react-dom
- react-hook-form
- react-leaflet
- @radix-ui/react-toast
- recharts
- sonner
- tailwind-merge
- @types/leaflet
- vaul
- @vercel/analytics
- zod
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `cn()` - 320 edges
2. `Incident` - 46 edges
3. `ApiRepository` - 33 edges
4. `Member` - 33 edges
5. `useAuth()` - 32 edges
6. `BaseService` - 31 edges
7. `CustomMarker` - 31 edges
8. `AuthSession` - 30 edges
9. `CustomMarkerType` - 25 edges
10. `Shelter` - 23 edges

## Surprising Connections (you probably didn't know these)
- `KejadianPublicPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/kejadian/page.tsx → hooks/use-auth.ts
- `DashboardOverviewProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-overview.tsx → types/entities.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `IncidentDetailViewProps` --references--> `Incident`  [EXTRACTED]
  components/incident-detail-view.tsx → types/entities.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (123 total, 55 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.07
Nodes (51): activityLogFilters, activityLogFormFields, activityLogPartial(), asBoolean(), asNumber(), asString(), commaText(), createActivityLog() (+43 more)

### Community 1 - "cn"
Cohesion: 0.06
Nodes (44): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), Command(), CommandDialog() (+36 more)

### Community 2 - "user-management.tsx"
Cohesion: 0.16
Nodes (21): getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text(), getUserService(), CustomMarkerManagement() (+13 more)

### Community 3 - "operations-overview.tsx"
Cohesion: 0.11
Nodes (19): getEvacuationPointService(), getShelterService(), HomePage(), createEvacuationPoint(), createShelter(), ageHours(), Badge(), CapacityBar() (+11 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (50): BLOOD_TYPE_LABELS, BLOOD_TYPES, BloodType, ConditionStatus, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPE_LABELS, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPE_LABELS (+42 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "CustomMarker"
Cohesion: 0.18
Nodes (6): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), CustomMarker, CustomMarkerStatus

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "utils.ts"
Cohesion: 0.05
Nodes (74): CustomMarkerTypeRepository, CustomMarkerTypeService, CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, CustomMarkerFormProps, CustomMarkerPreview(), CustomMarkerPreviewProps, formatCoordinate() (+66 more)

### Community 9 - "incident-detail-view.tsx"
Cohesion: 0.13
Nodes (20): getActivityLogService(), getNeedDistributionHistoryService(), ActivityLogsManagement(), formatDateTime(), NeedDistributionHistoryManagement(), PhotosManagement(), distanceKm(), formatDateTime() (+12 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.22
Nodes (20): EntityFactory, getIncidentService(), createSubmissionId(), submitIncidentReport(), getNeedService(), getPhotoService(), getVictimService(), IncidentRelatedFormSections() (+12 more)

### Community 12 - "report-form.tsx"
Cohesion: 0.06
Nodes (38): DashboardPageShellProps, AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds (+30 more)

### Community 13 - "Member"
Cohesion: 0.06
Nodes (24): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), MemberRepository (+16 more)

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "dashboard/page.tsx"
Cohesion: 0.08
Nodes (49): detailStatusClass(), DisasterMap, EntityDetailPanel(), CustomMarkerForm(), applyMarkerAccessibility(), buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup() (+41 more)

### Community 16 - "react"
Cohesion: 0.10
Nodes (21): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+13 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "custom-markers-list.tsx"
Cohesion: 0.17
Nodes (17): ListLimit, ListResponseMeta, CustomMarkersList(), CustomMarkersListProps, formatCoordinate(), PersistedEntityListState, Table(), TableBody() (+9 more)

### Community 19 - "entity-management-page.tsx"
Cohesion: 0.18
Nodes (13): defaultFormState(), EntityColumn, EntityFilterConfig, EntityFormValue, EntityManagementPage(), EntityMobileRowActions, EntityOption, formatMeta() (+5 more)

### Community 20 - "Incident"
Cohesion: 0.22
Nodes (5): IncidentRepository, IncidentService, IncidentReportResponseData, normalizeIncident(), Incident

### Community 21 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 22 - "incident-detail.tsx"
Cohesion: 0.14
Nodes (22): activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle(), getStatusStyle() (+14 more)

### Community 23 - "incident-impact-summary.tsx"
Cohesion: 0.20
Nodes (11): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), IncidentImpactData, records(), ConditionUpdate (+3 more)

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 25 - "statusBadge"
Cohesion: 0.22
Nodes (13): getLogService(), capacityBar(), EvacuationDetail(), EvacuationMobileRow(), EvacuationPointsManagement(), IncidentRelatedKey, LogsManagement(), NeedsManagement() (+5 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.22
Nodes (8): getApiBaseUrl(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps, IncidentPhoto

### Community 27 - "Need"
Cohesion: 0.18
Nodes (7): NeedHistoryRepository, NeedRepository, NeedService, OperationsData, BaseEntity, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.19
Nodes (12): CustomMarkerPage(), AnggotaPage(), KejadianPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides (+4 more)

### Community 29 - "navbar.tsx"
Cohesion: 0.12
Nodes (19): DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem (+11 more)

### Community 30 - "drawer.tsx"
Cohesion: 0.18
Nodes (6): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle()

### Community 31 - "BaseApi.ts"
Cohesion: 0.17
Nodes (14): ApiEnvelope, apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), IndexApiPayload (+6 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "Shelter"
Cohesion: 0.24
Nodes (5): ShelterRepository, ShelterService, MapEntitiesPanelProps, ShelterFormProps, Shelter

### Community 34 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.19
Nodes (8): LegacyLoginPayload, CrudPayload, normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput, User

### Community 36 - "sidebar-panel.tsx"
Cohesion: 0.21
Nodes (10): DashboardOverview(), DashboardOverviewProps, formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon() (+2 more)

### Community 37 - "incident-report.tsx"
Cohesion: 0.15
Nodes (20): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+12 more)

### Community 38 - "carousel.tsx"
Cohesion: 0.20
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 39 - "BaseService"
Cohesion: 0.15
Nodes (4): BaseService, buildListRequestParams(), deepMerge(), normalizeListMeta()

### Community 40 - "item.tsx"
Cohesion: 0.13
Nodes (17): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Item(), ItemActions(), ItemContent(), ItemDescription() (+9 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.22
Nodes (15): KejadianPublicPage(), defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass() (+7 more)

### Community 43 - "form.tsx"
Cohesion: 0.23
Nodes (10): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext, FormItemContextValue, FormLabel() (+2 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): autoprefixer, next, dependencies, autoprefixer, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "EvacuationPoint"
Cohesion: 0.24
Nodes (5): EvacuationPointRepository, EvacuationPointService, DisasterMapProps, EvacuationPointFormProps, EvacuationPoint

### Community 46 - "Victim"
Cohesion: 0.21
Nodes (6): IncidentReportPhotoInput, IncidentReportResponse, IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 47 - "ActivityLog"
Cohesion: 0.30
Nodes (4): ActivityLogRepository, ActivityLogService, ActivityLog, ActivityLogType

### Community 48 - "IncidentReportExportApi.ts"
Cohesion: 0.38
Nodes (8): getAuthToken(), getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 49 - "LogRepository"
Cohesion: 0.36
Nodes (3): LogRepository, LogService, SystemLog

### Community 51 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 52 - "breadcrumb.tsx"
Cohesion: 0.25
Nodes (6): BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink(), BreadcrumbList(), BreadcrumbPage(), BreadcrumbSeparator()

### Community 53 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 54 - "pagination.tsx"
Cohesion: 0.25
Nodes (6): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 57 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 59 - "default-session-indicator.tsx"
Cohesion: 0.43
Nodes (5): DefaultSessionIndicator(), Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 60 - "Entity Form Alignment"
Cohesion: 0.29
Nodes (6): API Notes, Cross-Check Summary, Dashboard vs Management, Entity Form Alignment, Shared Rules, SQL Migration

### Community 61 - "toggle-group.tsx"
Cohesion: 0.43
Nodes (5): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

## Knowledge Gaps
- **277 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+272 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **55 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `user-management.tsx`, `operations-overview.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `utils.ts`, `incident-detail-view.tsx`, `report-form.tsx`, `dashboard/page.tsx`, `react`, `custom-markers-list.tsx`, `entity-management-page.tsx`, `context-menu.tsx`, `incident-detail.tsx`, `incident-impact-summary.tsx`, `dropdown-menu.tsx`, `statusBadge`, `useAuth`, `navbar.tsx`, `drawer.tsx`, `menubar.tsx`, `sidebar-panel.tsx`, `incident-report.tsx`, `carousel.tsx`, `item.tsx`, `incident-list-page.tsx`, `form.tsx`, `breadcrumb.tsx`, `navigation-menu.tsx`, `pagination.tsx`, `default-session-indicator.tsx`, `toggle-group.tsx`, `form-fields.tsx`, `popover.tsx`, `hover-card.tsx`?**
  _High betweenness centrality (0.360) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`, `react`, `lucide-react`, `class-variance-authority`, `clsx`, `cmdk`, `date-fns`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `leaflet`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `sidebar.tsx`, `carousel.tsx`, `hooks/use-toast.ts`, `utils.ts`, `form.tsx`, `dependencies`, `toggle-group.tsx`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _277 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06704260651629072 - nodes in this community are weakly interconnected._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.05902980713033314 - nodes in this community are weakly interconnected._
- **Should `operations-overview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1076923076923077 - nodes in this community are weakly interconnected._