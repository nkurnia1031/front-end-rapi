# Graph Report - front-end  (2026-09-03)

## Corpus Check
- 168 files · ~117,364 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1648 nodes · 4123 edges · 128 communities (74 shown, 54 thin omitted)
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
- dashboard/page.tsx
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
- map-entities-panel.tsx
- react
- compilerOptions
- Incident
- AuthService.ts
- entity-management-page.tsx
- Victim
- incident-detail.tsx
- menubar.tsx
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
- carousel.tsx
- User
- form-fields.tsx
- incident-report.tsx
- custom-marker-management.tsx
- ApiRepository
- item.tsx
- Entity Management Standard
- incident-list-page.tsx
- dashboard-page-shell.tsx
- dependencies
- BaseService
- form.tsx
- class-variance-authority
- navigation-menu.tsx
- CustomMarker
- CustomMarkerTypeApi.ts
- custom-marker-validation.ts
- pagination.tsx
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
- incident-impact-summary.tsx
- User Management Integration Notes
- lucide-react
- getAuthService
- default-session-indicator.tsx
- hover-card.tsx
- UserRole
- embla-carousel-react
- eslint.config.mjs
- @hookform/resolvers
- input-otp
- autoprefixer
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
- command.tsx
- vaul
- @vercel/analytics
- zod
- postcss.config.mjs
- leaflet
- cmdk
- AuthSession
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
- `CustomMarkerTypePreviewProps` --references--> `CustomMarkerType`  [EXTRACTED]
  components/custom-marker-type-preview.tsx → types/entities.ts
- `DashboardLayoutProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-layout.tsx → types/entities.ts
- `buildIncidentPopup()` --indirect_call--> `getImpactItemLabel()`  [INFERRED]
  components/disaster-map.tsx → lib/incident-impact.ts
- `IncidentDetailViewProps` --references--> `Incident`  [EXTRACTED]
  components/incident-detail-view.tsx → types/entities.ts

## Import Cycles
- None detected.

## Communities (128 total, 54 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.06
Nodes (66): getLogService(), activityLogFilters, activityLogFormFields, activityLogPartial(), ActivityLogsManagement(), asBoolean(), asNumber(), asString() (+58 more)

### Community 1 - "custom-marker-preview.tsx"
Cohesion: 0.17
Nodes (20): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), CustomMarkerTypeList(), CustomMarkerTypePreview(), CustomMarkerTypePreviewProps, Badge(), badgeVariants (+12 more)

### Community 2 - "user-management.tsx"
Cohesion: 0.15
Nodes (21): getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers(), text(), getUserService(), UserCreateInput (+13 more)

### Community 3 - "dashboard/page.tsx"
Cohesion: 0.07
Nodes (39): getEvacuationPointService(), getShelterService(), getTrackingLive(), detailStatusClass(), DisasterMap, EntityDetailPanel(), formatTrackingTime(), HomePage() (+31 more)

### Community 4 - "entities.ts"
Cohesion: 0.04
Nodes (76): AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), IncidentFormRelatedIds, NeedDraft, PhotoInput, REPORT_SECTIONS (+68 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.06
Nodes (38): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+30 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.07
Nodes (46): EvacuationPointRepository, EvacuationPointService, ShelterRepository, ShelterService, applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup() (+38 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.08
Nodes (38): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+30 more)

### Community 8 - "utils.ts"
Cohesion: 0.18
Nodes (22): CustomMarkerAttributeBuilder(), CustomMarkerAttributeBuilderProps, COLOR_PRESETS, EMOJI_PRESETS, asBoolean(), EvacuationPointForm(), asBoolean(), ShelterForm() (+14 more)

### Community 9 - "cn"
Cohesion: 0.06
Nodes (39): AccordionContent(), AccordionItem(), AccordionTrigger(), Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem() (+31 more)

### Community 10 - "devDependencies"
Cohesion: 0.06
Nodes (31): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss (+23 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.23
Nodes (17): getIncidentService(), createSubmissionId(), deriveServerIncidentId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), IncidentsManagement(), AsyncTask (+9 more)

### Community 12 - "ActivityLog"
Cohesion: 0.25
Nodes (5): ActivityLogRepository, ActivityLogService, createActivityLog(), ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.15
Nodes (8): CrudPayload, MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "map-entities-panel.tsx"
Cohesion: 0.15
Nodes (16): EntityType, getSeverityColor(), getStatusStyle(), getTypeIcon(), MapEntitiesPanel(), MobilePanelState, ScrollArea(), ScrollBar() (+8 more)

### Community 16 - "react"
Cohesion: 0.10
Nodes (21): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+13 more)

### Community 17 - "compilerOptions"
Cohesion: 0.07
Nodes (27): dom, dom.iterable, esnext, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts (+19 more)

### Community 18 - "Incident"
Cohesion: 0.22
Nodes (5): IncidentRepository, IncidentService, IncidentReportResponseData, normalizeIncident(), Incident

### Community 19 - "AuthService.ts"
Cohesion: 0.13
Nodes (8): AuthService, decodeJwtPayload(), LoginPayload, normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), normalizeUserRole()

### Community 20 - "entity-management-page.tsx"
Cohesion: 0.08
Nodes (36): ListLimit, ListResponseMeta, CustomMarkersList(), CustomMarkersListProps, formatCoordinate(), DateRangeDraft, dateRangeIsComplete(), defaultFormState() (+28 more)

### Community 21 - "Victim"
Cohesion: 0.27
Nodes (4): IncidentReportSubmission, VictimRepository, VictimService, Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.13
Nodes (31): getActivityLogService(), getNeedService(), getPhotoService(), getVictimService(), IncidentRelatedFormSections(), readRelatedArray(), syncIncidentRelatedData(), activityTypeDotColor() (+23 more)

### Community 23 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 24 - "navbar.tsx"
Cohesion: 0.11
Nodes (21): DashboardLayout(), DashboardLayoutProps, DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem (+13 more)

### Community 25 - "dropdown-menu.tsx"
Cohesion: 0.13
Nodes (15): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.20
Nodes (9): getApiBaseUrl(), getIncidentMediaBlob(), normalizePhotoUrl(), PhotoRepository, PhotoService, ProtectedIncidentVideo(), ProtectedIncidentVideoProps, VideoState (+1 more)

### Community 27 - "Need"
Cohesion: 0.18
Nodes (7): getNeedDistributionHistoryService(), NeedHistoryRepository, NeedRepository, NeedService, OperationsData, Need, NeedDistributionHistory

### Community 28 - "useAuth"
Cohesion: 0.21
Nodes (11): CustomMarkerPage(), AnggotaPage(), KejadianPage(), DashboardLayout(), RootPage(), ProfilPage(), docs, technicalGuides (+3 more)

### Community 29 - "LogApi.ts"
Cohesion: 0.21
Nodes (7): ApiEnvelope, IndexApiPayload, ListQueryParams, ListResult, LogRepository, LogService, SystemLog

### Community 30 - "context-menu.tsx"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 31 - "BaseApi.ts"
Cohesion: 0.16
Nodes (18): apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), getAuthToken(), getBffBaseUrl() (+10 more)

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.16
Nodes (15): createEntityDraftId(), EntityFactory, createNeed(), createPhoto(), createShelter(), createVictim(), BloodType, ConditionStatus (+7 more)

### Community 34 - "carousel.tsx"
Cohesion: 0.20
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 35 - "User"
Cohesion: 0.24
Nodes (5): LegacyLoginPayload, normalizeUserInput(), UserRepository, UserService, User

### Community 37 - "incident-report.tsx"
Cohesion: 0.15
Nodes (19): defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), readInitialFilters(), StoredReportFilters, todayString() (+11 more)

### Community 38 - "custom-marker-management.tsx"
Cohesion: 0.17
Nodes (16): CustomMarkerManagement(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+8 more)

### Community 40 - "item.tsx"
Cohesion: 0.13
Nodes (17): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Item(), ItemActions(), ItemContent(), ItemDescription() (+9 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.22
Nodes (15): KejadianPublicPage(), defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass() (+7 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): next, dependencies, next, @radix-ui/react-label, @radix-ui/react-popover, @radix-ui/react-tooltip, react-resizable-panels, @types/leaflet (+5 more)

### Community 45 - "BaseService"
Cohesion: 0.15
Nodes (4): BaseService, buildListRequestParams(), deepMerge(), normalizeListMeta()

### Community 46 - "form.tsx"
Cohesion: 0.23
Nodes (10): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext, FormItemContextValue, FormLabel() (+2 more)

### Community 48 - "navigation-menu.tsx"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 49 - "CustomMarker"
Cohesion: 0.17
Nodes (7): CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), CustomMarkerFormProps, CustomMarker, CustomMarkerStatus

### Community 50 - "CustomMarkerTypeApi.ts"
Cohesion: 0.33
Nodes (10): asBoolean(), asObject(), ATTRIBUTE_TYPES, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType(), SHAPES, CustomMarkerAttributeType (+2 more)

### Community 51 - "custom-marker-validation.ts"
Cohesion: 0.35
Nodes (9): createMarkerFormData(), CustomMarkerForm(), createTypeFormData(), CustomMarkerTypeForm(), defaultCustomMarkerAttributeValues(), hasCustomMarkerAttributeValue(), isValidCustomMarkerAttributeKey(), normalizeCustomMarkerAttributes() (+1 more)

### Community 52 - "pagination.tsx"
Cohesion: 0.25
Nodes (6): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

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
Cohesion: 0.08
Nodes (46): requireCrudData(), createTrackingAssignment(), createTrackingDispatch(), createTrackingUnit(), getTrackingAssignments(), getTrackingDispatches(), getTrackingPositions(), getTrackingSosAlerts() (+38 more)

### Community 62 - "proxy.ts"
Cohesion: 0.47
Nodes (5): config, isPublicRoute(), isStaticAsset(), proxy(), PUBLIC_ROUTES

### Community 63 - "tracking-contract.test.mjs"
Cohesion: 0.17
Nodes (11): apiRoot, config, dashboardPage, entities, env, liveController, migration, positionController (+3 more)

### Community 64 - "CustomMarkerType"
Cohesion: 0.20
Nodes (6): CustomMarkerTypeRepository, CustomMarkerTypeService, CustomMarkerPreviewProps, CustomMarkerTypeFormProps, CustomMarkerTypeListProps, CustomMarkerType

### Community 66 - "incident-impact-summary.tsx"
Cohesion: 0.20
Nodes (11): formatConditionUpdateDate(), IncidentImpactSummary(), IncidentImpactSummaryProps, EMPTY_INCIDENT_IMPACT_LABEL, getImpactItemLabel(), IncidentImpactData, records(), ConditionUpdate (+3 more)

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 71 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 72 - "default-session-indicator.tsx"
Cohesion: 0.43
Nodes (5): DefaultSessionIndicator(), Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 76 - "UserRole"
Cohesion: 0.67
Nodes (3): DashboardPageShellProps, ReportFormData, UserRole

### Community 116 - "command.tsx"
Cohesion: 0.12
Nodes (15): Command(), CommandDialog(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+7 more)

### Community 125 - "AuthSession"
Cohesion: 0.13
Nodes (18): DashboardOverview(), DashboardOverviewProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, ReportFormProps, formatDate(), formatTime() (+10 more)

## Knowledge Gaps
- **302 isolated node(s):** `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult`, `UserUpdateInput`, `dynamic` (+297 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-preview.tsx`, `user-management.tsx`, `dashboard/page.tsx`, `entities.ts`, `sidebar.tsx`, `hooks/use-toast.ts`, `utils.ts`, `map-entities-panel.tsx`, `react`, `entity-management-page.tsx`, `incident-detail.tsx`, `menubar.tsx`, `navbar.tsx`, `dropdown-menu.tsx`, `useAuth`, `context-menu.tsx`, `carousel.tsx`, `form-fields.tsx`, `incident-report.tsx`, `custom-marker-management.tsx`, `item.tsx`, `incident-list-page.tsx`, `form.tsx`, `navigation-menu.tsx`, `custom-marker-validation.ts`, `pagination.tsx`, `empty.tsx`, `toggle-group.tsx`, `input-group.tsx`, `popover.tsx`, `tracking-dashboard.tsx`, `incident-impact-summary.tsx`, `default-session-indicator.tsx`, `hover-card.tsx`, `command.tsx`, `AuthSession`?**
  _High betweenness centrality (0.356) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `carousel.tsx`, `sidebar.tsx`, `custom-marker-management.tsx`, `hooks/use-toast.ts`, `dependencies`, `form.tsx`, `toggle-group.tsx`?**
  _High betweenness centrality (0.174) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `devDependencies`, `react`, `class-variance-authority`, `clsx`, `lucide-react`, `embla-carousel-react`, `@hookform/resolvers`, `input-otp`, `autoprefixer`, `@radix-ui/react-avatar`, `next-themes`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `@radix-ui/react-toast`, `recharts`, `sonner`, `tailwind-merge`, `vaul`, `@vercel/analytics`, `zod`, `leaflet`, `cmdk`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **What connects `IncidentReportPhotoInput`, `IncidentReportResponse`, `IncidentReportExportResult` to the rest of the system?**
  _302 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Should `dashboard/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0693815987933635 - nodes in this community are weakly interconnected._
- **Should `entities.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03518518518518519 - nodes in this community are weakly interconnected._