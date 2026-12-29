"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type React from "react"
import Link from "next/link"
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Camera,
  Home,
  Loader2,
  MapPin,
  Navigation2,
  Package,
  RefreshCw,
  Shield,
  Users,
  X,
} from "lucide-react"
import type {
  ActivityLog,
  EvacuationPoint,
  Incident,
  IncidentPhoto,
  Need,
  NeedDistributionHistory,
  Shelter,
  Victim,
} from "@/types/entities"
import {
  ACTIVITY_LOG_TYPE_LABELS,
  CONDITION_STATUS_LABELS,
  EVACUATION_POINT_STATUS_LABELS,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  NEED_CATEGORY_LABELS,
  NEED_PRIORITY_LABELS,
  SEVERITY_LABELS,
  SHELTER_STATUS_LABELS,
} from "@/types/entities"
import { getActivityLogService } from "@/api/ActivityLogApi"
import { getEvacuationPointService } from "@/api/EvacuationPointApi"
import { getIncidentService } from "@/api/IncidentApi"
import { getNeedDistributionHistoryService, getNeedService } from "@/api/NeedApi"
import { getPhotoService } from "@/api/PhotoApi"
import { getShelterService } from "@/api/ShelterApi"
import { getVictimService } from "@/api/VictimApi"
import { IncidentImpactSummary } from "@/components/incident-impact-summary"
import { PhotoLightbox, SafeIncidentImage } from "@/components/incident-detail"
import { ProtectedIncidentVideo } from "@/components/protected-incident-video"
import ReportForm from "@/components/report-form"
import { saveIncidentReportForm } from "@/lib/incident-report-form-mutations"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

const INCIDENT_DETAIL_TAB_IDS = ["overview", "activity", "needs", "victims", "distribution", "photos", "related"] as const
type IncidentDetailTab = (typeof INCIDENT_DETAIL_TAB_IDS)[number]

interface IncidentDetailViewProps {
  incidentId?: string
  incident?: Incident
  onClose?: () => void
  onUpdated?: () => void
}

function formatDateTime(value?: string) {
  if (!value) return "-"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function statusStyle(status: string) {
  switch (status) {
    case "urgent":
    case "reported":
    case "high":
    case "deceased":
      return "bg-red-100 text-red-700"
    case "on_progress":
    case "medium":
    case "injured":
      return "bg-amber-100 text-amber-700"
    case "verified":
    case "missing":
      return "bg-blue-100 text-blue-700"
    case "completed":
    case "low":
    case "safe":
    case "active":
    case "operational":
      return "bg-emerald-100 text-emerald-700"
    default:
      return "bg-muted text-muted-foreground"
  }
}

function pct(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0
}

function remainingNeed(need: Need) {
  return Math.max(0, Number(need.quantityRequired || 0) - Number(need.quantityFulfilled || 0))
}

function distanceKm(a: Incident, b: Shelter | EvacuationPoint) {
  const lat1 = Number(a.location?.latitude)
  const lon1 = Number(a.location?.longitude)
  const lat2 = Number(b.location?.latitude)
  const lon2 = Number(b.location?.longitude)

  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Number.POSITIVE_INFINITY

  const toRad = (value: number) => (value * Math.PI) / 180
  const earthRadiusKm = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

function StatTile({
  icon,
  label,
  value,
  tone = "bg-primary/10 text-primary",
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  tone?: string
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center gap-3">
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", tone)}>{icon}</div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return (
    <div role="status" className="flex min-h-28 items-center justify-center rounded-lg border border-dashed border-border px-4 text-center text-sm text-muted-foreground">
      {label}
    </div>
  )
}

function isIncidentDetailTab(value: string | null): value is IncidentDetailTab {
  return INCIDENT_DETAIL_TAB_IDS.includes(value as IncidentDetailTab)
}

export function IncidentDetailView({ incidentId, incident: initialIncident, onClose, onUpdated }: IncidentDetailViewProps) {
  const { session } = useAuth()
  const [incident, setIncident] = useState<Incident | null>(initialIncident || null)
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [needs, setNeeds] = useState<Need[]>([])
  const [history, setHistory] = useState<NeedDistributionHistory[]>([])
  const [victims, setVictims] = useState<Victim[]>([])
  const [photos, setPhotos] = useState<IncidentPhoto[]>([])
  const [shelters, setShelters] = useState<Shelter[]>([])
  const [evacuationPoints, setEvacuationPoints] = useState<EvacuationPoint[]>([])
  const [activeTab, setActiveTab] = useState<IncidentDetailTab>("overview")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<IncidentPhoto | null>(null)

  const targetId = incident?.id || incidentId

  useEffect(() => {
    if (typeof window === "undefined") return

    const tab = new URLSearchParams(window.location.search).get("tab")
    if (!isIncidentDetailTab(tab)) return

    const timer = window.setTimeout(() => setActiveTab(tab), 0)
    return () => window.clearTimeout(timer)
  }, [])

  const loadDetail = useCallback(async (isActive: () => boolean = () => true) => {
    if (!targetId || !isActive()) return

    setIsLoading(true)
    setError("")
    try {
      const [
        loadedIncident,
        loadedActivityLogs,
        loadedNeeds,
        loadedVictims,
        loadedPhotos,
        loadedHistory,
        loadedShelters,
        loadedEvacuationPoints,
      ] = await Promise.all([
        getIncidentService().getById(targetId).then((loaded) => loaded || initialIncident),
        getActivityLogService().getByIncidentId(targetId),
        getNeedService().getByIncidentId(targetId),
        getVictimService().getByIncidentId(targetId),
        getPhotoService().getByIncidentId(targetId),
        getNeedDistributionHistoryService().list({ limit: "all", sortBy: "changedAt", sortWith: "DESC" }),
        getShelterService().list({ limit: "all", sortBy: "id", sortWith: "ASC" }),
        getEvacuationPointService().list({ limit: "all", sortBy: "id", sortWith: "ASC" }),
      ])

      if (!loadedIncident) {
        if (isActive()) setError("Kejadian tidak ditemukan.")
        return
      }

      if (!isActive()) return

      const needIds = new Set(loadedNeeds.map((need) => need.id))
      setIncident(loadedIncident)
      setActivityLogs(loadedActivityLogs)
      setNeeds(loadedNeeds)
      setVictims(loadedVictims)
      setPhotos(loadedPhotos)
      setHistory(loadedHistory.data.filter((item) => needIds.has(item.needId)))
      setShelters(loadedShelters.data)
      setEvacuationPoints(loadedEvacuationPoints.data)
    } catch (loadError) {
      if (isActive()) {
          setError(loadError instanceof Error ? loadError.message : "Gagal memuat detail kejadian.")
      }
    } finally {
      if (isActive()) setIsLoading(false)
    }
  }, [initialIncident, targetId])

  const canEdit = useMemo(() => {
    if (!session || !incident) return false
    if (session.user.role === "admin") return true
    if (session.user.role !== "member") return false
    const aliases = new Set<string>()
    const addAlias = (v?: string | number | null) => {
      if (v === undefined || v === null) return
      const raw = String(v).trim()
      if (!raw) return
      aliases.add(raw)
      const m = raw.match(/^(?:MBR-)?0*([0-9]+)$/i)
      if (m) {
        aliases.add(m[1])
        aliases.add(`MBR-${m[1].padStart(3, "0")}`)
      }
    }
    addAlias(session.user.id)
    addAlias(session.user.memberId)
    addAlias(session.member?.id)
    const rowIds = [
      incident.createdBy,
      incident.reporterMemberId,
      ...(incident.taggedMemberIds || []),
    ]
    return rowIds.some((id) => {
      if (!id) return false
      const raw = String(id).trim()
      if (aliases.has(raw)) return true
      const m = raw.match(/^(?:MBR-)?0*([0-9]+)$/i)
      return Boolean(m && (aliases.has(m[1]) || aliases.has(`MBR-${m[1].padStart(3, "0")}`)))
    })
  }, [incident, session])

  const handleEditSubmit = async (data: import("@/components/report-form").ReportFormData) => {
    if (!session || !incident || !canEdit) return
    const saved = await saveIncidentReportForm(data, session)
    setIncident(saved)
    setIsEditOpen(false)
    onUpdated?.()
    await loadDetail()
  }

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadDetail(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadDetail])

  const summary = useMemo(() => {
    const required = needs.reduce((sum, need) => sum + Number(need.quantityRequired || 0), 0)
    const fulfilled = needs.reduce((sum, need) => sum + Number(need.quantityFulfilled || 0), 0)
    const unmetNeeds = needs.filter((need) => remainingNeed(need) > 0)
    const urgentVictims = victims.filter((victim) => ["injured", "missing", "deceased"].includes(victim.conditionStatus))
    const latestActivity = activityLogs[0]

    return {
      required,
      fulfilled,
      fulfillmentPct: pct(fulfilled, required),
      unmetNeeds,
      urgentVictims,
      latestActivity,
    }
  }, [activityLogs, needs, victims])

  const relatedShelters = useMemo(() => {
    if (!incident) return []
    const sameDistrict = shelters.filter((shelter) => shelter.location?.district === incident.location?.district)
    return (sameDistrict.length ? sameDistrict : shelters)
      .map((shelter) => ({ shelter, distance: distanceKm(incident, shelter) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 4)
  }, [incident, shelters])

  const relatedEvacuationPoints = useMemo(() => {
    if (!incident) return []
    const sameDistrict = evacuationPoints.filter((point) => point.location?.district === incident.location?.district)
    return (sameDistrict.length ? sameDistrict : evacuationPoints)
      .map((point) => ({ point, distance: distanceKm(incident, point) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 4)
  }, [evacuationPoints, incident])

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Memuat detail kejadian...</p>
        </div>
      </div>
    )
  }

  if (error || !incident) {
    return (
      <div className="flex h-full items-center justify-center p-6" role="alert">
        <div className="max-w-md text-center">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-red-500" />
          <h1 className="text-lg font-semibold text-foreground">Detail kejadian tidak tersedia</h1>
          <p className="text-sm font-semibold text-foreground">{error || "Kejadian tidak ditemukan."}</p>
          <button
            type="button"
            onClick={() => void loadDetail()}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    )
  }

  const tabs: Array<{ id: IncidentDetailTab; label: string; count?: number }> = [
    { id: "overview", label: "Ringkasan" },
    { id: "activity", label: "Aktivitas", count: activityLogs.length },
    { id: "needs", label: "Kebutuhan", count: needs.length },
    { id: "victims", label: "Korban", count: victims.length },
    { id: "distribution", label: "Distribusi", count: history.length },
    { id: "photos", label: "Media", count: photos.length },
    { id: "related", label: "Relasi" },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="border-b border-border bg-card px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">ID kejadian: {incident.id}</p>
            <h1 className="line-clamp-2 break-words text-xl font-bold text-foreground" title={incident.title}>{incident.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {INCIDENT_CATEGORY_LABELS[incident.category]} - {incident.location?.district || "-"} - {formatDateTime(incident.dateOccurred)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDetail()}
              className="flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground hover:bg-muted"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Perbarui
              </button>
            )}
            <Link
              href="/dashboard"
              className="hidden h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground hover:bg-muted sm:flex"
            >
              <MapPin className="h-4 w-4" />
              Peta
            </Link>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Tutup detail"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Status kejadian">
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", statusStyle(incident.status))}>
            {INCIDENT_STATUS_LABELS[incident.status]}
          </span>
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", statusStyle(incident.severityLevel))}>
            {SEVERITY_LABELS[incident.severityLevel]}
          </span>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {summary.fulfillmentPct}% kebutuhan terpenuhi
          </span>
          {summary.latestActivity && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              Update terakhir {formatDateTime(summary.latestActivity.createdAt)}
            </span>
          )}
        </div>
      </div>

      <div className="flex overflow-x-auto border-b border-border bg-card px-3" role="tablist" aria-label="Bagian detail kejadian">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="incident-detail-panel"
            className={cn(
              "flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      <div id="incident-detail-panel" role="tabpanel" aria-label={tabs.find((tab) => tab.id === activeTab)?.label} className="min-h-0 flex-1 overflow-y-auto p-5">
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <StatTile icon={<Users className="h-4 w-4" />} label="Korban detail" value={victims.length} />
              <StatTile icon={<Package className="h-4 w-4" />} label="Kebutuhan belum penuh" value={summary.unmetNeeds.length} tone="bg-amber-100 text-amber-700" />
              <StatTile icon={<Activity className="h-4 w-4" />} label="Aktivitas lapangan" value={activityLogs.length} tone="bg-blue-100 text-blue-700" />
              <StatTile icon={<Camera className="h-4 w-4" />} label="Lampiran media" value={photos.length} tone="bg-pink-100 text-pink-700" />
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
              <section className="rounded-lg border border-border bg-card p-4">
                <h2 className="text-sm font-bold text-foreground">Informasi Utama</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{incident.description || "-"}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Pelapor</p>
                    <p className="text-sm font-semibold text-foreground">{incident.reporterName || "-"}</p>
                    <p className="text-xs text-muted-foreground">{incident.reporterCallsign || "-"}</p>
                    <p className="mt-1 text-xs text-foreground">Telepon: {incident.reporterManualPhone || "-"}</p>
                  </div>
                  <div className="rounded-lg bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Penanganan</p>
                    <p className="text-sm font-semibold text-foreground">{INCIDENT_STATUS_LABELS[incident.status]}</p>
               <p className="text-xs text-muted-foreground">Diperbarui {formatDateTime(incident.updatedAt)}</p>
                  </div>
                </div>
              </section>

              <section className="rounded-lg border border-border bg-card p-4">
                <h2 className="text-sm font-bold text-foreground">Lokasi / Marker</h2>
                <div className="mt-3 rounded-lg border border-border bg-muted/30 p-4">
                  <div className="relative h-36 overflow-hidden rounded-lg bg-[linear-gradient(135deg,#e0f2fe_0%,#f8fafc_50%,#dcfce7_100%)]">
                    <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-500 text-white shadow-lg">
                      <MapPin className="h-6 w-6" />
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-medium text-foreground">{incident.location?.fullAddress || "-"}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {incident.location?.latitude}, {incident.location?.longitude}
                  </p>
                </div>
              </section>
            </div>

            <div className="grid gap-3 md:grid-cols-4">
              <StatTile icon={<Users className="h-4 w-4" />} label="Terdampak" value={incident.victimsSummary?.totalAffected || 0} tone="bg-blue-100 text-blue-700" />
              <StatTile icon={<Home className="h-4 w-4" />} label="Mengungsi" value={incident.victimsSummary?.totalEvacuated || 0} tone="bg-amber-100 text-amber-700" />
              <StatTile icon={<Shield className="h-4 w-4" />} label="Luka" value={incident.victimsSummary?.totalInjured || 0} tone="bg-orange-100 text-orange-700" />
              <StatTile icon={<AlertTriangle className="h-4 w-4" />} label="Meninggal" value={incident.victimsSummary?.totalDeceased || 0} tone="bg-red-100 text-red-700" />
            </div>

            <IncidentImpactSummary incident={incident} />

            <section className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between text-sm">
                <h2 className="font-bold text-foreground">Progress Distribusi Kebutuhan</h2>
                <span className="font-semibold text-primary">{summary.fulfillmentPct}%</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, summary.fulfillmentPct)}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {summary.fulfilled} dari {summary.required} total unit kebutuhan tercatat sudah terpenuhi.
              </p>
            </section>
          </div>
        )}

        {activeTab === "activity" && (
          <section className="space-y-3">
            {activityLogs.length === 0 ? (
              <EmptyState label="Belum ada aktivitas lapangan." />
            ) : (
              activityLogs.map((log) => (
                <div key={log.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        {ACTIVITY_LOG_TYPE_LABELS[log.type]}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-foreground">{log.title}</h3>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{log.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">oleh {log.createdBy}</p>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === "needs" && (
          <section className="space-y-3">
            {needs.length === 0 ? (
              <EmptyState label="Belum ada kebutuhan tercatat." />
            ) : (
              needs.map((need) => {
                const fulfilledPct = pct(Number(need.quantityFulfilled || 0), Number(need.quantityRequired || 0))
                return (
                  <div key={need.id} className="rounded-lg border border-border bg-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusStyle(need.priorityLevel))}>
                          {NEED_PRIORITY_LABELS[need.priorityLevel]}
                        </span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          {NEED_CATEGORY_LABELS[need.category]}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">{need.id}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-foreground">{need.itemName}</h3>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className={cn("h-full rounded-full", fulfilledPct >= 100 ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${Math.min(100, fulfilledPct)}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-foreground">
                        {need.quantityFulfilled}/{need.quantityRequired} {need.unit}
                      </span>
                    </div>
                    {need.notes && <p className="mt-2 text-xs text-muted-foreground">{need.notes}</p>}
                  </div>
                )
              })
            )}
          </section>
        )}

        {activeTab === "victims" && (
          <section className="space-y-3">
            {victims.length === 0 ? (
              <EmptyState label="Belum ada data korban detail." />
            ) : (
              victims.map((victim) => (
                <div key={victim.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusStyle(victim.conditionStatus))}>
                        {CONDITION_STATUS_LABELS[victim.conditionStatus]}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-foreground">{victim.fullName}</h3>
                    </div>
                    <span className="text-xs text-muted-foreground">{victim.id}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {victim.ageRange || "-"} - {victim.gender} - {victim.evacuationLocation || "Lokasi evakuasi belum tercatat"}
                  </p>
                  {victim.notes && <p className="mt-2 text-sm text-muted-foreground">{victim.notes}</p>}
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === "distribution" && (
          <section className="space-y-3">
            {history.length === 0 ? (
              <EmptyState label="Belum ada riwayat distribusi/pemenuhan kebutuhan." />
            ) : (
              history.map((item) => {
                const need = needs.find((candidate) => candidate.id === item.needId)
                return (
                  <div key={item.id} className="rounded-lg border border-border bg-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-foreground">{need?.itemName || item.needId}</h3>
                        <p className="text-xs text-muted-foreground">oleh {item.updatedBy || "-"}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDateTime(item.changedAt)}</span>
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
                        Kebutuhan: <strong className="text-foreground">{item.previousQuantityRequired}</strong>
                        <ArrowRight className="mx-1 inline h-3 w-3" />
                        <strong className="text-foreground">{item.newQuantityRequired}</strong>
                      </div>
                      <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
                        Terpenuhi: <strong className="text-foreground">{item.previousQuantityFulfilled}</strong>
                        <ArrowRight className="mx-1 inline h-3 w-3" />
                        <strong className="text-emerald-700">{item.newQuantityFulfilled}</strong>
                      </div>
                    </div>
                    {item.notes && <p className="mt-2 text-sm text-muted-foreground">{item.notes}</p>}
                  </div>
                )
              })
            )}
          </section>
        )}

        {activeTab === "photos" && (
          <section>
            {photos.length === 0 ? (
              <EmptyState label="Belum ada foto atau video." />
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {photos.map((photo) => {
                  const mediaLabel = photo.mediaType === "video" ? "Video kejadian" : "Foto kejadian"

                  return (
                  <figure key={photo.id} className="overflow-hidden rounded-lg border border-border bg-card">
                    <div className="relative h-44 w-full">
                      {photo.mediaType === "video" ? (
                        <ProtectedIncidentVideo photo={photo} className="h-full w-full object-cover" />
                      ) : (
                        <button
                          type="button"
                          className="block h-full w-full cursor-zoom-in text-left"
                          onClick={() => setSelectedPhoto(photo)}
                          aria-label={`Buka ${photo.caption || "foto kejadian"} dalam pratinjau`}
                        >
                          <SafeIncidentImage
                            photo={photo}
                            alt={photo.caption || "Foto kejadian"}
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            className="object-cover"
                          />
                        </button>
                      )}
                    </div>
                    <figcaption className="p-3">
                       <p className="text-sm font-medium text-foreground">{photo.caption || mediaLabel}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {photo.uploadedBy} - {formatDateTime(photo.uploadedAt)}
                      </p>
                    </figcaption>
                  </figure>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === "related" && (
          <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Home className="h-4 w-4 text-primary" />
                Posko Terkait
              </h2>
              <div className="mt-3 space-y-3">
                {relatedShelters.length === 0 ? (
                  <EmptyState label="Belum ada posko terkait." />
                ) : (
                  relatedShelters.map(({ shelter, distance }) => (
                    <div key={shelter.id} className="rounded-lg border border-border p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-foreground">{shelter.name}</p>
                          <p className="text-xs text-muted-foreground">{shelter.location?.fullAddress || "-"}</p>
                        </div>
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusStyle(shelter.status))}>
                          {SHELTER_STATUS_LABELS[shelter.status]}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                         {Number.isFinite(distance) ? `${distance.toFixed(1)} km dari kejadian` : "Jarak belum dapat dihitung"} - {shelter.capacity?.occupied || 0}/{shelter.capacity?.total || 0} terisi
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Navigation2 className="h-4 w-4 text-primary" />
                Titik Evakuasi Terkait
              </h2>
              <div className="mt-3 space-y-3">
                {relatedEvacuationPoints.length === 0 ? (
                  <EmptyState label="Belum ada titik evakuasi terkait." />
                ) : (
                  relatedEvacuationPoints.map(({ point, distance }) => (
                    <div key={point.id} className="rounded-lg border border-border p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-foreground">{point.name}</p>
                          <p className="text-xs text-muted-foreground">{point.location?.fullAddress || "-"}</p>
                        </div>
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusStyle(point.status))}>
                          {EVACUATION_POINT_STATUS_LABELS[point.status]}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                         {Number.isFinite(distance) ? `${distance.toFixed(1)} km dari kejadian` : "Jarak belum dapat dihitung"} - {point.capacity?.currentOccupancy || 0}/{point.capacity?.estimatedCapacity || 0} orang
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      {selectedPhoto && <PhotoLightbox photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />}

      {isEditOpen && session && (
        <ReportForm
          session={session}
          initialIncident={incident}
          onClose={() => setIsEditOpen(false)}
          onSubmit={handleEditSubmit}
        />
      )}
    </div>
  )
}
