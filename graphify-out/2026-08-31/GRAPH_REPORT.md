# Graph Report - front-end  (2026-08-31)

## Corpus Check
- 161 files · ~110,515 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1552 nodes · 3839 edges · 128 communities (68 shown, 60 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4e52f26e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- CustomMarker
- entity-management-page.tsx
- incident-detail-view.tsx
- entities.ts
- sidebar.tsx
- disaster-map.tsx
- hooks/use-toast.ts
- utils.ts
- cn
- devDependencies
- incident-report-form-mutations.ts
- AuthSession
- Member
- route.ts
- dashboard/page.tsx
- react
- compilerOptions
- Incident
- BaseApi.ts
- ApiRepository
- EvacuationPoint
- incident-detail.tsx
- menubar.tsx
- dropdown-menu.tsx
- context-menu.tsx
- PhotoApi.ts
- NeedService
- useAuth
- navbar.tsx
- asString
- IncidentReportExportApi.ts
- components.json
- EntityFactory.ts
- carousel.tsx
- UserApi.ts
- drawer.tsx
- incident-report.tsx
- statusBadge
- form.tsx
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- Shelter
- dependencies
- navigation-menu.tsx
- Need
- resizable.tsx
- popover.tsx
- LogApi.ts
- dashboard-page-shell.tsx
- auth-guard.tsx
- hover-card.tsx
- autoprefixer
- empty.tsx
- Konfigurasi Authentication Aktual
- getAuthService
- default-session-indicator.tsx
- Entity Form Alignment
- toggle-group.tsx
- proxy.ts
- form-fields.tsx
- CustomMarkerTypeApi.ts
- incident-contract.test.mjs
- User Management Integration Notes
- lucide-react
- date-fns
- embla-carousel-react
- eslint.config.mjs
- @hookform/resolvers
- input-otp
- BaseService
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
- leaflet
- sidebar-panel.tsx
- BaseRepository
- commaText
- cmdk
- accordion.tsx
- .createEvacuationPoint
- .createShelter
- class-variance-authority

## God Nodes (most connected - your core abstractions)
1. `cn()` - 321 edges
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
- `IncidentReportResponseData` --references--> `Incident`  [EXTRACTED]
  api/IncidentReportApi.ts → types/entities.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts
- `AccordionItem()` --calls--> `cn()`  [EXTRACTED]
  components/ui/accordion.tsx → lib/utils.ts
- `AccordionTrigger()` --calls--> `cn()`  [EXTRACTED]
  components/ui/accordion.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (128 total, 60 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.06
Nodes (30): getLogService(), activityLogFilters, activityLogFormFields, ActivityLogsManagement(), DUMAI_DISTRICTS, evacuationFilters, evacuationFormFields, formatDateTime() (+22 more)

### Community 1 - "CustomMarker"
Cohesion: 0.18
Nodes (7): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), DisasterMapProps, CustomMarker, CustomMarkerStatus

### Community 2 - "entity-management-page.tsx"
Cohesion: 0.06
Nodes (57): ListLimit, ListResponseMeta, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text() (+49 more)

### Community 3 - "incident-detail-view.tsx"
Cohesion: 0.09
Nodes (31): getEvacuationPointService(), getNeedDistributionHistoryService(), getShelterService(), SafeIncidentImage(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab (+23 more)

### Community 4 - "entities.ts"
Cohesion: 0.04
Nodes (74): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), IncidentFormRelatedIds, NeedDraft, PhotoInput, REPORT_SECTIONS (+66 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.16
Nodes (29): applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup(), buildShelterPopup(), createCustomMarkerIcon(), createEvacuationMarkerIcon() (+21 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "utils.ts"
Cohesion: 0.05
Nodes (84): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm(), CustomMarkerFormProps, CustomMarkerPreview(), CustomMarkerPreviewProps, formatAttributeValue() (+76 more)

### Community 9 - "cn"
Cohesion: 0.06
Nodes (47): StatTile(), KpiCard(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink() (+39 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.17
Nodes (24): EntityFactory, getIncidentService(), createSubmissionId(), submitIncidentReport(), getNeedService(), getPhotoService(), getVictimService(), HomePage() (+16 more)

### Community 12 - "AuthSession"
Cohesion: 0.13
Nodes (13): DashboardLayout(), DashboardLayoutProps, DashboardView, DashboardOverview(), DashboardOverviewProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps (+5 more)

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "dashboard/page.tsx"
Cohesion: 0.13
Nodes (21): detailStatusClass(), DisasterMap, EntityDetailPanel(), MapControlMethods, EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon() (+13 more)

### Community 16 - "react"
Cohesion: 0.10
Nodes (21): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+13 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "Incident"
Cohesion: 0.22
Nodes (5): IncidentRepository, IncidentService, IncidentDetailViewProps, normalizeIncident(), Incident

### Community 19 - "BaseApi.ts"
Cohesion: 0.10
Nodes (19): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), apiFetch(), ApiRequestError, appendFormValue(), bffFetch() (+11 more)

### Community 21 - "EvacuationPoint"
Cohesion: 0.26
Nodes (4): EvacuationPointRepository, EvacuationPointService, EvacuationPointFormProps, EvacuationPoint

### Community 22 - "incident-detail.tsx"
Cohesion: 0.16
Nodes (20): getActivityLogService(), activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle() (+12 more)

### Community 23 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 25 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.20
Nodes (9): getApiBaseUrl(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps, VideoState (+1 more)

### Community 27 - "NeedService"
Cohesion: 0.17
Nodes (3): NeedHistoryRepository, NeedRepository, NeedService

### Community 28 - "useAuth"
Cohesion: 0.20
Nodes (12): CustomMarkerPage(), AnggotaPage(), KejadianPage(), DashboardLayout(), KejadianPublicPage(), RootPage(), ProfilPage(), docs (+4 more)

### Community 29 - "navbar.tsx"
Cohesion: 0.13
Nodes (17): aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem, markersItem (+9 more)

### Community 30 - "asString"
Cohesion: 0.27
Nodes (17): activityLogPartial(), asNumber(), asString(), createActivityLog(), createHistory(), createIncident(), createPhoto(), evacuationPartial() (+9 more)

### Community 31 - "IncidentReportExportApi.ts"
Cohesion: 0.42
Nodes (7): getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.14
Nodes (21): DashboardPageShellProps, Filters, Filters, ReportFormData, IncidentImpactData, BloodType, ConditionStatus, ConditionUpdate (+13 more)

### Community 34 - "carousel.tsx"
Cohesion: 0.20
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.19
Nodes (8): LegacyLoginPayload, CrudPayload, normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput, User

### Community 36 - "drawer.tsx"
Cohesion: 0.18
Nodes (6): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle()

### Community 37 - "incident-report.tsx"
Cohesion: 0.25
Nodes (12): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+4 more)

### Community 38 - "statusBadge"
Cohesion: 0.27
Nodes (11): capacityBar(), EvacuationDetail(), EvacuationMobileRow(), EvacuationPointsManagement(), IncidentRelatedKey, NeedsManagement(), ShelterDetail(), ShelterMobileRow() (+3 more)

### Community 39 - "form.tsx"
Cohesion: 0.23
Nodes (10): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext, FormItemContextValue, FormLabel() (+2 more)

### Community 40 - "item.tsx"
Cohesion: 0.13
Nodes (17): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Item(), ItemActions(), ItemContent(), ItemDescription() (+9 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.38
Nodes (9): defaultFilters(), DUMAI_DISTRICTS, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass(), StoredFilters (+1 more)

### Community 43 - "Shelter"
Cohesion: 0.24
Nodes (5): ShelterRepository, ShelterService, MapEntitiesPanelProps, ShelterFormProps, Shelter

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): clsx, next, dependencies, clsx, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 46 - "Need"
Cohesion: 0.11
Nodes (15): ActivityLogRepository, ActivityLogService, IncidentReportPhotoInput, IncidentReportResponse, IncidentReportResponseData, IncidentReportSubmission, VictimRepository, VictimService (+7 more)

### Community 49 - "LogApi.ts"
Cohesion: 0.20
Nodes (7): ApiEnvelope, IndexApiPayload, ListQueryParams, ListResult, LogRepository, LogService, SystemLog

### Community 51 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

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

### Community 66 - "incident-contract.test.mjs"
Cohesion: 0.13
Nodes (18): buildListRequestParams(), normalizeListMeta(), formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, DEFAULT_INCIDENT_LOCATION, DEFAULT_INCIDENT_VICTIMS_SUMMARY, incidentCountFromInput() (+10 more)

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 125 - "sidebar-panel.tsx"
Cohesion: 0.46
Nodes (7): formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon(), SidebarPanel()

### Community 128 - "commaText"
Cohesion: 0.28
Nodes (9): asBoolean(), commaText(), evacuationToForm(), historyToForm(), incidentToForm(), photoToForm(), shelterToForm(), toLocalDateTime() (+1 more)

### Community 131 - "accordion.tsx"
Cohesion: 0.40
Nodes (3): AccordionContent(), AccordionItem(), AccordionTrigger()

## Knowledge Gaps
- **281 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+276 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **60 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `entity-management-page.tsx`, `incident-detail-view.tsx`, `entities.ts`, `accordion.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `utils.ts`, `incident-report-form-mutations.ts`, `dashboard/page.tsx`, `react`, `incident-detail.tsx`, `menubar.tsx`, `dropdown-menu.tsx`, `context-menu.tsx`, `useAuth`, `navbar.tsx`, `carousel.tsx`, `drawer.tsx`, `incident-report.tsx`, `statusBadge`, `form.tsx`, `item.tsx`, `incident-list-page.tsx`, `navigation-menu.tsx`, `resizable.tsx`, `popover.tsx`, `hover-card.tsx`, `empty.tsx`, `default-session-indicator.tsx`, `toggle-group.tsx`, `form-fields.tsx`, `incident-contract.test.mjs`, `sidebar-panel.tsx`?**
  _High betweenness centrality (0.357) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `cmdk`, `class-variance-authority`, `devDependencies`, `react`, `autoprefixer`, `lucide-react`, `date-fns`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `form.tsx`, `utils.ts`, `hooks/use-toast.ts`, `dependencies`, `toggle-group.tsx`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _281 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06349206349206349 - nodes in this community are weakly interconnected._
- **Should `entity-management-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05794556628621598 - nodes in this community are weakly interconnected._
- **Should `incident-detail-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0931174089068826 - nodes in this community are weakly interconnected._