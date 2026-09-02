# Graph Report - front-end  (2026-09-02)

## Corpus Check
- 162 files · ~111,513 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1567 nodes · 3896 edges · 130 communities (76 shown, 54 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7b9d02d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-preview.tsx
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
- ActivityLog
- Member
- route.ts
- report-form.tsx
- react
- compilerOptions
- Incident
- AuthService.ts
- button-group.tsx
- ApiRepository
- incident-detail.tsx
- menubar.tsx
- dropdown-menu.tsx
- context-menu.tsx
- IncidentPhoto
- Need
- useAuth
- navbar.tsx
- dashboard/page.tsx
- BaseApi.ts
- components.json
- asString
- carousel.tsx
- UserApi.ts
- drawer.tsx
- incident-report.tsx
- custom-marker-management.tsx
- form.tsx
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- autoprefixer
- dependencies
- navigation-menu.tsx
- AuthSession
- dashboard-page-shell.tsx
- Shelter
- CustomMarker
- custom-marker-type-form.tsx
- custom-markers-list.tsx
- CustomMarkerTypeApi.ts
- auth-guard.tsx
- clsx
- empty.tsx
- Konfigurasi Authentication Aktual
- statusBadge
- input-group.tsx
- IncidentReportExportApi.ts
- Entity Form Alignment
- toggle-group.tsx
- proxy.ts
- commaText
- CustomMarkerType
- incident-impact-summary.tsx
- User Management Integration Notes
- lucide-react
- getAuthService
- default-session-indicator.tsx
- BaseRepository
- form-fields.tsx
- embla-carousel-react
- eslint.config.mjs
- @hookform/resolvers
- input-otp
- EvacuationPoint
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
- popover.tsx
- sidebar-panel.tsx
- hover-card.tsx
- date-fns
- cmdk

## God Nodes (most connected - your core abstractions)
1. `cn()` - 321 edges
2. `Incident` - 46 edges
3. `ApiRepository` - 33 edges
4. `Member` - 33 edges
5. `useAuth()` - 32 edges
6. `BaseService` - 31 edges
7. `CustomMarker` - 31 edges
8. `AuthSession` - 30 edges
9. `CustomMarkerType` - 29 edges
10. `Shelter` - 23 edges

## Surprising Connections (you probably didn't know these)
- `AnggotaPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/dashboard/anggota/page.tsx → hooks/use-auth.ts
- `DashboardOverviewProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-overview.tsx → types/entities.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts
- `ShelterFormProps` --references--> `Shelter`  [EXTRACTED]
  components/shelter-form.tsx → types/entities.ts

## Import Cycles
- None detected.

## Communities (130 total, 54 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.06
Nodes (30): getLogService(), activityLogFilters, activityLogFormFields, ActivityLogsManagement(), DUMAI_DISTRICTS, evacuationFilters, evacuationFormFields, formatDateTime() (+22 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.10
Nodes (30): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), Badge(), badgeVariants, Card(), CardAction(), CardContent() (+22 more)

### Community 2 - "entity-management-page.tsx"
Cohesion: 0.07
Nodes (48): ListLimit, ListResponseMeta, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text() (+40 more)

### Community 3 - "incident-detail-view.tsx"
Cohesion: 0.10
Nodes (27): getEvacuationPointService(), getNeedDistributionHistoryService(), getShelterService(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView() (+19 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (53): DashboardPageShellProps, BLOOD_TYPE_LABELS, BLOOD_TYPES, BloodType, ConditionStatus, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES (+45 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.12
Nodes (35): applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup(), buildShelterPopup(), createCustomMarkerIcon(), createEvacuationMarkerIcon() (+27 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "utils.ts"
Cohesion: 0.17
Nodes (21): asBoolean(), EvacuationPointForm(), asBoolean(), ShelterForm(), ShelterFormProps, Checkbox(), Input(), Label() (+13 more)

### Community 9 - "cn"
Cohesion: 0.06
Nodes (42): StatTile(), KpiCard(), AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage() (+34 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.19
Nodes (22): getActivityLogService(), EntityFactory, getIncidentService(), createSubmissionId(), submitIncidentReport(), getNeedService(), getPhotoService(), getVictimService() (+14 more)

### Community 12 - "ActivityLog"
Cohesion: 0.24
Nodes (6): ActivityLogRepository, ActivityLogService, IncidentReportSubmission, OperationsData, ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.16
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "report-form.tsx"
Cohesion: 0.08
Nodes (29): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds, NeedDraft (+21 more)

### Community 16 - "react"
Cohesion: 0.09
Nodes (23): Calendar(), CalendarDayButton(), ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload() (+15 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "Incident"
Cohesion: 0.20
Nodes (6): IncidentRepository, IncidentService, IncidentReportResponseData, IncidentDetailViewProps, normalizeIncident(), Incident

### Community 19 - "AuthService.ts"
Cohesion: 0.15
Nodes (8): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), normalizeUserRole()

### Community 20 - "button-group.tsx"
Cohesion: 0.50
Nodes (4): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants

### Community 21 - "ApiRepository"
Cohesion: 0.09
Nodes (8): ApiRepository, BaseService, buildListRequestParams(), deepMerge(), normalizeListMeta(), VictimRepository, VictimService, Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.13
Nodes (23): activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle(), getStatusStyle() (+15 more)

### Community 23 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 25 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 26 - "IncidentPhoto"
Cohesion: 0.18
Nodes (9): getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps, VideoState, ReportFormData (+1 more)

### Community 27 - "Need"
Cohesion: 0.19
Nodes (6): NeedHistoryRepository, NeedRepository, NeedService, BaseEntity, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.21
Nodes (11): CustomMarkerPage(), KejadianPage(), DashboardLayout(), KejadianPublicPage(), RootPage(), ProfilPage(), docs, technicalGuides (+3 more)

### Community 29 - "navbar.tsx"
Cohesion: 0.13
Nodes (17): aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem, markersItem (+9 more)

### Community 30 - "dashboard/page.tsx"
Cohesion: 0.13
Nodes (20): detailStatusClass(), DisasterMap, EntityDetailPanel(), EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon(), MapEntitiesPanel() (+12 more)

### Community 31 - "BaseApi.ts"
Cohesion: 0.16
Nodes (15): ApiEnvelope, apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), CrudPayload (+7 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "asString"
Cohesion: 0.21
Nodes (20): activityLogPartial(), asNumber(), asString(), createActivityLog(), createEvacuationPoint(), createHistory(), createIncident(), createNeed() (+12 more)

### Community 34 - "carousel.tsx"
Cohesion: 0.20
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.19
Nodes (8): LegacyLoginPayload, requireCrudData(), normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput, User

### Community 36 - "drawer.tsx"
Cohesion: 0.18
Nodes (6): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle()

### Community 37 - "incident-report.tsx"
Cohesion: 0.14
Nodes (21): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+13 more)

### Community 38 - "custom-marker-management.tsx"
Cohesion: 0.19
Nodes (13): CustomMarkerTypeList(), CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+5 more)

### Community 39 - "form.tsx"
Cohesion: 0.25
Nodes (9): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItemContext, FormItemContextValue, FormLabel(), FormMessage() (+1 more)

### Community 40 - "item.tsx"
Cohesion: 0.18
Nodes (12): Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader(), ItemMedia() (+4 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.26
Nodes (14): defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass() (+6 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): class-variance-authority, next, dependencies, class-variance-authority, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 46 - "AuthSession"
Cohesion: 0.18
Nodes (10): DashboardLayout(), DashboardLayoutProps, DashboardView, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, NavbarProps, ReportFormProps (+2 more)

### Community 48 - "Shelter"
Cohesion: 0.30
Nodes (3): ShelterRepository, ShelterService, Shelter

### Community 49 - "CustomMarker"
Cohesion: 0.11
Nodes (12): IndexApiPayload, ListQueryParams, ListResult, CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), LogRepository (+4 more)

### Community 50 - "custom-marker-type-form.tsx"
Cohesion: 0.21
Nodes (15): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm(), COLOR_PRESETS, createTypeFormData(), CustomMarkerTypeForm(), EMOJI_PRESETS (+7 more)

### Community 51 - "custom-markers-list.tsx"
Cohesion: 0.27
Nodes (10): CustomMarkersList(), formatCoordinate(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead() (+2 more)

### Community 52 - "CustomMarkerTypeApi.ts"
Cohesion: 0.33
Nodes (10): asBoolean(), asObject(), ATTRIBUTE_TYPES, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType(), SHAPES, CustomMarkerAttributeType (+2 more)

### Community 53 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 57 - "statusBadge"
Cohesion: 0.27
Nodes (11): capacityBar(), EvacuationDetail(), EvacuationMobileRow(), EvacuationPointsManagement(), IncidentRelatedKey, NeedsManagement(), ShelterDetail(), ShelterMobileRow() (+3 more)

### Community 58 - "input-group.tsx"
Cohesion: 0.28
Nodes (8): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea()

### Community 59 - "IncidentReportExportApi.ts"
Cohesion: 0.38
Nodes (8): getAuthToken(), getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 60 - "Entity Form Alignment"
Cohesion: 0.29
Nodes (6): API Notes, Cross-Check Summary, Dashboard vs Management, Entity Form Alignment, Shared Rules, SQL Migration

### Community 61 - "toggle-group.tsx"
Cohesion: 0.43
Nodes (5): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 63 - "commaText"
Cohesion: 0.28
Nodes (9): asBoolean(), commaText(), evacuationToForm(), historyToForm(), incidentToForm(), photoToForm(), shelterToForm(), toLocalDateTime() (+1 more)

### Community 64 - "CustomMarkerType"
Cohesion: 0.17
Nodes (8): CustomMarkerTypeRepository, CustomMarkerTypeService, CustomMarkerFormProps, CustomMarkerPreviewProps, CustomMarkerTypeFormProps, CustomMarkerTypeListProps, CustomMarkerTypePreviewProps, CustomMarkerType

### Community 66 - "incident-impact-summary.tsx"
Cohesion: 0.24
Nodes (9): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), IncidentImpactData, ConditionUpdate, DamagedFacility (+1 more)

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 71 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 72 - "default-session-indicator.tsx"
Cohesion: 0.43
Nodes (5): DefaultSessionIndicator(), Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 81 - "EvacuationPoint"
Cohesion: 0.22
Nodes (6): EvacuationPointRepository, EvacuationPointService, DisasterMapProps, EvacuationPointFormProps, MapEntitiesPanelProps, EvacuationPoint

### Community 125 - "sidebar-panel.tsx"
Cohesion: 0.18
Nodes (12): DashboardOverview(), DashboardOverviewProps, formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon() (+4 more)

## Knowledge Gaps
- **281 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+276 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `entity-management-page.tsx`, `incident-detail-view.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `utils.ts`, `incident-report-form-mutations.ts`, `report-form.tsx`, `react`, `button-group.tsx`, `incident-detail.tsx`, `menubar.tsx`, `dropdown-menu.tsx`, `context-menu.tsx`, `useAuth`, `navbar.tsx`, `dashboard/page.tsx`, `carousel.tsx`, `drawer.tsx`, `incident-report.tsx`, `custom-marker-management.tsx`, `form.tsx`, `item.tsx`, `incident-list-page.tsx`, `navigation-menu.tsx`, `custom-marker-type-form.tsx`, `custom-markers-list.tsx`, `empty.tsx`, `statusBadge`, `input-group.tsx`, `toggle-group.tsx`, `incident-impact-summary.tsx`, `default-session-indicator.tsx`, `form-fields.tsx`, `popover.tsx`, `sidebar-panel.tsx`, `hover-card.tsx`?**
  _High betweenness centrality (0.369) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `form.tsx`, `dependencies`, `toggle-group.tsx`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `cmdk`, `devDependencies`, `react`, `autoprefixer`, `clsx`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`?**
  _High betweenness centrality (0.169) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _281 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06349206349206349 - nodes in this community are weakly interconnected._
- **Should `custom-marker-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1024390243902439 - nodes in this community are weakly interconnected._
- **Should `entity-management-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0677555958862674 - nodes in this community are weakly interconnected._