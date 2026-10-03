# Graph Report - front-end  (2026-09-03)

## Corpus Check
- 168 files · ~117,493 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1656 nodes · 4131 edges · 123 communities (72 shown, 51 thin omitted)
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
- cn
- disaster-map.tsx
- hooks/use-toast.ts
- custom-marker-type-form.tsx
- utils.ts
- devDependencies
- incident-report-form-mutations.ts
- ActivityLog
- Member
- route.ts
- map-entities-panel.tsx
- react
- compilerOptions
- report-form.tsx
- incident-impact-summary.tsx
- entity-management-page.tsx
- ApiRepository
- incident-detail.tsx
- Shelter
- navbar.tsx
- dropdown-menu.tsx
- PhotoApi.ts
- Need
- useAuth
- LogApi.ts
- context-menu.tsx
- BaseApi.ts
- components.json
- EntityFactory.ts
- incident-report.tsx
- UserApi.ts
- EvacuationPoint
- Incident
- custom-marker-management.tsx
- BaseRepository
- incident-contract.test.mjs
- Entity Management Standard
- incident-list-page.tsx
- dashboard-page-shell.tsx
- dependencies
- field.tsx
- dashboard/page.tsx
- class-variance-authority
- navigation-menu.tsx
- CustomMarker
- custom-markers-list.tsx
- sidebar-panel.tsx
- autoprefixer
- auth-guard.tsx
- empty.tsx
- Konfigurasi Authentication Aktual
- input-group.tsx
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
- IncidentReportExportApi.ts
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
- cmdk
- button-group.tsx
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
- `KejadianPublicPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/kejadian/page.tsx → hooks/use-auth.ts
- `DashboardLayoutProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-layout.tsx → types/entities.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `EvacuationPointFormProps` --references--> `EvacuationPoint`  [EXTRACTED]
  components/evacuation-point-form.tsx → types/entities.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts

## Import Cycles
- None detected.

## Communities (123 total, 51 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.05
Nodes (70): getLogService(), activityLogFilters, activityLogFormFields, activityLogPartial(), ActivityLogsManagement(), asBoolean(), asNumber(), asString() (+62 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.10
Nodes (31): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), CustomMarkerTypeList(), Badge(), badgeVariants, Card(), CardAction() (+23 more)

### Community 2 - "user-management.tsx"
Cohesion: 0.17
Nodes (20): getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text(), getUserService(), EntityFormField (+12 more)

### Community 3 - "incident-detail-view.tsx"
Cohesion: 0.10
Nodes (27): getEvacuationPointService(), getNeedDistributionHistoryService(), getShelterService(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView() (+19 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (46): BLOOD_TYPE_LABELS, BLOOD_TYPES, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPE_LABELS, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES, CUSTOM_MARKER_STATUSES, EvacuationPointAccessibility (+38 more)

### Community 5 - "cn"
Cohesion: 0.04
Nodes (79): StatTile(), KpiCard(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink() (+71 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.14
Nodes (34): applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup(), buildShelterPopup(), buildTrackingUnitPopup(), createCustomMarkerIcon() (+26 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "custom-marker-type-form.tsx"
Cohesion: 0.11
Nodes (36): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm(), COLOR_PRESETS, createTypeFormData(), CustomMarkerTypeForm(), EMOJI_PRESETS (+28 more)

### Community 9 - "utils.ts"
Cohesion: 0.05
Nodes (20): AccordionContent(), AccordionItem(), AccordionTrigger(), FieldInput(), HoverCardContent(), InputOTP(), InputOTPGroup(), InputOTPSlot() (+12 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.16
Nodes (28): getActivityLogService(), EntityFactory, getIncidentService(), createSubmissionId(), deriveServerIncidentId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport() (+20 more)

### Community 12 - "ActivityLog"
Cohesion: 0.28
Nodes (4): ActivityLogRepository, ActivityLogService, ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.06
Nodes (24): AuthService, decodeJwtPayload(), LegacyLoginPayload, LoginPayload, normalizeLoginPayload(), getLoginApiPath(), getMemberService(), MemberRepository (+16 more)

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "map-entities-panel.tsx"
Cohesion: 0.14
Nodes (17): EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon(), MapEntitiesPanel(), MobilePanelState, ScrollArea(), ScrollBar() (+9 more)

### Community 16 - "react"
Cohesion: 0.07
Nodes (38): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+30 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "report-form.tsx"
Cohesion: 0.07
Nodes (30): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds, NeedDraft (+22 more)

### Community 19 - "incident-impact-summary.tsx"
Cohesion: 0.20
Nodes (11): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), IncidentImpactData, records(), ConditionUpdate (+3 more)

### Community 20 - "entity-management-page.tsx"
Cohesion: 0.15
Nodes (18): DateRangeDraft, dateRangeIsComplete(), defaultFormState(), emptyDateRange(), EntityColumn, EntityFilterConfig, EntityFormValue, EntityManagementPage() (+10 more)

### Community 21 - "ApiRepository"
Cohesion: 0.11
Nodes (6): ApiRepository, BaseService, IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.16
Nodes (20): activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle(), getStatusStyle() (+12 more)

### Community 23 - "Shelter"
Cohesion: 0.23
Nodes (6): ShelterRepository, ShelterService, DisasterMapProps, BaseEntity, Shelter, TrackingUnit

### Community 24 - "navbar.tsx"
Cohesion: 0.10
Nodes (22): DashboardLayout(), DashboardLayoutProps, DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem (+14 more)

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
Cohesion: 0.19
Nodes (12): CustomMarkerPage(), AnggotaPage(), KejadianPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides (+4 more)

### Community 29 - "LogApi.ts"
Cohesion: 0.27
Nodes (5): ApiEnvelope, IndexApiPayload, LogRepository, LogService, SystemLog

### Community 30 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 31 - "BaseApi.ts"
Cohesion: 0.18
Nodes (13): apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildListRequestParams(), buildUrl(), normalizeListMeta() (+5 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.22
Nodes (11): DashboardPageShellProps, BloodType, ConditionStatus, Gender, MaritalStatus, MemberAvailability, MemberSpecialSkill, NeedCategory (+3 more)

### Community 34 - "incident-report.tsx"
Cohesion: 0.24
Nodes (11): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+3 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.19
Nodes (9): CrudPayload, ListQueryParams, ListResult, normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput (+1 more)

### Community 36 - "EvacuationPoint"
Cohesion: 0.27
Nodes (4): EvacuationPointRepository, EvacuationPointService, MapEntitiesPanelProps, EvacuationPoint

### Community 37 - "Incident"
Cohesion: 0.20
Nodes (5): IncidentRepository, IncidentService, IncidentReportResponseData, IncidentDetailViewProps, Incident

### Community 38 - "custom-marker-management.tsx"
Cohesion: 0.12
Nodes (21): CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+13 more)

### Community 40 - "incident-contract.test.mjs"
Cohesion: 0.26
Nodes (11): aggregateIncidentVictims(), DEFAULT_INCIDENT_LOCATION, DEFAULT_INCIDENT_VICTIMS_SUMMARY, incidentCountFromInput(), incidentLocationFromInput(), incidentVictimsSummaryFromInput(), IncidentVictimTotals, normalizeIncident() (+3 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.22
Nodes (15): KejadianPublicPage(), defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass() (+7 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): clsx, next, dependencies, clsx, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "field.tsx"
Cohesion: 0.18
Nodes (11): Field(), FieldContent(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel(), FieldLegend(), FieldSeparator() (+3 more)

### Community 46 - "dashboard/page.tsx"
Cohesion: 0.19
Nodes (12): createEntityDraftId(), getTrackingLive(), detailStatusClass(), DisasterMap, EntityDetailPanel(), formatTrackingTime(), HomePage(), CustomMarkerManagement() (+4 more)

### Community 48 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 49 - "CustomMarker"
Cohesion: 0.18
Nodes (6): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), CustomMarker, CustomMarkerStatus

### Community 50 - "custom-markers-list.tsx"
Cohesion: 0.17
Nodes (17): ListLimit, ListResponseMeta, CustomMarkersList(), CustomMarkersListProps, formatCoordinate(), PersistedEntityListState, Table(), TableBody() (+9 more)

### Community 51 - "sidebar-panel.tsx"
Cohesion: 0.39
Nodes (8): formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon(), SidebarPanel(), INCIDENT_CATEGORY_LABELS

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

### Community 61 - "tracking-dashboard.tsx"
Cohesion: 0.07
Nodes (47): deepMerge(), requireCrudData(), createTrackingAssignment(), createTrackingDispatch(), createTrackingUnit(), getTrackingAssignments(), getTrackingDispatches(), getTrackingPositions() (+39 more)

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 63 - "tracking-contract.test.mjs"
Cohesion: 0.10
Nodes (19): apiEnv, apiEnvPhp, apiRoot, config, dashboardPage, dispatchController, entities, env (+11 more)

### Community 64 - "CustomMarkerType"
Cohesion: 0.12
Nodes (18): asBoolean(), asObject(), ATTRIBUTE_TYPES, CustomMarkerTypeRepository, CustomMarkerTypeService, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType() (+10 more)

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

### Community 73 - "IncidentReportExportApi.ts"
Cohesion: 0.38
Nodes (8): getAuthToken(), getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 125 - "button-group.tsx"
Cohesion: 0.50
Nodes (4): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants

## Knowledge Gaps
- **310 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+305 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **51 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `user-management.tsx`, `incident-detail-view.tsx`, `hooks/use-toast.ts`, `custom-marker-type-form.tsx`, `utils.ts`, `incident-report-form-mutations.ts`, `map-entities-panel.tsx`, `react`, `report-form.tsx`, `incident-impact-summary.tsx`, `entity-management-page.tsx`, `incident-detail.tsx`, `navbar.tsx`, `dropdown-menu.tsx`, `useAuth`, `context-menu.tsx`, `incident-report.tsx`, `custom-marker-management.tsx`, `incident-list-page.tsx`, `field.tsx`, `dashboard/page.tsx`, `navigation-menu.tsx`, `custom-markers-list.tsx`, `sidebar-panel.tsx`, `empty.tsx`, `input-group.tsx`, `tracking-dashboard.tsx`, `drawer.tsx`, `default-session-indicator.tsx`, `button-group.tsx`?**
  _High betweenness centrality (0.348) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `cn`, `custom-marker-management.tsx`, `hooks/use-toast.ts`, `utils.ts`, `dependencies`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `devDependencies`, `react`, `class-variance-authority`, `autoprefixer`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`, `cmdk`, `@types/leaflet`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _310 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `custom-marker-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09872241579558652 - nodes in this community are weakly interconnected._
- **Should `incident-detail-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09672830725462304 - nodes in this community are weakly interconnected._