# Graph Report - front-end  (2026-09-03)

## Corpus Check
- 168 files · ~117,533 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1659 nodes · 4134 edges · 124 communities (74 shown, 50 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7f56ab73`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-preview.tsx
- user-management.tsx
- incident-detail-view.tsx
- entities.ts
- sidebar.tsx
- disaster-map.tsx
- hooks/use-toast.ts
- custom-marker-type-form.tsx
- utils.ts
- devDependencies
- incident-report-form-mutations.ts
- ActivityLog
- Member
- route.ts
- custom-marker-management.tsx
- react
- compilerOptions
- report-form.tsx
- carousel.tsx
- entity-management-page.tsx
- Victim
- incident-detail.tsx
- Shelter
- navbar.tsx
- dropdown-menu.tsx
- PhotoApi.ts
- Need
- useAuth
- LogApi.ts
- context-menu.tsx
- AuthService.ts
- components.json
- EntityFactory.ts
- incident-report.tsx
- UserApi.ts
- EvacuationPoint
- Incident
- button.tsx
- ApiRepository
- incident-contract.test.mjs
- Entity Management Standard
- incident-list-page.tsx
- dashboard-page-shell.tsx
- dependencies
- field.tsx
- dashboard/page.tsx
- class-variance-authority
- cn
- CustomMarker
- custom-markers-list.tsx
- sidebar-panel.tsx
- autoprefixer
- auth-guard.tsx
- BaseService
- empty.tsx
- Konfigurasi Authentication Aktual
- AuthSession
- clsx
- Entity Form Alignment
- tracking-dashboard.tsx
- proxy.ts
- tracking-contract.test.mjs
- CustomMarkerType
- drawer.tsx
- User Management Integration Notes
- lucide-react
- getAuthService
- default-session-indicator.tsx
- BaseApi.ts
- embla-carousel-react
- eslint.config.mjs
- @hookform/resolvers
- input-otp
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
- vaul
- @vercel/analytics
- zod
- postcss.config.mjs
- leaflet
- item.tsx
- @types/leaflet
- date-fns

## God Nodes (most connected - your core abstractions)
1. `cn()` - 325 edges
2. `Incident` - 47 edges
3. `useAuth()` - 34 edges
4. `ApiRepository` - 33 edges
5. `Member` - 33 edges
6. `BaseService` - 31 edges
7. `CustomMarker` - 31 edges
8. `AuthSession` - 30 edges
9. `CustomMarkerType` - 29 edges
10. `TrackingDashboard()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `AnggotaPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/dashboard/anggota/page.tsx → hooks/use-auth.ts
- `KejadianPublicPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/kejadian/page.tsx → hooks/use-auth.ts
- `DashboardOverviewProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-overview.tsx → types/entities.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts

## Import Cycles
- None detected.

## Communities (124 total, 50 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.08
Nodes (46): activityLogFilters, activityLogFormFields, activityLogPartial(), asBoolean(), asNumber(), asString(), commaText(), createEvacuationPoint() (+38 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.10
Nodes (31): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), Badge(), badgeVariants, Card(), CardAction(), CardContent() (+23 more)

### Community 2 - "user-management.tsx"
Cohesion: 0.15
Nodes (21): getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text(), getUserService(), AnggotaPage() (+13 more)

### Community 3 - "incident-detail-view.tsx"
Cohesion: 0.09
Nodes (38): getActivityLogService(), getEvacuationPointService(), getNeedDistributionHistoryService(), getNeedService(), getPhotoService(), getShelterService(), getVictimService(), IncidentRelatedFormSections() (+30 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (41): BLOOD_TYPE_LABELS, BLOOD_TYPES, EvacuationPointAccessibility, EvacuationPointCapacity, FACILITY_CATEGORIES, FACILITY_DAMAGE_LEVELS, FACILITY_OPERATIONAL_STATUSES, IMPACT_RECOVERY_STATUSES (+33 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.09
Nodes (44): applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup(), buildShelterPopup(), buildTrackingUnitPopup(), createCustomMarkerIcon() (+36 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "custom-marker-type-form.tsx"
Cohesion: 0.11
Nodes (31): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm(), COLOR_PRESETS, createTypeFormData(), CustomMarkerTypeForm(), EMOJI_PRESETS (+23 more)

### Community 9 - "utils.ts"
Cohesion: 0.09
Nodes (10): FieldInput(), HoverCardContent(), PopoverContent(), ResizableHandle(), ResizablePanelGroup(), ToggleGroup(), ToggleGroupContext, ToggleGroupItem() (+2 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.23
Nodes (17): getIncidentService(), createSubmissionId(), deriveServerIncidentId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), IncidentsManagement(), AsyncTask (+9 more)

### Community 12 - "ActivityLog"
Cohesion: 0.30
Nodes (4): ActivityLogRepository, ActivityLogService, ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "custom-marker-management.tsx"
Cohesion: 0.13
Nodes (20): CustomMarkerTypeList(), CustomMarkerTypePreview(), EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon(), MapEntitiesPanel(), AlertDialog() (+12 more)

### Community 16 - "react"
Cohesion: 0.13
Nodes (18): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+10 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "report-form.tsx"
Cohesion: 0.07
Nodes (32): DashboardPageShellProps, AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds (+24 more)

### Community 19 - "carousel.tsx"
Cohesion: 0.20
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 20 - "entity-management-page.tsx"
Cohesion: 0.11
Nodes (27): ListLimit, ListResponseMeta, CustomMarkerManagement(), CustomMarkersListProps, DateRangeDraft, dateRangeIsComplete(), defaultFormState(), emptyDateRange() (+19 more)

### Community 21 - "Victim"
Cohesion: 0.27
Nodes (4): IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.15
Nodes (21): activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle(), getStatusStyle() (+13 more)

### Community 23 - "Shelter"
Cohesion: 0.21
Nodes (7): ShelterRepository, ShelterService, DisasterMapProps, ShelterFormProps, BaseEntity, Shelter, TrackingUnit

### Community 24 - "navbar.tsx"
Cohesion: 0.12
Nodes (19): DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem (+11 more)

### Community 25 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.20
Nodes (9): getApiBaseUrl(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps, VideoState (+1 more)

### Community 27 - "Need"
Cohesion: 0.19
Nodes (6): NeedHistoryRepository, NeedRepository, NeedService, OperationsData, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.23
Nodes (10): CustomMarkerPage(), KejadianPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides, TentangPage() (+2 more)

### Community 29 - "LogApi.ts"
Cohesion: 0.27
Nodes (5): ApiEnvelope, IndexApiPayload, LogRepository, LogService, SystemLog

### Community 30 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 31 - "AuthService.ts"
Cohesion: 0.13
Nodes (11): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), apiFetch(), buildUrl(), getLoginApiPath(), setAuthToken() (+3 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.16
Nodes (15): createEntityDraftId(), EntityFactory, formatTrackingTime(), HomePage(), createActivityLog(), createNeed(), BloodType, ConditionStatus (+7 more)

### Community 34 - "incident-report.tsx"
Cohesion: 0.24
Nodes (11): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+3 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.16
Nodes (10): LegacyLoginPayload, CrudPayload, ListQueryParams, ListResult, normalizeUserInput(), UserCreateInput, UserRepository, UserService (+2 more)

### Community 36 - "EvacuationPoint"
Cohesion: 0.24
Nodes (5): EvacuationPointRepository, EvacuationPointService, EvacuationPointFormProps, MapEntitiesPanelProps, EvacuationPoint

### Community 37 - "Incident"
Cohesion: 0.20
Nodes (6): IncidentRepository, IncidentService, IncidentReportResponseData, IncidentDetailViewProps, normalizeIncident(), Incident

### Community 38 - "button.tsx"
Cohesion: 0.12
Nodes (19): Button(), buttonVariants, Calendar(), CalendarDayButton(), InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton() (+11 more)

### Community 40 - "incident-contract.test.mjs"
Cohesion: 0.26
Nodes (10): aggregateIncidentVictims(), DEFAULT_INCIDENT_LOCATION, DEFAULT_INCIDENT_VICTIMS_SUMMARY, incidentCountFromInput(), incidentLocationFromInput(), incidentVictimsSummaryFromInput(), IncidentVictimTotals, IncidentLocation (+2 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.22
Nodes (15): KejadianPublicPage(), defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass() (+7 more)

### Community 43 - "dashboard-page-shell.tsx"
Cohesion: 0.09
Nodes (18): getLogService(), DashboardPageShell(), ActivityLogsManagement(), capacityBar(), EvacuationDetail(), EvacuationMobileRow(), EvacuationPointsManagement(), formatDateTime() (+10 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): cmdk, next, dependencies, cmdk, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "field.tsx"
Cohesion: 0.10
Nodes (22): Field(), FieldContent(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel(), FieldLegend(), FieldSeparator() (+14 more)

### Community 46 - "dashboard/page.tsx"
Cohesion: 0.11
Nodes (25): detailStatusClass(), DisasterMap, EntityDetailPanel(), asBoolean(), EvacuationPointForm(), MobilePanelState, asBoolean(), ShelterForm() (+17 more)

### Community 48 - "cn"
Cohesion: 0.05
Nodes (45): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem() (+37 more)

### Community 49 - "CustomMarker"
Cohesion: 0.18
Nodes (6): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), CustomMarker, CustomMarkerStatus

### Community 50 - "custom-markers-list.tsx"
Cohesion: 0.27
Nodes (10): CustomMarkersList(), formatCoordinate(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead() (+2 more)

### Community 51 - "sidebar-panel.tsx"
Cohesion: 0.20
Nodes (11): DashboardOverview(), DashboardOverviewProps, formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon() (+3 more)

### Community 53 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 54 - "BaseService"
Cohesion: 0.15
Nodes (4): BaseService, buildListRequestParams(), deepMerge(), normalizeListMeta()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 57 - "AuthSession"
Cohesion: 0.18
Nodes (9): DashboardLayout(), DashboardLayoutProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, ReportFormProps, SidebarPanelProps, UserManagementProps (+1 more)

### Community 60 - "Entity Form Alignment"
Cohesion: 0.29
Nodes (6): API Notes, Cross-Check Summary, Dashboard vs Management, Entity Form Alignment, Shared Rules, SQL Migration

### Community 61 - "tracking-dashboard.tsx"
Cohesion: 0.07
Nodes (48): requireCrudData(), createTrackingAssignment(), createTrackingDispatch(), createTrackingUnit(), getTrackingAssignments(), getTrackingDispatches(), getTrackingLive(), getTrackingPositions() (+40 more)

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 63 - "tracking-contract.test.mjs"
Cohesion: 0.09
Nodes (22): apiEnv, apiEnvPhp, apiRoot, cleanupScript, config, dashboardPage, dispatchController, entities (+14 more)

### Community 64 - "CustomMarkerType"
Cohesion: 0.14
Nodes (16): asBoolean(), asObject(), ATTRIBUTE_TYPES, CustomMarkerTypeRepository, CustomMarkerTypeService, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType() (+8 more)

### Community 66 - "drawer.tsx"
Cohesion: 0.18
Nodes (6): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle()

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 71 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 72 - "default-session-indicator.tsx"
Cohesion: 0.43
Nodes (5): DefaultSessionIndicator(), Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 73 - "BaseApi.ts"
Cohesion: 0.20
Nodes (15): ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), getAuthToken(), getBffBaseUrl(), normalizePostBody(), responseMessage() (+7 more)

### Community 125 - "item.tsx"
Cohesion: 0.13
Nodes (17): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Item(), ItemActions(), ItemContent(), ItemDescription() (+9 more)

## Knowledge Gaps
- **313 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+308 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `user-management.tsx`, `incident-detail-view.tsx`, `sidebar.tsx`, `disaster-map.tsx`, `hooks/use-toast.ts`, `custom-marker-type-form.tsx`, `utils.ts`, `custom-marker-management.tsx`, `react`, `report-form.tsx`, `carousel.tsx`, `entity-management-page.tsx`, `incident-detail.tsx`, `navbar.tsx`, `dropdown-menu.tsx`, `useAuth`, `context-menu.tsx`, `EntityFactory.ts`, `incident-report.tsx`, `button.tsx`, `incident-list-page.tsx`, `dashboard-page-shell.tsx`, `field.tsx`, `dashboard/page.tsx`, `custom-markers-list.tsx`, `sidebar-panel.tsx`, `empty.tsx`, `tracking-dashboard.tsx`, `drawer.tsx`, `default-session-indicator.tsx`, `item.tsx`?**
  _High betweenness centrality (0.339) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `sidebar.tsx`, `button.tsx`, `hooks/use-toast.ts`, `utils.ts`, `dependencies`, `field.tsx`, `cn`, `carousel.tsx`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `devDependencies`, `react`, `class-variance-authority`, `autoprefixer`, `clsx`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`, `@types/leaflet`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _313 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `custom-marker-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09878048780487805 - nodes in this community are weakly interconnected._
- **Should `incident-detail-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08673469387755102 - nodes in this community are weakly interconnected._