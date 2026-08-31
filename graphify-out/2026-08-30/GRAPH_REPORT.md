# Graph Report - front-end  (2026-08-30)

## Corpus Check
- 161 files · ~110,050 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1550 nodes · 3837 edges · 131 communities (75 shown, 56 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25051c26`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- incident-detail-view.tsx
- entity-management-page.tsx
- operations-overview.tsx
- entities.ts
- sidebar.tsx
- CustomMarker
- hooks/use-toast.ts
- custom-marker-preview.tsx
- cn
- devDependencies
- incident-report-form-mutations.ts
- report-form.tsx
- Member
- route.ts
- dashboard/page.tsx
- react
- compilerOptions
- Incident
- AuthService.ts
- ApiRepository
- EvacuationPoint
- incident-detail.tsx
- utils.ts
- dropdown-menu.tsx
- custom-marker-validation.ts
- PhotoApi.ts
- Need
- useAuth
- navbar.tsx
- menubar.tsx
- IncidentReportExportApi.ts
- components.json
- context-menu.tsx
- carousel.tsx
- UserApi.ts
- drawer.tsx
- incident-report.tsx
- AuthSession
- command.tsx
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- Shelter
- dependencies
- custom-markers-list.tsx
- Victim
- ActivityLog
- popover.tsx
- LogApi.ts
- dashboard-page-shell.tsx
- auth-guard.tsx
- hover-card.tsx
- breadcrumb.tsx
- custom-marker-management.tsx
- empty.tsx
- Konfigurasi Authentication Aktual
- getAuthService
- clsx
- default-session-indicator.tsx
- Entity Form Alignment
- toggle-group.tsx
- proxy.ts
- form-fields.tsx
- CustomMarkerTypeApi.ts
- incident-impact-summary.tsx
- User Management Integration Notes
- lucide-react
- input-group.tsx
- BaseApi.ts
- chart.tsx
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
- class-variance-authority
- getNeedService
- sidebar-panel.tsx
- BaseRepository
- button-group.tsx
- cmdk
- autoprefixer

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
- `AnggotaPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/dashboard/anggota/page.tsx → hooks/use-auth.ts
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

## Communities (131 total, 56 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.05
Nodes (70): getLogService(), activityLogFilters, activityLogFormFields, activityLogPartial(), ActivityLogsManagement(), asBoolean(), asNumber(), asString() (+62 more)

### Community 1 - "incident-detail-view.tsx"
Cohesion: 0.16
Nodes (14): SafeIncidentImage(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView(), IncidentDetailViewProps, isIncidentDetailTab() (+6 more)

### Community 2 - "entity-management-page.tsx"
Cohesion: 0.07
Nodes (48): ListLimit, ListResponseMeta, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text() (+40 more)

### Community 3 - "operations-overview.tsx"
Cohesion: 0.13
Nodes (16): getShelterService(), ageHours(), Badge(), CapacityBar(), capacityPct(), emptyData, formatDateTime(), groupCount() (+8 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (49): BLOOD_TYPE_LABELS, BLOOD_TYPES, BloodType, ConditionStatus, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPE_LABELS, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES (+41 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "CustomMarker"
Cohesion: 0.15
Nodes (8): ListQueryParams, ListResult, CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), CustomMarker, CustomMarkerStatus

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "custom-marker-preview.tsx"
Cohesion: 0.17
Nodes (21): CustomMarkerFormProps, CustomMarkerPreview(), CustomMarkerPreviewProps, formatAttributeValue(), formatCoordinate(), CustomMarkerTypeFormProps, CustomMarkerTypeListProps, CustomMarkerTypePreviewProps (+13 more)

### Community 9 - "cn"
Cohesion: 0.06
Nodes (44): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), Field(), FieldContent() (+36 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.25
Nodes (14): EntityFactory, getIncidentService(), createSubmissionId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), IncidentsManagement(), actorLabel() (+6 more)

### Community 12 - "report-form.tsx"
Cohesion: 0.06
Nodes (38): DashboardPageShellProps, AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds (+30 more)

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "dashboard/page.tsx"
Cohesion: 0.07
Nodes (55): getEvacuationPointService(), detailStatusClass(), DisasterMap, EntityDetailPanel(), HomePage(), applyMarkerAccessibility(), buildCustomMarkerPopup(), buildEvacuationPopup() (+47 more)

### Community 16 - "react"
Cohesion: 0.09
Nodes (24): Calendar(), CalendarDayButton(), FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext (+16 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "Incident"
Cohesion: 0.22
Nodes (5): IncidentRepository, IncidentService, IncidentReportResponseData, normalizeIncident(), Incident

### Community 19 - "AuthService.ts"
Cohesion: 0.15
Nodes (8): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), normalizeUserRole()

### Community 21 - "EvacuationPoint"
Cohesion: 0.24
Nodes (5): EvacuationPointRepository, EvacuationPointService, EvacuationPointFormProps, MapEntitiesPanelProps, EvacuationPoint

### Community 22 - "incident-detail.tsx"
Cohesion: 0.14
Nodes (22): activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle(), getStatusStyle() (+14 more)

### Community 23 - "utils.ts"
Cohesion: 0.22
Nodes (18): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, COLOR_PRESETS, EMOJI_PRESETS, Checkbox(), Input(), Label(), Select() (+10 more)

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 25 - "custom-marker-validation.ts"
Cohesion: 0.35
Nodes (9): createMarkerFormData(), CustomMarkerForm(), createTypeFormData(), CustomMarkerTypeForm(), defaultCustomMarkerAttributeValues(), hasCustomMarkerAttributeValue(), isValidCustomMarkerAttributeKey(), normalizeCustomMarkerAttributes() (+1 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.21
Nodes (9): getApiBaseUrl(), getAuthToken(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps (+1 more)

### Community 27 - "Need"
Cohesion: 0.17
Nodes (8): getNeedDistributionHistoryService(), NeedHistoryRepository, NeedRepository, NeedService, OperationsData, BaseEntity, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.21
Nodes (11): CustomMarkerPage(), KejadianPage(), DashboardLayout(), KejadianPublicPage(), RootPage(), ProfilPage(), docs, technicalGuides (+3 more)

### Community 29 - "navbar.tsx"
Cohesion: 0.12
Nodes (19): DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem (+11 more)

### Community 30 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 31 - "IncidentReportExportApi.ts"
Cohesion: 0.42
Nodes (7): getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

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
Cohesion: 0.15
Nodes (20): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+12 more)

### Community 38 - "AuthSession"
Cohesion: 0.18
Nodes (9): DashboardLayout(), DashboardLayoutProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, ReportFormProps, SidebarPanelProps, UserManagementProps (+1 more)

### Community 39 - "command.tsx"
Cohesion: 0.13
Nodes (15): Command(), CommandDialog(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+7 more)

### Community 40 - "item.tsx"
Cohesion: 0.18
Nodes (12): Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader(), ItemMedia() (+4 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.26
Nodes (14): defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass() (+6 more)

### Community 43 - "Shelter"
Cohesion: 0.20
Nodes (6): ShelterRepository, ShelterService, DisasterMapProps, createShelter(), ShelterFormProps, Shelter

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): leaflet, next, dependencies, leaflet, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "custom-markers-list.tsx"
Cohesion: 0.27
Nodes (10): CustomMarkersList(), formatCoordinate(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead() (+2 more)

### Community 46 - "Victim"
Cohesion: 0.27
Nodes (4): IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 47 - "ActivityLog"
Cohesion: 0.28
Nodes (4): ActivityLogRepository, ActivityLogService, ActivityLog, ActivityLogType

### Community 49 - "LogApi.ts"
Cohesion: 0.27
Nodes (5): ApiEnvelope, IndexApiPayload, LogRepository, LogService, SystemLog

### Community 51 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 53 - "breadcrumb.tsx"
Cohesion: 0.25
Nodes (6): BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink(), BreadcrumbList(), BreadcrumbPage(), BreadcrumbSeparator()

### Community 54 - "custom-marker-management.tsx"
Cohesion: 0.14
Nodes (18): CustomMarkerTypeList(), CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+10 more)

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

### Community 66 - "incident-impact-summary.tsx"
Cohesion: 0.20
Nodes (11): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), IncidentImpactData, records(), ConditionUpdate (+3 more)

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 71 - "input-group.tsx"
Cohesion: 0.28
Nodes (8): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea()

### Community 72 - "BaseApi.ts"
Cohesion: 0.24
Nodes (10): apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), normalizePostBody(), responseMessage() (+2 more)

### Community 73 - "chart.tsx"
Cohesion: 0.25
Nodes (9): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+1 more)

### Community 81 - "BaseService"
Cohesion: 0.20
Nodes (3): BaseService, buildListRequestParams(), normalizeListMeta()

### Community 124 - "getNeedService"
Cohesion: 0.50
Nodes (8): getActivityLogService(), getNeedService(), getPhotoService(), getVictimService(), IncidentRelatedFormSections(), readRelatedArray(), syncIncidentRelatedData(), UpdateStatusModal()

### Community 125 - "sidebar-panel.tsx"
Cohesion: 0.21
Nodes (10): DashboardOverview(), DashboardOverviewProps, formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon() (+2 more)

### Community 128 - "button-group.tsx"
Cohesion: 0.50
Nodes (4): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants

## Knowledge Gaps
- **279 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+274 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **56 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `incident-detail-view.tsx`, `entity-management-page.tsx`, `operations-overview.tsx`, `button-group.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `custom-marker-preview.tsx`, `report-form.tsx`, `dashboard/page.tsx`, `react`, `incident-detail.tsx`, `utils.ts`, `dropdown-menu.tsx`, `custom-marker-validation.ts`, `useAuth`, `navbar.tsx`, `menubar.tsx`, `context-menu.tsx`, `carousel.tsx`, `drawer.tsx`, `incident-report.tsx`, `command.tsx`, `item.tsx`, `incident-list-page.tsx`, `custom-markers-list.tsx`, `popover.tsx`, `hover-card.tsx`, `breadcrumb.tsx`, `custom-marker-management.tsx`, `empty.tsx`, `default-session-indicator.tsx`, `toggle-group.tsx`, `form-fields.tsx`, `incident-impact-summary.tsx`, `input-group.tsx`, `chart.tsx`, `sidebar-panel.tsx`?**
  _High betweenness centrality (0.367) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `cmdk`, `autoprefixer`, `devDependencies`, `react`, `clsx`, `lucide-react`, `date-fns`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`, `class-variance-authority`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `chart.tsx`, `dependencies`, `toggle-group.tsx`?**
  _High betweenness centrality (0.173) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _279 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05160628844839371 - nodes in this community are weakly interconnected._
- **Should `entity-management-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0677555958862674 - nodes in this community are weakly interconnected._
- **Should `operations-overview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12987012987012986 - nodes in this community are weakly interconnected._