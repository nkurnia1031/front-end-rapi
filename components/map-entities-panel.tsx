"use client"

import { useId, useState, type ReactNode } from "react"
import {
  Search,
  Plus,
  Droplets,
  Flame,
  Globe,
  Mountain,
  Siren,
  Heart,
  AlertTriangle,
  Home,
  MapPinned,
  Users,
  Building2,
  Navigation2,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import type {
  Incident,
  Shelter,
  EvacuationPoint,
  CustomMarker,
  CustomMarkerType,
  IncidentCategory,
  SeverityLevel,
  ShelterStatus,
  EvacuationPointStatus,
  AuthSession,
} from "@/types/entities"
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LABELS,
  SHELTER_TYPE_LABELS,
  SHELTER_STATUS_LABELS,
  EVACUATION_POINT_TYPE_LABELS,
  EVACUATION_POINT_STATUS_LABELS,
  CUSTOM_MARKER_STATUS_LABELS,
} from "@/types/entities"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

type EntityType = "incidents" | "shelters" | "evacuation" | "customMarkers"
export type MobilePanelState = "peek" | "half" | "full"

interface MapEntitiesPanelProps {
  incidents: Incident[]
  shelters: Shelter[]
  evacuationPoints: EvacuationPoint[]
  customMarkers?: CustomMarker[]
  customMarkerTypes?: CustomMarkerType[]
  selectedIncident: Incident | null
  selectedShelter: Shelter | null
  selectedEvacuationPoint: EvacuationPoint | null
  selectedCustomMarker?: CustomMarker | null
  onSelectIncident: (incident: Incident) => void
  onSelectShelter: (shelter: Shelter) => void
  onSelectEvacuationPoint: (point: EvacuationPoint) => void
  onSelectCustomMarker?: (marker: CustomMarker) => void
  onCreateIncident?: () => void
  onCreateShelter?: () => void
  onCreateEvacuationPoint?: () => void
  onCreateCustomMarker?: () => void
  session: AuthSession | null
  collapsed: boolean
  onCollapse: (collapsed: boolean) => void
  mobile?: boolean
  mobileState?: MobilePanelState
  onMobileStateChange?: (state: MobilePanelState) => void
  dataError?: string | null
  onRetry?: () => void
  showCompletedIncidents?: boolean
  completedIncidentCount?: number
  onToggleShowCompletedIncidents?: () => void
}

function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case "high":
      return "bg-red-500"
    case "medium":
      return "bg-amber-500"
    case "low":
      return "bg-emerald-500"
    default:
      return "bg-muted-foreground"
  }
}

function getStatusStyle(status: string): string {
  const styles: Record<string, string> = {
    reported: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    urgent: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    verified: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    on_progress: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    inactive: "bg-gray-100 text-gray-700 dark:bg-gray-950 dark:text-gray-300",
    full: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    operational: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    closed: "bg-gray-100 text-gray-700 dark:bg-gray-950 dark:text-gray-300",
    under_construction: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  }
  return styles[status] || "bg-muted text-muted-foreground"
}

function getTypeIcon(type: IncidentCategory) {
  const iconClass = "h-4 w-4"
  switch (type) {
    case "flood":
      return <Droplets className={cn(iconClass, "text-blue-500")} />
    case "fire":
      return <Flame className={cn(iconClass, "text-red-500")} />
    case "earthquake":
      return <Globe className={cn(iconClass, "text-orange-500")} />
    case "landslide":
      return <Mountain className={cn(iconClass, "text-amber-600")} />
    case "accident":
      return <Siren className={cn(iconClass, "text-purple-500")} />
    case "medical":
      return <Heart className={cn(iconClass, "text-pink-500")} />
    default:
      return <AlertTriangle className={cn(iconClass, "text-yellow-500")} />
  }
}

export function MapEntitiesPanel({
  incidents,
  shelters,
  evacuationPoints,
  customMarkers = [],
  customMarkerTypes = [],
  selectedIncident,
  selectedShelter,
  selectedEvacuationPoint,
  selectedCustomMarker,
  onSelectIncident,
  onSelectShelter,
  onSelectEvacuationPoint,
  onSelectCustomMarker,
  onCreateIncident,
  onCreateShelter,
  onCreateEvacuationPoint,
  onCreateCustomMarker,
  session,
  collapsed,
  onCollapse,
  mobile = false,
  mobileState = "half",
  onMobileStateChange,
  dataError,
  onRetry,
  showCompletedIncidents = false,
  completedIncidentCount = 0,
  onToggleShowCompletedIncidents,
}: MapEntitiesPanelProps) {
  const [activeTab, setActiveTab] = useState<EntityType>("incidents")
  const [searchQuery, setSearchQuery] = useState("")
  const searchInputId = useId()

  const isAdmin = session?.user.role === "admin"
  const canReport = session?.user.role === "admin" || session?.user.role === "member"
  const canCreateActiveEntity = isAdmin || (canReport && activeTab === "incidents")

  const filteredIncidents = incidents.filter((incident) =>
    incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    incident.location.fullAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
    INCIDENT_CATEGORY_LABELS[incident.category].toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredShelters = shelters.filter((shelter) =>
    shelter.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shelter.location.fullAddress.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredEvacuationPoints = evacuationPoints.filter((point) =>
    point.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    point.location.fullAddress.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredCustomMarkers = customMarkers.filter((marker) =>
    marker.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    marker.location.fullAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
    marker.location.district.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const markerTypeById = new Map(customMarkerTypes.map((type) => [type.id, type]))
  const entityOptions: Array<{
    value: EntityType
    label: string
    count: number
    icon: ReactNode
    activeClass: string
  }> = [
    {
      value: "incidents",
      label: "Insiden",
      count: incidents.length,
      icon: <AlertTriangle className="h-4 w-4" />,
      activeClass: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
    },
    {
      value: "shelters",
      label: "Posko",
      count: shelters.length,
      icon: <Home className="h-4 w-4" />,
      activeClass: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300",
    },
    {
      value: "evacuation",
      label: "Evakuasi",
      count: evacuationPoints.length,
      icon: <Navigation2 className="h-4 w-4" />,
      activeClass: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
    },
    {
      value: "customMarkers",
      label: "Marker",
      count: customMarkers.length,
      icon: <MapPinned className="h-4 w-4" />,
      activeClass: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300",
    },
  ]

  const handleMobileStateChange = () => {
    if (!onMobileStateChange) return
    const nextState: MobilePanelState = mobileState === "peek" ? "half" : mobileState === "half" ? "full" : "peek"
    onMobileStateChange(nextState)
  }

  const summary = (
    <div className="flex min-w-0 flex-wrap items-center gap-2 border-b border-border bg-surface-subtle px-3 py-2 text-xs">
      {entityOptions.map((option) => (
        <span key={option.value} className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-surface px-2 py-1 text-muted-foreground">
          <span className="text-primary">{option.icon}</span>
          <span>{option.label}</span>
          <strong className="tabular-nums text-foreground">{option.count}</strong>
        </span>
      ))}
    </div>
  )

  if (collapsed) {
    return (
      <div className="flex h-full w-12 flex-col items-center gap-4 bg-card py-4">
        <button
          onClick={() => onCollapse(false)}
          className="rounded-lg p-2 hover:bg-muted"
          aria-label="Expand sidebar"
        >
          <MapPinned className="h-5 w-5" />
        </button>
      </div>
    )
  }

  return (
    <div className={cn("flex h-full flex-col bg-card", mobile ? "w-full" : "w-80")}>
      {/* Header */}
      <div className={cn("flex items-center justify-between border-b border-border px-4 py-3", mobile && "px-4 py-2.5")}>
        <div className="flex items-center gap-2">
          <MapPinned className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-base font-semibold">Data Peta</h2>
            {mobile && <p className="text-xs text-muted-foreground">Pilih entitas untuk melihat detail</p>}
          </div>
        </div>
        {mobile ? (
          <button
            type="button"
            onClick={handleMobileStateChange}
            className="focus-ring flex min-h-10 items-center gap-1 rounded-sm px-2 text-xs font-medium text-primary hover:bg-surface-selected"
            aria-label={mobileState === "full" ? "Perkecil panel data peta" : "Perbesar panel data peta"}
          >
            {mobileState === "full" ? "Perkecil" : "Lihat daftar"}
            {mobileState === "full" ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onCollapse(true)}
            className="focus-ring rounded-sm p-2 hover:bg-surface-subtle"
            aria-label="Tutup panel data peta"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {mobile && mobileState === "peek" && summary}

      {dataError && (
        <div className="flex items-center justify-between gap-3 border-b border-danger-text/20 bg-danger-bg px-4 py-2.5 text-xs text-danger-text" role="alert">
          <span>{dataError}</span>
          {onRetry && (
            <button type="button" className="focus-ring shrink-0 rounded-sm px-2 py-1 font-semibold hover:bg-danger-text/10" onClick={onRetry}>
              Muat ulang data
            </button>
          )}
        </div>
      )}

      {(!mobile || mobileState !== "peek") && (
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as EntityType)} className="flex flex-1 flex-col overflow-hidden">
        <TabsList className="mx-4 mt-3 grid h-auto w-auto grid-cols-2 gap-2 rounded-none bg-transparent p-0" aria-label="Jenis data peta">
          {entityOptions.map((option) => {
            const isActive = activeTab === option.value

            return (
              <TabsTrigger
                key={option.value}
                value={option.value}
                className={cn(
                  "h-auto min-h-12 w-full justify-between rounded-lg border border-border bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-muted/70",
                  isActive ? option.activeClass : "text-muted-foreground"
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0">{option.icon}</span>
                  <span className="truncate font-medium">{option.label}</span>
                </span>
                <span
                  className={cn(
                    "flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold",
                    isActive ? "bg-background/80 text-current" : "bg-muted text-muted-foreground"
                  )}
                >
                  {option.count}
                </span>
              </TabsTrigger>
            )
          })}
        </TabsList>

        {/* Search and Create */}
        <div className="flex flex-col gap-2 px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <label htmlFor={searchInputId} className="sr-only">Cari data peta</label>
            <Input
              id={searchInputId}
              placeholder="Cari..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-sm"
            />
          </div>
          {canCreateActiveEntity && (
            <Button
              onClick={() => {
                if (activeTab === "incidents") onCreateIncident?.()
                if (isAdmin && activeTab === "shelters") onCreateShelter?.()
                if (isAdmin && activeTab === "evacuation") onCreateEvacuationPoint?.()
                if (isAdmin && activeTab === "customMarkers") onCreateCustomMarker?.()
              }}
              size="sm"
              className="w-full"
            >
              <Plus className="mr-1 h-4 w-4" />
              Tambah {activeTab === "incidents" ? "Insiden" : activeTab === "shelters" ? "Posko" : activeTab === "evacuation" ? "Titik Evakuasi" : "Marker Kustom"}
              </Button>
            )}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Legenda status kejadian">
            <span className="text-xs font-medium text-muted-foreground">Status:</span>
            <Badge variant="outline" className="bg-info-bg text-info-text">Dilaporkan</Badge>
            <Badge variant="outline" className="bg-warning-bg text-warning-text">Penanganan</Badge>
            <Badge variant="outline" className="bg-success-bg text-success-text">Selesai</Badge>
          </div>
          {activeTab === "incidents" && onToggleShowCompletedIncidents && (
            <button
              type="button"
              role="switch"
              aria-checked={showCompletedIncidents}
              onClick={onToggleShowCompletedIncidents}
              className={cn(
                "focus-ring flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                showCompletedIncidents
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "border-border bg-surface-subtle text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Tampilkan selesai ({completedIncidentCount})</span>
              <span
                className={cn(
                  "inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                  showCompletedIncidents ? "bg-emerald-600 justify-end" : "bg-muted-foreground/30 justify-start"
                )}
                aria-hidden="true"
              >
                <span className="h-3 w-3 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          )}
        </div>

        {/* Incidents Tab */}
        <TabsContent value="incidents" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4">
            <div className="flex flex-col gap-2 pb-4">
              {filteredIncidents.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Tidak ada insiden yang ditemukan
                </div>
              ) : (
                filteredIncidents.map((incident) => (
                  <button
                    key={incident.id}
                    type="button"
                    onClick={() => onSelectIncident(incident)}
                    aria-pressed={selectedIncident?.id === incident.id}
                    aria-label={`${INCIDENT_CATEGORY_LABELS[incident.category]}: ${incident.title}, ${INCIDENT_STATUS_LABELS[incident.status]}, ${incident.location.fullAddress}`}
                    className={cn(
                      "focus-ring flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-left transition-colors duration-[var(--motion-fast)] hover:bg-surface-subtle",
                      selectedIncident?.id === incident.id && "border-primary bg-surface-selected ring-1 ring-primary/30"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(incident.category)}
                        <span className="text-sm font-semibold">{incident.title}</span>
                      </div>
                      <div className={cn("h-2 w-2 shrink-0 rounded-full", getSeverityColor(incident.severityLevel))} />
                    </div>
                    {selectedIncident?.id === incident.id && <span className="text-xs font-semibold text-primary">Terpilih</span>}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={cn("text-xs", getStatusStyle(incident.status))}>
                        {INCIDENT_STATUS_LABELS[incident.status]}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {INCIDENT_CATEGORY_LABELS[incident.category]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPinned className="h-3 w-3 shrink-0" />
                      <span className="line-clamp-1">{incident.location.fullAddress}</span>
                    </div>
                    {(incident.victimsSummary.totalDeceased > 0 || incident.victimsSummary.totalInjured > 0) && (
                      <div className="flex items-center gap-3 text-xs">
                        {incident.victimsSummary.totalDeceased > 0 && (
                          <span className="text-red-600">
                            <Users className="mr-1 inline h-3 w-3" />
                            {incident.victimsSummary.totalDeceased} meninggal
                          </span>
                        )}
                        {incident.victimsSummary.totalInjured > 0 && (
                          <span className="text-amber-600">
                            <Users className="mr-1 inline h-3 w-3" />
                            {incident.victimsSummary.totalInjured} luka
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Shelters Tab */}
        <TabsContent value="shelters" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4">
            <div className="flex flex-col gap-2 pb-4">
              {filteredShelters.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Tidak ada posko yang ditemukan
                </div>
              ) : (
                filteredShelters.map((shelter) => (
                  <button
                    key={shelter.id}
                    type="button"
                    onClick={() => onSelectShelter(shelter)}
                    aria-pressed={selectedShelter?.id === shelter.id}
                    aria-label={`Posko: ${shelter.name}, ${SHELTER_STATUS_LABELS[shelter.status]}, ${shelter.location.fullAddress}`}
                    className={cn(
                      "focus-ring flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-left transition-colors duration-[var(--motion-fast)] hover:bg-surface-subtle",
                      selectedShelter?.id === shelter.id && "border-primary bg-surface-selected ring-1 ring-primary/30"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-semibold">{shelter.name}</span>
                      </div>
                    </div>
                    {selectedShelter?.id === shelter.id && <span className="text-xs font-semibold text-primary">Terpilih</span>}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={cn("text-xs", getStatusStyle(shelter.status))}>
                        {SHELTER_STATUS_LABELS[shelter.status]}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {SHELTER_TYPE_LABELS[shelter.type]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPinned className="h-3 w-3 shrink-0" />
                      <span className="line-clamp-1">{shelter.location.fullAddress}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-muted-foreground">
                        <Users className="mr-1 inline h-3 w-3" />
                        {shelter.capacity.occupied}/{shelter.capacity.total} kapasitas
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Evacuation Points Tab */}
        <TabsContent value="evacuation" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4">
            <div className="flex flex-col gap-2 pb-4">
              {filteredEvacuationPoints.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Tidak ada titik evakuasi yang ditemukan
                </div>
              ) : (
                filteredEvacuationPoints.map((point) => (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => onSelectEvacuationPoint(point)}
                    aria-pressed={selectedEvacuationPoint?.id === point.id}
                    aria-label={`Titik evakuasi: ${point.name}, ${EVACUATION_POINT_STATUS_LABELS[point.status]}, ${point.location.fullAddress}`}
                    className={cn(
                      "focus-ring flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-left transition-colors duration-[var(--motion-fast)] hover:bg-surface-subtle",
                      selectedEvacuationPoint?.id === point.id && "border-primary bg-surface-selected ring-1 ring-primary/30"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Navigation2 className="h-4 w-4 text-emerald-500" />
                        <span className="text-sm font-semibold">{point.name}</span>
                      </div>
                    </div>
                    {selectedEvacuationPoint?.id === point.id && <span className="text-xs font-semibold text-primary">Terpilih</span>}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={cn("text-xs", getStatusStyle(point.status))}>
                        {EVACUATION_POINT_STATUS_LABELS[point.status]}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {EVACUATION_POINT_TYPE_LABELS[point.type]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPinned className="h-3 w-3 shrink-0" />
                      <span className="line-clamp-1">{point.location.fullAddress}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-muted-foreground">
                        <Building2 className="mr-1 inline h-3 w-3" />
                        Kapasitas: ~{point.capacity.estimatedCapacity} orang
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Custom Markers Tab */}
        <TabsContent value="customMarkers" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-4">
            <div className="flex flex-col gap-2 pb-4">
              {filteredCustomMarkers.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Tidak ada marker kustom yang ditemukan
                </div>
              ) : (
                filteredCustomMarkers.map((marker) => {
                  const markerType = markerTypeById.get(marker.markerTypeId)
                  return (
                    <button
                      key={marker.id}
                      type="button"
                      onClick={() => onSelectCustomMarker?.(marker)}
                      aria-pressed={selectedCustomMarker?.id === marker.id}
                      aria-label={`Marker kustom: ${marker.title}, ${CUSTOM_MARKER_STATUS_LABELS[marker.status]}, ${marker.location.fullAddress}`}
                      className={cn(
                        "focus-ring flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-left transition-colors duration-[var(--motion-fast)] hover:bg-surface-subtle",
                        selectedCustomMarker?.id === marker.id && "border-primary bg-surface-selected ring-1 ring-primary/30"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                            style={{ backgroundColor: markerType?.color || "#7c3aed" }}
                          >
                            {markerType?.icon || "*"}
                          </span>
                          <span className="truncate text-sm font-semibold">{marker.title}</span>
                        </div>
                      </div>
                      {selectedCustomMarker?.id === marker.id && <span className="text-xs font-semibold text-primary">Terpilih</span>}
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={cn("text-xs", getStatusStyle(marker.status))}>
                          {CUSTOM_MARKER_STATUS_LABELS[marker.status]}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {markerType?.name || "Marker Kustom"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPinned className="h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">{marker.location.fullAddress}</span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
      )}
    </div>
  )
}
