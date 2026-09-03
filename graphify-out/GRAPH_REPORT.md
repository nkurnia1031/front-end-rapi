# Graph Report - front-end  (2026-09-03)

## Corpus Check
- 168 files · ~117,412 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1650 nodes · 4125 edges · 129 communities (77 shown, 52 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b9661aba`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-preview.tsx
- user-management.tsx
- operations-overview.tsx
- entities.ts
- sidebar.tsx
- disaster-map.tsx
- hooks/use-toast.ts
- custom-marker-type-form.tsx
- cn
- devDependencies
- incident-report-form-mutations.ts
- ActivityLog
- Member
- route.ts
- map-entities-panel.tsx
- react
- compilerOptions
- report-form.tsx
- AuthService.ts
- entity-management-page.tsx
- BaseService
- incident-detail.tsx
- menubar.tsx
- navbar.tsx
- dropdown-menu.tsx
- PhotoApi.ts
- Need
- useAuth
- CustomMarkerApi.ts
- context-menu.tsx
- BaseApi.ts
- components.json
- EntityFactory.ts
- carousel.tsx
- UserApi.ts
- form-fields.tsx
- Incident
- utils.ts
- ApiRepository
- item.tsx
- Entity Management Standard
- IncidentCategory
- dashboard-page-shell.tsx
- dependencies
- incident-detail-view.tsx
- dashboard/page.tsx
- class-variance-authority
- navigation-menu.tsx
- CustomMarker
- custom-markers-list.tsx
- custom-marker-validation.ts
- chart.tsx
- auth-guard.tsx
- clsx
- empty.tsx
- Konfigurasi Authentication Aktual
- toggle-group.tsx
- input-group.tsx
- popover.tsx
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
- UserRole
- embla-carousel-react
- eslint.config.mjs
- @hookform/resolvers
- input-otp
- use-list-query.ts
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
- production-gates-11f.test.mjs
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
- `IncidentDetailViewProps` --references--> `Incident`  [EXTRACTED]
  components/incident-detail-view.tsx → types/entities.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts

## Import Cycles
- None detected.

## Communities (129 total, 52 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.05
Nodes (69): getLogService(), activityLogFilters, activityLogFormFields, activityLogPartial(), ActivityLogsManagement(), asBoolean(), asNumber(), asString() (+61 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.12
Nodes (26): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), CustomMarkerTypeList(), CustomMarkerTypePreview(), Badge(), badgeVariants, Card() (+18 more)

### Community 2 - "user-management.tsx"
Cohesion: 0.17
Nodes (20): getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text(), getUserService(), EntityFormField (+12 more)

### Community 3 - "operations-overview.tsx"
Cohesion: 0.13
Nodes (16): ageHours(), Badge(), CapacityBar(), capacityPct(), emptyData, formatDateTime(), groupCount(), KpiCard() (+8 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (39): BLOOD_TYPE_LABELS, BLOOD_TYPES, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES, CUSTOM_MARKER_STATUSES, EvacuationPointAccessibility, EvacuationPointCapacity (+31 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.10
Nodes (41): applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup(), buildShelterPopup(), buildTrackingUnitPopup(), createCustomMarkerIcon() (+33 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "custom-marker-type-form.tsx"
Cohesion: 0.18
Nodes (22): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, COLOR_PRESETS, EMOJI_PRESETS, asBoolean(), EvacuationPointForm(), asBoolean(), ShelterForm() (+14 more)

### Community 9 - "cn"
Cohesion: 0.05
Nodes (49): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem() (+41 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.16
Nodes (26): getActivityLogService(), getIncidentService(), createSubmissionId(), deriveServerIncidentId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), getNeedService() (+18 more)

### Community 12 - "ActivityLog"
Cohesion: 0.30
Nodes (4): ActivityLogRepository, ActivityLogService, ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.14
Nodes (8): getMemberService(), MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "map-entities-panel.tsx"
Cohesion: 0.15
Nodes (16): EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon(), MapEntitiesPanel(), MobilePanelState, ScrollArea(), ScrollBar() (+8 more)

### Community 16 - "react"
Cohesion: 0.09
Nodes (22): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext, FormItemContextValue, FormLabel() (+14 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "report-form.tsx"
Cohesion: 0.07
Nodes (34): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds, NeedDraft (+26 more)

### Community 19 - "AuthService.ts"
Cohesion: 0.14
Nodes (6): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), normalizeUserRole()

### Community 20 - "entity-management-page.tsx"
Cohesion: 0.14
Nodes (20): CustomMarkerManagement(), DateRangeDraft, dateRangeIsComplete(), defaultFormState(), emptyDateRange(), EntityColumn, EntityFilterConfig, EntityFormValue (+12 more)

### Community 21 - "BaseService"
Cohesion: 0.16
Nodes (5): BaseService, IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.17
Nodes (19): activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle(), getStatusStyle() (+11 more)

### Community 23 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 24 - "navbar.tsx"
Cohesion: 0.10
Nodes (22): DashboardLayout(), DashboardLayoutProps, DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem (+14 more)

### Community 25 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.19
Nodes (10): getApiBaseUrl(), getAuthToken(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps (+2 more)

### Community 27 - "Need"
Cohesion: 0.18
Nodes (7): getNeedDistributionHistoryService(), NeedHistoryRepository, NeedRepository, NeedService, OperationsData, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.21
Nodes (11): CustomMarkerPage(), AnggotaPage(), KejadianPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides (+3 more)

### Community 29 - "CustomMarkerApi.ts"
Cohesion: 0.19
Nodes (8): ApiEnvelope, IndexApiPayload, ListQueryParams, ListResult, numberOrZero(), LogRepository, LogService, SystemLog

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
Cohesion: 0.20
Nodes (12): createEntityDraftId(), EntityFactory, createNeed(), BloodType, ConditionStatus, Gender, MaritalStatus, MemberAvailability (+4 more)

### Community 34 - "carousel.tsx"
Cohesion: 0.20
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.19
Nodes (8): LegacyLoginPayload, CrudPayload, normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput, User

### Community 37 - "Incident"
Cohesion: 0.05
Nodes (53): IncidentRepository, IncidentService, IncidentReportResponseData, KejadianPublicPage(), DashboardOverview(), DashboardOverviewProps, EntityManagementPageProps, IncidentDetailProps (+45 more)

### Community 38 - "utils.ts"
Cohesion: 0.20
Nodes (13): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay() (+5 more)

### Community 39 - "ApiRepository"
Cohesion: 0.12
Nodes (3): ApiRepository, BaseRepository, deepMerge()

### Community 40 - "item.tsx"
Cohesion: 0.18
Nodes (12): Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader(), ItemMedia() (+4 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "IncidentCategory"
Cohesion: 0.33
Nodes (9): Filters, Filters, IncidentImpactData, ConditionUpdate, DamagedFacility, ImpactedLivelihood, IncidentCategory, IncidentStatus (+1 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): autoprefixer, next, dependencies, autoprefixer, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "incident-detail-view.tsx"
Cohesion: 0.18
Nodes (13): getEvacuationPointService(), SafeIncidentImage(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView(), IncidentDetailViewProps (+5 more)

### Community 46 - "dashboard/page.tsx"
Cohesion: 0.17
Nodes (12): getShelterService(), getTrackingLive(), detailStatusClass(), DisasterMap, EntityDetailPanel(), formatTrackingTime(), HomePage(), isTrackingEnabled() (+4 more)

### Community 48 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 49 - "CustomMarker"
Cohesion: 0.19
Nodes (5): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), CustomMarker, CustomMarkerStatus

### Community 50 - "custom-markers-list.tsx"
Cohesion: 0.27
Nodes (10): CustomMarkersList(), formatCoordinate(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead() (+2 more)

### Community 51 - "custom-marker-validation.ts"
Cohesion: 0.35
Nodes (9): createMarkerFormData(), CustomMarkerForm(), createTypeFormData(), CustomMarkerTypeForm(), defaultCustomMarkerAttributeValues(), hasCustomMarkerAttributeValue(), isValidCustomMarkerAttributeKey(), normalizeCustomMarkerAttributes() (+1 more)

### Community 52 - "chart.tsx"
Cohesion: 0.25
Nodes (9): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+1 more)

### Community 53 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 57 - "toggle-group.tsx"
Cohesion: 0.43
Nodes (5): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 58 - "input-group.tsx"
Cohesion: 0.28
Nodes (8): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea()

### Community 60 - "Entity Form Alignment"
Cohesion: 0.29
Nodes (6): API Notes, Cross-Check Summary, Dashboard vs Management, Entity Form Alignment, Shared Rules, SQL Migration

### Community 61 - "tracking-dashboard.tsx"
Cohesion: 0.09
Nodes (44): requireCrudData(), createTrackingAssignment(), createTrackingDispatch(), createTrackingUnit(), getTrackingAssignments(), getTrackingDispatches(), getTrackingPositions(), getTrackingSosAlerts() (+36 more)

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 63 - "tracking-contract.test.mjs"
Cohesion: 0.14
Nodes (13): apiEnv, apiRoot, config, dashboardPage, dispatchController, entities, env, liveController (+5 more)

### Community 64 - "CustomMarkerType"
Cohesion: 0.06
Nodes (30): asBoolean(), asObject(), ATTRIBUTE_TYPES, CustomMarkerTypeRepository, CustomMarkerTypeService, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType() (+22 more)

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
Cohesion: 0.42
Nodes (7): getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 76 - "UserRole"
Cohesion: 0.67
Nodes (3): DashboardPageShellProps, ReportFormData, UserRole

### Community 81 - "use-list-query.ts"
Cohesion: 0.32
Nodes (7): ListLimit, ListResponseMeta, CustomMarkersListProps, PersistedEntityListState, emptyMeta, LIST_LIMIT_OPTIONS, UseListQueryOptions

### Community 116 - "production-gates-11f.test.mjs"
Cohesion: 0.25
Nodes (6): FACILITY_CATEGORIES, FACILITY_DAMAGE_LEVELS, FACILITY_OPERATIONAL_STATUSES, IMPACT_RECOVERY_STATUSES, LIVELIHOOD_CATEGORIES, LIVELIHOOD_IMPACT_LEVELS

### Community 125 - "button-group.tsx"
Cohesion: 0.50
Nodes (4): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants

## Knowledge Gaps
- **304 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+299 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `user-management.tsx`, `operations-overview.tsx`, `sidebar.tsx`, `disaster-map.tsx`, `hooks/use-toast.ts`, `custom-marker-type-form.tsx`, `map-entities-panel.tsx`, `react`, `report-form.tsx`, `entity-management-page.tsx`, `incident-detail.tsx`, `menubar.tsx`, `navbar.tsx`, `dropdown-menu.tsx`, `useAuth`, `context-menu.tsx`, `carousel.tsx`, `form-fields.tsx`, `Incident`, `utils.ts`, `item.tsx`, `incident-detail-view.tsx`, `dashboard/page.tsx`, `navigation-menu.tsx`, `custom-markers-list.tsx`, `custom-marker-validation.ts`, `chart.tsx`, `empty.tsx`, `toggle-group.tsx`, `input-group.tsx`, `popover.tsx`, `tracking-dashboard.tsx`, `drawer.tsx`, `default-session-indicator.tsx`, `button-group.tsx`?**
  _High betweenness centrality (0.359) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `utils.ts`, `hooks/use-toast.ts`, `dependencies`, `chart.tsx`, `toggle-group.tsx`?**
  _High betweenness centrality (0.174) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `devDependencies`, `react`, `class-variance-authority`, `clsx`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`, `cmdk`, `@types/leaflet`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _304 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05333333333333334 - nodes in this community are weakly interconnected._
- **Should `custom-marker-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1226890756302521 - nodes in this community are weakly interconnected._
- **Should `operations-overview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._