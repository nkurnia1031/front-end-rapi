# Graph Report - front-end  (2026-10-03)

## Corpus Check
- 168 files · ~117,570 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .example 1, .css 1)

## Summary
- 1660 nodes · 4368 edges · 98 communities (79 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 59 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7f56ab73`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- entity-management-configs.tsx
- custom-marker-type-form.tsx
- package.json
- operations-overview.tsx
- entities.ts
- sidebar.tsx
- disaster-map.tsx
- hooks/use-toast.ts
- lucide-react
- toggle-group.tsx
- devDependencies
- incident-report-form-mutations.ts
- ActivityLog
- Member
- route.ts
- custom-marker-management.tsx
- chart.tsx
- compilerOptions
- report-form.tsx
- carousel.tsx
- entity-management-page.tsx
- getVictimService
- incident-detail.tsx
- Shelter
- navbar.tsx
- dropdown-menu.tsx
- PhotoApi.ts
- Need
- react
- asString
- context-menu.tsx
- AuthService
- components.json
- EntityFactory.ts
- incident-report.tsx
- UserApi.ts
- EvacuationPoint
- Incident
- input-group.tsx
- BaseRepository
- utils.ts
- Entity Management Standard
- incident-list-page.tsx
- statusBadge
- dependencies
- form.tsx
- dashboard/page.tsx
- menubar.tsx
- cn
- CustomMarker
- custom-markers-list.tsx
- AuthSession
- BaseApi.ts
- auth-guard.tsx
- ApiRepository
- empty.tsx
- Konfigurasi Authentication Aktual
- custom-marker-form.tsx
- incident-detail-view.tsx
- dashboard-page-shell.tsx
- Entity Form Alignment
- tracking-dashboard.tsx
- proxy.ts
- tracking-contract.test.mjs
- CustomMarkerType
- collapsible.tsx
- drawer.tsx
- User Management Integration Notes
- navigation-menu.tsx
- getAuthService
- default-session-indicator.tsx
- IncidentReportExportApi.ts
- theme-provider.tsx
- aspect-ratio.tsx
- toLocalDateTime
- pagination.tsx
- eslint.config.mjs
- syncIncidentRelatedData
- accordion.tsx
- input-otp.tsx
- popover.tsx
- next.config.mjs
- next-env.d.ts
- scripts
- form-fields.tsx
- hover-card.tsx
- resizable.tsx
- radio-group.tsx
- scroll-area.tsx
- progress.tsx
- switch.tsx
- postcss.config.mjs
- item.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 331 edges
2. `react` - 91 edges
3. `lucide-react` - 54 edges
4. `Incident` - 47 edges
5. `useAuth()` - 34 edges
6. `ApiRepository` - 33 edges
7. `Member` - 33 edges
8. `BaseService` - 32 edges
9. `AuthSession` - 30 edges
10. `getIncidentService()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `load()` --calls--> `getIncidentService()`  [EXTRACTED]
  components/incident-report.tsx → api/IncidentApi.ts
- `DashboardLayoutProps` --references--> `AuthSession`  [EXTRACTED]
  components/dashboard-layout.tsx → types/entities.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  components/incident-detail-view.tsx → lib/utils.ts
- `IncidentImpactSummaryProps` --references--> `Incident`  [EXTRACTED]
  components/incident-impact-summary.tsx → types/entities.ts
- `KpiCard()` --calls--> `cn()`  [EXTRACTED]
  components/operations-overview.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (98 total, 14 thin omitted)

### Community 0 - "entity-management-configs.tsx"
Cohesion: 0.08
Nodes (22): activityLogFilters, activityLogFormFields, ActivityLogsManagement(), DUMAI_DISTRICTS, evacuationFilters, evacuationFormFields, formatDateTime(), historyFormFields (+14 more)

### Community 1 - "custom-marker-type-form.tsx"
Cohesion: 0.19
Nodes (18): CustomMarkerPreview(), formatAttributeValue(), formatCoordinate(), COLOR_PRESETS, EMOJI_PRESETS, Card(), CardContent(), CardDescription() (+10 more)

### Community 2 - "package.json"
Cohesion: 0.07
Nodes (28): name, packageManager, private, version, autoprefixer, clsx, date-fns, eslint (+20 more)

### Community 3 - "operations-overview.tsx"
Cohesion: 0.17
Nodes (12): ageHours(), Badge(), CapacityBar(), capacityPct(), emptyData, formatDateTime(), groupCount(), KpiCard() (+4 more)

### Community 4 - "entities.ts"
Cohesion: 0.05
Nodes (44): BLOOD_TYPE_LABELS, BLOOD_TYPES, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPES, CUSTOM_MARKER_STATUSES, EvacuationPointAccessibility, EvacuationPointCapacity, FACILITY_CATEGORIES (+36 more)

### Community 5 - "sidebar.tsx"
Cohesion: 0.05
Nodes (46): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), SheetTrigger() (+38 more)

### Community 6 - "disaster-map.tsx"
Cohesion: 0.09
Nodes (42): buildListRequestParams(), normalizeListMeta(), applyMarkerAccessibility(), BasemapConfig, buildCustomMarkerPopup(), buildEvacuationPopup(), buildIncidentPopup(), buildShelterPopup() (+34 more)

### Community 7 - "hooks/use-toast.ts"
Cohesion: 0.07
Nodes (39): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+31 more)

### Community 8 - "lucide-react"
Cohesion: 0.14
Nodes (19): CustomMarkerAttributeBuilder(), Checkbox(), Label(), Select(), SelectContent(), SelectItem(), SelectLabel(), SelectScrollDownButton() (+11 more)

### Community 9 - "toggle-group.tsx"
Cohesion: 0.31
Nodes (7): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants, @radix-ui/react-toggle, @radix-ui/react-toggle-group

### Community 10 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, postcss, tailwindcss, @tailwindcss/postcss, tw-animate-css, @types/node (+3 more)

### Community 11 - "incident-report-form-mutations.ts"
Cohesion: 0.19
Nodes (20): getIncidentService(), createSubmissionId(), deriveServerIncidentId(), IncidentReportPhotoInput, IncidentReportResponse, submitIncidentReport(), DashboardOverview(), load() (+12 more)

### Community 12 - "ActivityLog"
Cohesion: 0.25
Nodes (6): ActivityLogRepository, ActivityLogService, getActivityLogService(), createActivityLog(), ActivityLog, ActivityLogType

### Community 13 - "Member"
Cohesion: 0.15
Nodes (7): MemberRepository, MemberService, mergeDeep(), Member, MemberPosition, RegistrationSource, VerificationStatus

### Community 14 - "route.ts"
Cohesion: 0.16
Nodes (24): addMemberFallbacks(), addMemberId(), addScopedMemberFallbacks(), apiServerBaseUrl(), authHeaders(), collectMemberIds(), dynamic, enrichRows() (+16 more)

### Community 15 - "custom-marker-management.tsx"
Cohesion: 0.14
Nodes (17): CustomMarkerTypeList(), CustomMarkerTypePreview(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+9 more)

### Community 16 - "chart.tsx"
Cohesion: 0.23
Nodes (10): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), THEMES (+2 more)

### Community 17 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 18 - "report-form.tsx"
Cohesion: 0.07
Nodes (32): DashboardPageShellProps, AddFacilityModal(), AddLivelihoodModal(), AddNeedModal(), AddVictimModal(), formatFileSize(), getReportSubmitErrorMessage(), IncidentFormRelatedIds (+24 more)

### Community 19 - "carousel.tsx"
Cohesion: 0.17
Nodes (14): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+6 more)

### Community 20 - "entity-management-page.tsx"
Cohesion: 0.07
Nodes (49): IndexApiPayload, ListLimit, ListResponseMeta, getMemberPanelUrl(), getPanelRapiBaseUrl(), MemberOption, memberToOption(), searchPanelMembers() (+41 more)

### Community 21 - "getVictimService"
Cohesion: 0.24
Nodes (6): IncidentReportSubmission, getVictimService(), VictimRepository, VictimService, VictimsManagement(), Victim

### Community 22 - "incident-detail.tsx"
Cohesion: 0.11
Nodes (27): getIncidentMediaBlob(), activityTypeDotColor(), activityTypeIcon(), conditionColor(), formatCoordinate(), formatDateTime(), formatShortDate(), getSeverityStyle() (+19 more)

### Community 23 - "Shelter"
Cohesion: 0.23
Nodes (6): getShelterService(), ShelterRepository, ShelterService, MapEntitiesPanelProps, ShelterFormProps, Shelter

### Community 24 - "navbar.tsx"
Cohesion: 0.10
Nodes (22): DashboardLayout(), DashboardLayoutProps, DashboardView, aboutItem, dashboardItem, DesktopNavMenu(), evacuationItem, incidentItem (+14 more)

### Community 25 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (16): MAP_LAYERS, MapControls(), MapControlsHorizontal(), MapControlsProps, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+8 more)

### Community 26 - "PhotoApi.ts"
Cohesion: 0.30
Nodes (5): getPhotoService(), normalizePhotoUrl(), PhotoRepository, PhotoService, IncidentPhoto

### Community 27 - "Need"
Cohesion: 0.17
Nodes (8): getNeedDistributionHistoryService(), getNeedService(), NeedHistoryRepository, NeedRepository, NeedService, OperationsData, Need, NeedDistributionHistory

### Community 28 - "react"
Cohesion: 0.22
Nodes (14): CustomMarkerPage(), AnggotaPage(), KejadianPage(), DashboardLayout(), KejadianPublicPage(), RootPage(), ProfilPage(), docs (+6 more)

### Community 29 - "asString"
Cohesion: 0.25
Nodes (18): activityLogPartial(), asNumber(), asString(), createEvacuationPoint(), createHistory(), createIncident(), createShelter(), createVictim() (+10 more)

### Community 30 - "context-menu.tsx"
Cohesion: 0.12
Nodes (10): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+2 more)

### Community 31 - "AuthService"
Cohesion: 0.14
Nodes (7): AuthService, decodeJwtPayload(), normalizeLoginPayload(), getLoginApiPath(), setAuthToken(), getMemberService(), normalizeUserRole()

### Community 32 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 33 - "EntityFactory.ts"
Cohesion: 0.16
Nodes (18): createEntityDraftId(), EntityFactory, formatTrackingTime(), HomePage(), createNeed(), IncidentImpactData, BloodType, ConditionStatus (+10 more)

### Community 34 - "incident-report.tsx"
Cohesion: 0.15
Nodes (15): categoryChartConfig, defaultFilters(), formatDate(), formatDateTime(), getTypeIcon(), IncidentReport(), load(), readInitialFilters() (+7 more)

### Community 35 - "UserApi.ts"
Cohesion: 0.17
Nodes (9): LegacyLoginPayload, LoginPayload, CrudPayload, normalizeUserInput(), UserCreateInput, UserRepository, UserService, UserUpdateInput (+1 more)

### Community 36 - "EvacuationPoint"
Cohesion: 0.20
Nodes (8): EvacuationPointRepository, EvacuationPointService, getEvacuationPointService(), DisasterMapProps, EvacuationPointFormProps, BaseEntity, EvacuationPoint, TrackingUnit

### Community 37 - "Incident"
Cohesion: 0.14
Nodes (14): IncidentRepository, IncidentService, IncidentReportResponseData, IncidentDetailViewProps, aggregateIncidentVictims(), DEFAULT_INCIDENT_LOCATION, DEFAULT_INCIDENT_VICTIMS_SUMMARY, incidentCountFromInput() (+6 more)

### Community 38 - "input-group.tsx"
Cohesion: 0.24
Nodes (9): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea() (+1 more)

### Community 40 - "utils.ts"
Cohesion: 0.20
Nodes (12): Badge(), badgeVariants, Button(), buttonVariants, ButtonGroup(), buttonGroupVariants, Calendar(), CalendarDayButton() (+4 more)

### Community 41 - "Entity Management Standard"
Cohesion: 0.18
Nodes (10): Action Permissions, Adding a New Entity Page, API Endpoints, Current Pages, Decision Overview, Entity Management Standard, Incident Sub-Entities, Member Relation Fields (+2 more)

### Community 42 - "incident-list-page.tsx"
Cohesion: 0.26
Nodes (14): defaultFilters(), DUMAI_DISTRICTS, Filters, formatDateTime(), IncidentListPage(), readInitialFilters(), severityClass(), statusClass() (+6 more)

### Community 43 - "statusBadge"
Cohesion: 0.23
Nodes (8): capacityBar(), EvacuationDetail(), EvacuationMobileRow(), EvacuationPointsManagement(), NeedsManagement(), ShelterMobileRow(), SheltersManagement(), statusBadge()

### Community 44 - "dependencies"
Cohesion: 0.04
Nodes (53): dependencies, autoprefixer, class-variance-authority, clsx, cmdk, date-fns, embla-carousel-react, @hookform/resolvers (+45 more)

### Community 45 - "form.tsx"
Cohesion: 0.19
Nodes (12): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext, FormItemContextValue, FormLabel() (+4 more)

### Community 46 - "dashboard/page.tsx"
Cohesion: 0.11
Nodes (25): detailStatusClass(), DisasterMap, EntityDetailPanel(), asBoolean(), EvacuationPointForm(), EntityType, getSeverityColor(), getStatusStyle() (+17 more)

### Community 47 - "menubar.tsx"
Cohesion: 0.11
Nodes (12): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+4 more)

### Community 48 - "cn"
Cohesion: 0.06
Nodes (42): Avatar(), AvatarFallback(), AvatarImage(), BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink(), BreadcrumbList(), BreadcrumbPage() (+34 more)

### Community 49 - "CustomMarker"
Cohesion: 0.11
Nodes (13): ApiEnvelope, ListQueryParams, ListResult, CustomMarkerRepository, CustomMarkerService, normalizeCustomMarker(), numberOrZero(), getLogService() (+5 more)

### Community 50 - "custom-markers-list.tsx"
Cohesion: 0.27
Nodes (10): CustomMarkersList(), formatCoordinate(), Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead() (+2 more)

### Community 51 - "AuthSession"
Cohesion: 0.13
Nodes (19): DashboardOverviewProps, EntityManagementPageProps, IncidentDetailProps, IncidentReportProps, ReportFormProps, formatDate(), formatTime(), getSeverityColor() (+11 more)

### Community 52 - "BaseApi.ts"
Cohesion: 0.23
Nodes (11): apiFetch(), ApiRequestError, appendFormValue(), bffFetch(), buildBffUrl(), buildUrl(), getApiBaseUrl(), normalizePostBody() (+3 more)

### Community 53 - "auth-guard.tsx"
Cohesion: 0.24
Nodes (7): metadata, AuthGuard(), AuthGuardProps, getSafeCallbackUrl(), PUBLIC_ROUTES, Toaster(), next

### Community 54 - "ApiRepository"
Cohesion: 0.14
Nodes (3): ApiRepository, BaseService, deepMerge()

### Community 55 - "empty.tsx"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 56 - "Konfigurasi Authentication Aktual"
Cohesion: 0.29
Nodes (6): Demo/browser testing, Konfigurasi Authentication Aktual, Konfigurasi environment, Perilaku saat ini, Source of truth, Verifikasi perubahan auth

### Community 57 - "custom-marker-form.tsx"
Cohesion: 0.25
Nodes (12): CustomMarkerAttributeBuilderProps, createMarkerFormData(), CustomMarkerForm(), createTypeFormData(), CustomMarkerTypeForm(), Textarea(), defaultCustomMarkerAttributeValues(), hasCustomMarkerAttributeValue() (+4 more)

### Community 58 - "incident-detail-view.tsx"
Cohesion: 0.17
Nodes (14): distanceKm(), formatDateTime(), INCIDENT_DETAIL_TAB_IDS, IncidentDetailTab, IncidentDetailView(), isIncidentDetailTab(), pct(), remainingNeed() (+6 more)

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
Cohesion: 0.13
Nodes (18): asBoolean(), asObject(), ATTRIBUTE_TYPES, CustomMarkerTypeRepository, CustomMarkerTypeService, ICON_TYPES, normalizeAttributes(), normalizeCustomMarkerType() (+10 more)

### Community 66 - "drawer.tsx"
Cohesion: 0.17
Nodes (7): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle(), vaul

### Community 67 - "User Management Integration Notes"
Cohesion: 0.40
Nodes (4): Backend, Frontend, Member Panel, User Management Integration Notes

### Community 70 - "navigation-menu.tsx"
Cohesion: 0.20
Nodes (10): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+2 more)

### Community 71 - "getAuthService"
Cohesion: 0.48
Nodes (5): getAuthService(), getSafeCallbackUrl(), LoginRoute(), getSafeCallbackUrl(), LoginPage()

### Community 72 - "default-session-indicator.tsx"
Cohesion: 0.43
Nodes (5): DefaultSessionIndicator(), Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 73 - "IncidentReportExportApi.ts"
Cohesion: 0.38
Nodes (8): getAuthToken(), getBffBaseUrl(), downloadIncidentReport(), errorMessage(), IncidentReportExportResult, buildIncidentReportExportUrl(), filenameFromContentDisposition(), IncidentReportExportFilters

### Community 76 - "toLocalDateTime"
Cohesion: 0.28
Nodes (9): asBoolean(), commaText(), evacuationToForm(), historyToForm(), incidentToForm(), photoToForm(), ShelterDetail(), shelterToForm() (+1 more)

### Community 77 - "pagination.tsx"
Cohesion: 0.25
Nodes (6): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

### Community 79 - "syncIncidentRelatedData"
Cohesion: 0.33
Nodes (5): createPhoto(), IncidentRelatedFormSections(), readRelatedArray(), syncIncidentRelatedData(), writeRelatedArray()

### Community 80 - "accordion.tsx"
Cohesion: 0.33
Nodes (4): AccordionContent(), AccordionItem(), AccordionTrigger(), @radix-ui/react-accordion

### Community 81 - "input-otp.tsx"
Cohesion: 0.33
Nodes (4): InputOTP(), InputOTPGroup(), InputOTPSlot(), input-otp

### Community 85 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test:contract

### Community 88 - "resizable.tsx"
Cohesion: 0.40
Nodes (3): ResizableHandle(), ResizablePanelGroup(), react-resizable-panels

### Community 89 - "radio-group.tsx"
Cohesion: 0.50
Nodes (3): RadioGroup(), RadioGroupItem(), @radix-ui/react-radio-group

### Community 90 - "scroll-area.tsx"
Cohesion: 0.50
Nodes (3): ScrollArea(), ScrollBar(), @radix-ui/react-scroll-area

### Community 125 - "item.tsx"
Cohesion: 0.18
Nodes (12): Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader(), ItemMedia() (+4 more)

## Knowledge Gaps
- **333 isolated node(s):** `ATTRIBUTE_TYPES`, `ICON_TYPES`, `SHAPES`, `IncidentReportPhotoInput`, `IncidentReportResponse` (+328 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 478 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `entity-management-configs.tsx`, `custom-marker-type-form.tsx`, `operations-overview.tsx`, `sidebar.tsx`, `disaster-map.tsx`, `hooks/use-toast.ts`, `lucide-react`, `toggle-group.tsx`, `custom-marker-management.tsx`, `chart.tsx`, `report-form.tsx`, `carousel.tsx`, `entity-management-page.tsx`, `incident-detail.tsx`, `navbar.tsx`, `dropdown-menu.tsx`, `react`, `context-menu.tsx`, `EntityFactory.ts`, `incident-report.tsx`, `input-group.tsx`, `utils.ts`, `incident-list-page.tsx`, `statusBadge`, `form.tsx`, `dashboard/page.tsx`, `menubar.tsx`, `custom-markers-list.tsx`, `AuthSession`, `empty.tsx`, `custom-marker-form.tsx`, `incident-detail-view.tsx`, `tracking-dashboard.tsx`, `drawer.tsx`, `navigation-menu.tsx`, `default-session-indicator.tsx`, `pagination.tsx`, `accordion.tsx`, `input-otp.tsx`, `popover.tsx`, `form-fields.tsx`, `hover-card.tsx`, `resizable.tsx`, `radio-group.tsx`, `scroll-area.tsx`, `progress.tsx`, `switch.tsx`, `item.tsx`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `entity-management-configs.tsx`, `custom-marker-type-form.tsx`, `package.json`, `operations-overview.tsx`, `sidebar.tsx`, `disaster-map.tsx`, `hooks/use-toast.ts`, `lucide-react`, `toggle-group.tsx`, `custom-marker-management.tsx`, `chart.tsx`, `report-form.tsx`, `carousel.tsx`, `entity-management-page.tsx`, `incident-detail.tsx`, `navbar.tsx`, `dropdown-menu.tsx`, `context-menu.tsx`, `incident-report.tsx`, `input-group.tsx`, `utils.ts`, `incident-list-page.tsx`, `form.tsx`, `dashboard/page.tsx`, `menubar.tsx`, `cn`, `custom-markers-list.tsx`, `AuthSession`, `auth-guard.tsx`, `custom-marker-form.tsx`, `incident-detail-view.tsx`, `dashboard-page-shell.tsx`, `tracking-dashboard.tsx`, `drawer.tsx`, `navigation-menu.tsx`, `getAuthService`, `default-session-indicator.tsx`, `theme-provider.tsx`, `pagination.tsx`, `accordion.tsx`, `input-otp.tsx`, `popover.tsx`, `hover-card.tsx`, `resizable.tsx`, `radio-group.tsx`, `scroll-area.tsx`, `progress.tsx`, `switch.tsx`, `item.tsx`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `ATTRIBUTE_TYPES`, `ICON_TYPES`, `SHAPES` to the rest of the system?**
  _333 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `entity-management-configs.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07936507936507936 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `entities.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04810360777058279 - nodes in this community are weakly interconnected._