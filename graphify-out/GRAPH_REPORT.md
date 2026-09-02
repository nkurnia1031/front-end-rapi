# Graph Report - front-end  (2026-09-02)

## Corpus Check
- 163 files · ~111,864 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1573 nodes · 3930 edges · 119 communities (69 shown, 50 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d778c5d5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-preview.tsx
- user-management.tsx
- incident-detail-view.tsx
- entities.ts
- cn
- disaster-map.tsx
- hooks/use-toast.ts
- custom-marker-type-form.tsx
- field.tsx
- devDependencies
- incident-report-form-mutations.ts
- ActivityLog
- Member
- route.ts
- report-form.tsx
- react
- compilerOptions
- Incident
- AuthSession
- entity-management-page.tsx
- ApiRepository
- incident-detail.tsx
- menubar.tsx
- navbar.tsx
- context-menu.tsx
- PhotoApi.ts
- Need
- useAuth
- LogApi.ts
- incident-contract.test.mjs
- BaseApi.ts
- components.json
- EntityFactory.ts
- IncidentCategory
- UserApi.ts
- utils.ts
- incident-report.tsx
- custom-marker-management.tsx
- use-list-query.ts
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- production-gates-11f.test.mjs
- dependencies
- INCIDENT_STATUS_LABELS
- UserRole
- class-variance-authority
- CustomMarker
- custom-markers-list.tsx
- auth-guard.tsx
- clsx
- empty.tsx
- Konfigurasi Authentication Aktual
- input-group.tsx
- Entity Form Alignment
- proxy.ts
- CustomMarkerType
- incident-impact-summary.tsx
- User Management Integration Notes
- lucide-react
- getAuthService
- dashboard/page.tsx
- BaseRepository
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
- @types/leaflet
- vaul
- @vercel/analytics
- zod
- postcss.config.mjs
- leaflet
- sidebar-panel.tsx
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
- `KejadianPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/dashboard/kejadian/page.tsx → hooks/use-auth.ts
- `KejadianPublicPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/kejadian/page.tsx → hooks/use-auth.ts
- `DashboardOverviewProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-overview.tsx → types/entities.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (119 total, 50 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.06
Nodes (59): getLogService(), DashboardPageShell(), activityLogFilters, activityLogFormFields, activityLogPartial(), ActivityLogsManagement(), asBoolean(), asNumber() (+51 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.09
Nodes (35): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), Badge(), badgeVariants, ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText() (+27 more)

### Community 2 - "user-management.tsx"
Cohesion: 0.16
Nodes (21): IndexApiPayload, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text(), getUserService() (+13 more)

### Community 3 - "incident-detail-view.tsx"
Cohesion: 0.09
Nodes (30): getEvacuationPointService(), getNeedDistributionHistoryService(), getShelterService(), SafeIncidentImage(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab (+22 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (43): ACTIVITY_LOG_TYPES, BLOOD_TYPE_LABELS, BLOOD_TYPES, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES, CUSTOM_MARKER_STATUSES, EVACUATION_POINT_STATUSES (+35 more)

### Community 5 - "cn"
Cohesion: 0.04
Nodes (70): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem() (+62 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.05
Nodes (57): EvacuationPointRepository, EvacuationPointService, ShelterRepository, ShelterService, applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup() (+49 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "custom-marker-type-form.tsx"
Cohesion: 0.14
Nodes (32): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm(), COLOR_PRESETS, createTypeFormData(), CustomMarkerTypeForm(), EMOJI_PRESETS (+24 more)

### Community 9 - "field.tsx"
Cohesion: 0.18
Nodes (11): Field(), FieldContent(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel(), FieldLegend(), FieldSeparator() (+3 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.22
Nodes (17): getIncidentService(), createSubmissionId(), deriveServerIncidentId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), createPhoto(), AsyncTask (+9 more)

### Community 12 - "ActivityLog"
Cohesion: 0.25
Nodes (5): ActivityLogRepository, ActivityLogService, createActivityLog(), ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "report-form.tsx"
Cohesion: 0.06
Nodes (33): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds, NeedDraft (+25 more)

### Community 16 - "react"
Cohesion: 0.06
Nodes (39): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+31 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "Incident"
Cohesion: 0.20
Nodes (6): IncidentRepository, IncidentService, IncidentReportResponseData, IncidentDetailViewProps, normalizeIncident(), Incident

### Community 19 - "AuthSession"
Cohesion: 0.09
Nodes (17): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), DashboardLayout() (+9 more)

### Community 20 - "entity-management-page.tsx"
Cohesion: 0.15
Nodes (18): DateRangeDraft, dateRangeIsComplete(), defaultFormState(), emptyDateRange(), EntityColumn, EntityFilterConfig, EntityFormValue, EntityManagementPage() (+10 more)

### Community 21 - "ApiRepository"
Cohesion: 0.10
Nodes (7): ApiRepository, BaseService, deepMerge(), IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.16
Nodes (27): getActivityLogService(), getNeedService(), getPhotoService(), getVictimService(), IncidentRelatedFormSections(), readRelatedArray(), syncIncidentRelatedData(), writeRelatedArray() (+19 more)

### Community 23 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 24 - "navbar.tsx"
Cohesion: 0.07
Nodes (34): DashboardView, MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, aboutItem, dashboardItem, DesktopNavMenu() (+26 more)

### Community 25 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.20
Nodes (9): getApiBaseUrl(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps, VideoState (+1 more)

### Community 27 - "Need"
Cohesion: 0.18
Nodes (7): NeedHistoryRepository, NeedRepository, NeedService, OperationsData, BaseEntity, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.19
Nodes (12): CustomMarkerPage(), AnggotaPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides, TentangPage() (+4 more)

### Community 29 - "LogApi.ts"
Cohesion: 0.23
Nodes (6): ApiEnvelope, ListQueryParams, ListResult, LogRepository, LogService, SystemLog

### Community 30 - "incident-contract.test.mjs"
Cohesion: 0.20
Nodes (11): buildListRequestParams(), normalizeListMeta(), aggregateIncidentVictims(), DEFAULT_INCIDENT_LOCATION, DEFAULT_INCIDENT_VICTIMS_SUMMARY, incidentCountFromInput(), incidentLocationFromInput(), incidentVictimsSummaryFromInput() (+3 more)

### Community 31 - "BaseApi.ts"
Cohesion: 0.16
Nodes (18): apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), getAuthToken(), getBffBaseUrl() (+10 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.16
Nodes (16): createEntityDraftId(), EntityFactory, HomePage(), createEvacuationPoint(), createNeed(), createShelter(), createVictim(), BloodType (+8 more)

### Community 34 - "IncidentCategory"
Cohesion: 0.33
Nodes (9): Filters, Filters, IncidentImpactData, ConditionUpdate, DamagedFacility, ImpactedLivelihood, IncidentCategory, IncidentStatus (+1 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.19
Nodes (9): LegacyLoginPayload, CrudPayload, requireCrudData(), normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput (+1 more)

### Community 36 - "utils.ts"
Cohesion: 0.05
Nodes (20): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle(), FieldInput(), HoverCardContent() (+12 more)

### Community 37 - "incident-report.tsx"
Cohesion: 0.21
Nodes (12): KejadianPage(), defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters (+4 more)

### Community 38 - "custom-marker-management.tsx"
Cohesion: 0.10
Nodes (21): CustomMarkerTypeList(), CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+13 more)

### Community 39 - "use-list-query.ts"
Cohesion: 0.32
Nodes (7): ListLimit, ListResponseMeta, CustomMarkersListProps, PersistedEntityListState, emptyMeta, LIST_LIMIT_OPTIONS, UseListQueryOptions

### Community 40 - "item.tsx"
Cohesion: 0.18
Nodes (12): Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader(), ItemMedia() (+4 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.30
Nodes (10): KejadianPublicPage(), defaultFilters(), DUMAI_DISTRICTS, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass() (+2 more)

### Community 43 - "production-gates-11f.test.mjs"
Cohesion: 0.25
Nodes (6): FACILITY_CATEGORIES, FACILITY_DAMAGE_LEVELS, FACILITY_OPERATIONAL_STATUSES, IMPACT_RECOVERY_STATUSES, LIVELIHOOD_CATEGORIES, LIVELIHOOD_IMPACT_LEVELS

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): autoprefixer, next, dependencies, autoprefixer, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "INCIDENT_STATUS_LABELS"
Cohesion: 0.29
Nodes (4): DashboardOverview(), DashboardOverviewProps, INCIDENT_CATEGORY_LABELS, INCIDENT_STATUS_LABELS

### Community 46 - "UserRole"
Cohesion: 0.67
Nodes (3): DashboardPageShellProps, ReportFormData, UserRole

### Community 49 - "CustomMarker"
Cohesion: 0.18
Nodes (6): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), CustomMarker, CustomMarkerStatus

### Community 51 - "custom-markers-list.tsx"
Cohesion: 0.27
Nodes (10): CustomMarkersList(), formatCoordinate(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead() (+2 more)

### Community 53 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 58 - "input-group.tsx"
Cohesion: 0.28
Nodes (8): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea()

### Community 60 - "Entity Form Alignment"
Cohesion: 0.29
Nodes (6): API Notes, Cross-Check Summary, Dashboard vs Management, Entity Form Alignment, Shared Rules, SQL Migration

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 64 - "CustomMarkerType"
Cohesion: 0.12
Nodes (18): asBoolean(), asObject(), ATTRIBUTE_TYPES, CustomMarkerTypeRepository, CustomMarkerTypeService, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType() (+10 more)

### Community 66 - "incident-impact-summary.tsx"
Cohesion: 0.29
Nodes (8): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), getIncidentImpactData(), getIncidentImpactSummary(), records()

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 71 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 72 - "dashboard/page.tsx"
Cohesion: 0.18
Nodes (10): detailStatusClass(), DisasterMap, EntityDetailPanel(), DefaultSessionIndicator(), Alert(), AlertDescription(), AlertTitle(), alertVariants (+2 more)

### Community 125 - "sidebar-panel.tsx"
Cohesion: 0.39
Nodes (8): formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon(), SidebarPanel(), SEVERITY_LABELS

## Knowledge Gaps
- **283 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+278 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `user-management.tsx`, `incident-detail-view.tsx`, `disaster-map.tsx`, `hooks/use-toast.ts`, `custom-marker-type-form.tsx`, `field.tsx`, `report-form.tsx`, `react`, `entity-management-page.tsx`, `incident-detail.tsx`, `menubar.tsx`, `navbar.tsx`, `context-menu.tsx`, `useAuth`, `EntityFactory.ts`, `utils.ts`, `incident-report.tsx`, `custom-marker-management.tsx`, `item.tsx`, `incident-list-page.tsx`, `custom-markers-list.tsx`, `empty.tsx`, `input-group.tsx`, `incident-impact-summary.tsx`, `dashboard/page.tsx`, `sidebar-panel.tsx`?**
  _High betweenness centrality (0.351) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `cmdk`, `devDependencies`, `react`, `class-variance-authority`, `clsx`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`?**
  _High betweenness centrality (0.174) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `utils.ts`, `cn`, `custom-marker-management.tsx`, `hooks/use-toast.ts`, `dependencies`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _283 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05578947368421053 - nodes in this community are weakly interconnected._
- **Should `custom-marker-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0851063829787234 - nodes in this community are weakly interconnected._
- **Should `incident-detail-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08658536585365853 - nodes in this community are weakly interconnected._