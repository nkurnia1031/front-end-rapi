# Graph Report - front-end  (2026-09-02)

## Corpus Check
- 161 files · ~110,836 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1553 nodes · 3848 edges · 127 communities (74 shown, 53 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.58)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d0d666ed`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-type-form.tsx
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
- report-form.tsx
- ApiRepository
- incident-detail.tsx
- menubar.tsx
- dropdown-menu.tsx
- context-menu.tsx
- PhotoApi.ts
- Need
- useAuth
- navbar.tsx
- dashboard/page.tsx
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
- dashboard-page-shell.tsx
- popover.tsx
- LogApi.ts
- custom-marker-validation.ts
- IncidentReportExportApi.ts
- hover-card.tsx
- auth-guard.tsx
- clsx
- empty.tsx
- Konfigurasi Authentication Aktual
- chart.tsx
- input-group.tsx
- pagination.tsx
- Entity Form Alignment
- toggle-group.tsx
- proxy.ts
- form-fields.tsx
- CustomMarkerType
- incident-impact-summary.tsx
- User Management Integration Notes
- lucide-react
- getAuthService
- alert.tsx
- date-fns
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
- sidebar-panel.tsx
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
- `KejadianPublicPage()` --calls--> `useAuth()`  [EXTRACTED]
  app/kejadian/page.tsx → hooks/use-auth.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `IncidentDetailViewProps` --references--> `Incident`  [EXTRACTED]
  components/incident-detail-view.tsx → types/entities.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (127 total, 53 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.05
Nodes (70): getLogService(), activityLogFilters, activityLogFormFields, activityLogPartial(), ActivityLogsManagement(), asBoolean(), asNumber(), asString() (+62 more)

### Community 1 - "custom-marker-type-form.tsx"
Cohesion: 0.14
Nodes (24): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), COLOR_PRESETS, EMOJI_PRESETS, Badge(), badgeVariants, Card() (+16 more)

### Community 2 - "entity-management-page.tsx"
Cohesion: 0.06
Nodes (58): ListLimit, ListResponseMeta, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text() (+50 more)

### Community 3 - "operations-overview.tsx"
Cohesion: 0.15
Nodes (14): ageHours(), Badge(), CapacityBar(), capacityPct(), emptyData, formatDateTime(), groupCount(), KpiCard() (+6 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (45): BLOOD_TYPE_LABELS, BLOOD_TYPES, CUSTOM_MARKER_ATTRIBUTE_TYPES, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES, CUSTOM_MARKER_STATUSES, CustomMarkerAttributeType, CustomMarkerIconType (+37 more)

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
Cohesion: 0.20
Nodes (19): CustomMarkerAttributeBuilderProps, asBoolean(), EvacuationPointForm(), asBoolean(), ShelterForm(), Checkbox(), Input(), Label() (+11 more)

### Community 9 - "cn"
Cohesion: 0.06
Nodes (43): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem() (+35 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.17
Nodes (19): EntityFactory, getIncidentService(), createSubmissionId(), IncidentReportPhotoInput, IncidentReportResponse, IncidentReportSubmission, submitIncidentReport(), HomePage() (+11 more)

### Community 12 - "AuthSession"
Cohesion: 0.18
Nodes (9): DashboardLayout(), DashboardLayoutProps, DashboardOverviewProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, ReportFormProps, UserManagementProps (+1 more)

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "incident-detail-view.tsx"
Cohesion: 0.18
Nodes (14): SafeIncidentImage(), distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView(), IncidentDetailViewProps, isIncidentDetailTab() (+6 more)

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

### Community 20 - "report-form.tsx"
Cohesion: 0.07
Nodes (35): DashboardPageShellProps, AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds (+27 more)

### Community 21 - "ApiRepository"
Cohesion: 0.10
Nodes (7): ActivityLogRepository, ActivityLogService, ApiRepository, BaseService, deepMerge(), ActivityLog, ActivityLogType

### Community 22 - "incident-detail.tsx"
Cohesion: 0.15
Nodes (26): getActivityLogService(), getNeedService(), getPhotoService(), getVictimService(), IncidentRelatedFormSections(), activityTypeDotColor(), activityTypeIcon(), conditionColor() (+18 more)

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
Cohesion: 0.18
Nodes (7): getNeedDistributionHistoryService(), NeedHistoryRepository, NeedRepository, NeedService, BaseEntity, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.20
Nodes (11): CustomMarkerPage(), KejadianPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides, TentangPage() (+3 more)

### Community 29 - "navbar.tsx"
Cohesion: 0.12
Nodes (19): DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem, isRouteActive(), logsItem (+11 more)

### Community 30 - "dashboard/page.tsx"
Cohesion: 0.11
Nodes (23): detailStatusClass(), DisasterMap, EntityDetailPanel(), MapControlMethods, EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon() (+15 more)

### Community 31 - "BaseApi.ts"
Cohesion: 0.11
Nodes (13): apiFetch(), ApiRequestError, appendFormValue(), BaseRepository, bffFetch(), buildBffUrl(), buildListRequestParams(), buildUrl() (+5 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.16
Nodes (19): Filters, Filters, IncidentImpactData, records(), BloodType, ConditionStatus, ConditionUpdate, DamagedFacility (+11 more)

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
Nodes (20): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+12 more)

### Community 38 - "custom-marker-management.tsx"
Cohesion: 0.18
Nodes (15): CustomMarkerTypeList(), CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+7 more)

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
Cohesion: 0.30
Nodes (10): KejadianPublicPage(), defaultFilters(), DUMAI_DISTRICTS, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass() (+2 more)

### Community 43 - "Shelter"
Cohesion: 0.24
Nodes (5): getShelterService(), ShelterRepository, ShelterService, ShelterFormProps, Shelter

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): autoprefixer, next, dependencies, autoprefixer, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip (+5 more)

### Community 45 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 46 - "Victim"
Cohesion: 0.27
Nodes (4): VictimRepository, VictimService, OperationsData, Victim

### Community 49 - "LogApi.ts"
Cohesion: 0.27
Nodes (5): ApiEnvelope, IndexApiPayload, LogRepository, LogService, SystemLog

### Community 50 - "custom-marker-validation.ts"
Cohesion: 0.30
Nodes (10): CustomMarkerAttributeBuilder(), createMarkerFormData(), CustomMarkerForm(), createTypeFormData(), CustomMarkerTypeForm(), defaultCustomMarkerAttributeValues(), hasCustomMarkerAttributeValue(), isValidCustomMarkerAttributeKey() (+2 more)

### Community 51 - "IncidentReportExportApi.ts"
Cohesion: 0.38
Nodes (8): getAuthToken(), getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 53 - "auth-guard.tsx"
Cohesion: 0.27
Nodes (6): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 57 - "chart.tsx"
Cohesion: 0.29
Nodes (8): ChartConfig, ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES, useChart()

### Community 58 - "input-group.tsx"
Cohesion: 0.28
Nodes (8): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea()

### Community 59 - "pagination.tsx"
Cohesion: 0.22
Nodes (7): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLink(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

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
Cohesion: 0.32
Nodes (5): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel()

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 71 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 72 - "alert.tsx"
Cohesion: 0.50
Nodes (4): Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 81 - "EvacuationPoint"
Cohesion: 0.22
Nodes (6): EvacuationPointRepository, EvacuationPointService, getEvacuationPointService(), EvacuationPointFormProps, MapEntitiesPanelProps, EvacuationPoint

### Community 125 - "sidebar-panel.tsx"
Cohesion: 0.20
Nodes (11): DashboardOverview(), formatDate(), formatTime(), getSeverityColor(), getSeverityTextColor(), getStatusStyle(), getTypeIcon(), SidebarPanel() (+3 more)

## Knowledge Gaps
- **281 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+276 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-type-form.tsx`, `entity-management-page.tsx`, `operations-overview.tsx`, `sidebar.tsx`, `hooks/use-toast.ts`, `utils.ts`, `incident-report-form-mutations.ts`, `incident-detail-view.tsx`, `react`, `report-form.tsx`, `incident-detail.tsx`, `menubar.tsx`, `dropdown-menu.tsx`, `context-menu.tsx`, `useAuth`, `navbar.tsx`, `dashboard/page.tsx`, `carousel.tsx`, `drawer.tsx`, `incident-report.tsx`, `custom-marker-management.tsx`, `form.tsx`, `item.tsx`, `incident-list-page.tsx`, `navigation-menu.tsx`, `popover.tsx`, `custom-marker-validation.ts`, `hover-card.tsx`, `empty.tsx`, `chart.tsx`, `input-group.tsx`, `pagination.tsx`, `toggle-group.tsx`, `form-fields.tsx`, `incident-impact-summary.tsx`, `alert.tsx`, `sidebar-panel.tsx`?**
  _High betweenness centrality (0.359) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `cmdk`, `class-variance-authority`, `devDependencies`, `react`, `clsx`, `lucide-react`, `date-fns`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `@types/leaflet`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `custom-marker-management.tsx`, `form.tsx`, `hooks/use-toast.ts`, `dependencies`, `chart.tsx`, `toggle-group.tsx`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _281 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `custom-marker-type-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14204545454545456 - nodes in this community are weakly interconnected._
- **Should `entity-management-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.055900621118012424 - nodes in this community are weakly interconnected._