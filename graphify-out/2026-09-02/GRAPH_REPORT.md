# Graph Report - front-end  (2026-09-02)

## Corpus Check
- 161 files · ~110,766 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1553 nodes · 3841 edges · 121 communities (68 shown, 53 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `17e5f75e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-preview.tsx
- entity-management-page.tsx
- operations-overview.tsx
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
- incident-detail-view.tsx
- react
- compilerOptions
- Incident
- AuthService.ts
- ApiRepository
- ActivityLog
- incident-detail.tsx
- menubar.tsx
- dropdown-menu.tsx
- context-menu.tsx
- PhotoApi.ts
- Need
- useAuth
- navbar.tsx
- asString
- BaseApi.ts
- components.json
- EntityFactory.ts
- carousel.tsx
- UserApi.ts
- drawer.tsx
- incident-report.tsx
- custom-marker-management.tsx
- form.tsx
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- Shelter
- dependencies
- navigation-menu.tsx
- Victim
- incident-contract.test.mjs
- popover.tsx
- LogApi.ts
- breadcrumb.tsx
- autoprefixer
- hover-card.tsx
- clsx
- empty.tsx
- Konfigurasi Authentication Aktual
- Entity Form Alignment
- toggle-group.tsx
- proxy.ts
- form-fields.tsx
- CustomMarkerType
- incident-impact-summary.tsx
- User Management Integration Notes
- lucide-react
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
- cmdk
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
- `AnggotaPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/dashboard/anggota/page.tsx → hooks/use-auth.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `IncidentDetailViewProps` --references--> `Incident`  [EXTRACTED]
  components/incident-detail-view.tsx → types/entities.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts

## Import Cycles
- None detected.

## Communities (121 total, 53 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.06
Nodes (50): getLogService(), activityLogFilters, activityLogFormFields, ActivityLogsManagement(), asBoolean(), capacityBar(), commaText(), DUMAI_DISTRICTS (+42 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.14
Nodes (23): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), CustomMarkerTypeList(), Badge(), badgeVariants, Card(), CardAction() (+15 more)

### Community 2 - "entity-management-page.tsx"
Cohesion: 0.06
Nodes (58): ListLimit, ListResponseMeta, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text() (+50 more)

### Community 3 - "operations-overview.tsx"
Cohesion: 0.16
Nodes (13): getEvacuationPointService(), ageHours(), Badge(), CapacityBar(), capacityPct(), emptyData, formatDateTime(), groupCount() (+5 more)

### Community 4 - "entities.ts"
Cohesion: 0.04
Nodes (76): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), IncidentFormRelatedIds, NeedDraft, PhotoInput, REPORT_SECTIONS (+68 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.07
Nodes (40): ListQueryParams, ListResult, CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), applyMarkerAccessibility(), BasemapConfig (+32 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "utils.ts"
Cohesion: 0.05
Nodes (70): EvacuationPointRepository, detailStatusClass(), DisasterMap, EntityDetailPanel(), CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm() (+62 more)

### Community 9 - "cn"
Cohesion: 0.06
Nodes (44): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), Command(), CommandDialog() (+36 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.27
Nodes (14): getIncidentService(), createSubmissionId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), HomePage(), IncidentsManagement(), actorLabel() (+6 more)

### Community 12 - "AuthSession"
Cohesion: 0.16
Nodes (11): DashboardLayout(), DashboardLayoutProps, DashboardView, DashboardOverviewProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, NavbarProps (+3 more)

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "incident-detail-view.tsx"
Cohesion: 0.15
Nodes (17): getShelterService(), SafeIncidentImage(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView(), IncidentDetailViewProps (+9 more)

### Community 16 - "react"
Cohesion: 0.14
Nodes (13): ChartContainer(), InputOTP(), InputOTPGroup(), InputOTPSlot(), SidebarMenuSkeleton(), SidebarProvider(), Slider(), getMobileSnapshot() (+5 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "Incident"
Cohesion: 0.22
Nodes (5): IncidentRepository, IncidentService, IncidentReportResponseData, normalizeIncident(), Incident

### Community 19 - "AuthService.ts"
Cohesion: 0.15
Nodes (8): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), normalizeUserRole()

### Community 20 - "ApiRepository"
Cohesion: 0.18
Nodes (3): ApiRepository, buildListRequestParams(), normalizeListMeta()

### Community 21 - "ActivityLog"
Cohesion: 0.25
Nodes (5): ActivityLogRepository, ActivityLogService, createActivityLog(), ActivityLog, ActivityLogType

### Community 22 - "incident-detail.tsx"
Cohesion: 0.14
Nodes (29): getActivityLogService(), getNeedService(), getPhotoService(), getVictimService(), IncidentRelatedFormSections(), readRelatedArray(), syncIncidentRelatedData(), activityTypeDotColor() (+21 more)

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

### Community 27 - "Need"
Cohesion: 0.16
Nodes (8): IncidentReportSubmission, getNeedDistributionHistoryService(), NeedHistoryRepository, NeedRepository, NeedService, OperationsData, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.07
Nodes (28): getAuthService(), CustomMarkerPage(), KejadianPage(), DashboardLayout(), KejadianPublicPage(), metadata, getSafeCallbackUrl(), LoginRoute() (+20 more)

### Community 29 - "navbar.tsx"
Cohesion: 0.13
Nodes (17): aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem, markersItem (+9 more)

### Community 30 - "asString"
Cohesion: 0.25
Nodes (18): activityLogPartial(), asNumber(), asString(), createHistory(), createIncident(), createNeed(), createPhoto(), createVictim() (+10 more)

### Community 31 - "BaseApi.ts"
Cohesion: 0.16
Nodes (18): apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), getAuthToken(), getBffBaseUrl() (+10 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.18
Nodes (12): EntityFactory, createEvacuationPoint(), createShelter(), BloodType, ConditionStatus, Gender, MaritalStatus, MemberAvailability (+4 more)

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
Cohesion: 0.14
Nodes (19): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+11 more)

### Community 38 - "custom-marker-management.tsx"
Cohesion: 0.22
Nodes (10): CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+2 more)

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
Cohesion: 0.26
Nodes (14): defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass() (+6 more)

### Community 43 - "Shelter"
Cohesion: 0.26
Nodes (4): ShelterRepository, ShelterService, ShelterFormProps, Shelter

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): date-fns, next, dependencies, date-fns, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 46 - "Victim"
Cohesion: 0.27
Nodes (4): VictimRepository, VictimService, BaseEntity, Victim

### Community 47 - "incident-contract.test.mjs"
Cohesion: 0.31
Nodes (8): aggregateIncidentVictims(), DEFAULT_INCIDENT_LOCATION, DEFAULT_INCIDENT_VICTIMS_SUMMARY, incidentCountFromInput(), incidentVictimsSummaryFromInput(), IncidentVictimTotals, IncidentLocation, VictimsSummary

### Community 49 - "LogApi.ts"
Cohesion: 0.27
Nodes (5): ApiEnvelope, IndexApiPayload, LogRepository, LogService, SystemLog

### Community 50 - "breadcrumb.tsx"
Cohesion: 0.25
Nodes (6): BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink(), BreadcrumbList(), BreadcrumbPage(), BreadcrumbSeparator()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 60 - "Entity Form Alignment"
Cohesion: 0.29
Nodes (6): API Notes, Cross-Check Summary, Dashboard vs Management, Entity Form Alignment, Shared Rules, SQL Migration

### Community 61 - "toggle-group.tsx"
Cohesion: 0.43
Nodes (5): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 64 - "CustomMarkerType"
Cohesion: 0.19
Nodes (8): CustomMarkerTypeRepository, CustomMarkerTypeService, CustomMarkerFormProps, CustomMarkerPreviewProps, CustomMarkerTypeFormProps, CustomMarkerTypeListProps, CustomMarkerTypePreviewProps, CustomMarkerType

### Community 66 - "incident-impact-summary.tsx"
Cohesion: 0.17
Nodes (13): DashboardPageShellProps, formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, ReportFormData, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), IncidentImpactData (+5 more)

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 81 - "BaseService"
Cohesion: 0.18
Nodes (3): BaseService, deepMerge(), EvacuationPointService

### Community 125 - "sidebar-panel.tsx"
Cohesion: 0.18
Nodes (12): DashboardOverview(), formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon(), SidebarPanel() (+4 more)

## Knowledge Gaps
- **281 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+276 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `entity-management-page.tsx`, `operations-overview.tsx`, `entities.ts`, `sidebar.tsx`, `hooks/use-toast.ts`, `utils.ts`, `incident-report-form-mutations.ts`, `incident-detail-view.tsx`, `react`, `incident-detail.tsx`, `menubar.tsx`, `dropdown-menu.tsx`, `context-menu.tsx`, `useAuth`, `navbar.tsx`, `carousel.tsx`, `drawer.tsx`, `incident-report.tsx`, `custom-marker-management.tsx`, `form.tsx`, `item.tsx`, `incident-list-page.tsx`, `navigation-menu.tsx`, `popover.tsx`, `breadcrumb.tsx`, `hover-card.tsx`, `empty.tsx`, `toggle-group.tsx`, `form-fields.tsx`, `incident-impact-summary.tsx`, `sidebar-panel.tsx`?**
  _High betweenness centrality (0.359) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `cmdk`, `class-variance-authority`, `devDependencies`, `react`, `autoprefixer`, `clsx`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `incident-report.tsx`, `form.tsx`, `utils.ts`, `hooks/use-toast.ts`, `dependencies`, `toggle-group.tsx`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _281 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.055051421657592255 - nodes in this community are weakly interconnected._
- **Should `custom-marker-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14193548387096774 - nodes in this community are weakly interconnected._
- **Should `entity-management-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.055900621118012424 - nodes in this community are weakly interconnected._