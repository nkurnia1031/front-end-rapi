"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type React from "react"
import Link from "next/link"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Home,
  Loader2,
  MapPin,
  Navigation2,
  Package,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react"
import type {
  ActivityLog,
  EvacuationPoint,
  Incident,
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
import { getShelterService } from "@/api/ShelterApi"
import { getVictimService } from "@/api/VictimApi"
import { IncidentImpactSummary } from "@/components/incident-impact-summary"
import { cn } from "@/lib/utils"

type OverviewTab = "incidents" | "needs" | "victims" | "distribution" | "shelters" | "evacuation"

interface OperationsData {
  incidents: Incident[]
  activityLogs: ActivityLog[]
  needs: Need[]
  history: NeedDistributionHistory[]
  victims: Victim[]
  shelters: Shelter[]
  evacuationPoints: EvacuationPoint[]
}

const emptyData: OperationsData = {
  incidents: [],
  activityLogs: [],
  needs: [],
  history: [],
  victims: [],
  shelters: [],
  evacuationPoints: [],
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

function ageHours(value?: string) {
  if (!value) return Number.POSITIVE_INFINITY
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY
  return (Date.now() - date.getTime()) / 36e5
}

function remainingNeed(need: Need) {
  return Math.max(0, Number(need.quantityRequired || 0) - Number(need.quantityFulfilled || 0))
}

function fulfillmentPct(need: Need) {
  const required = Number(need.quantityRequired || 0)
  return required > 0 ? Math.round((Number(need.quantityFulfilled || 0) / required) * 100) : 0
}

function capacityPct(occupied: number, total: number) {
  return total > 0 ? Math.round((occupied / total) * 100) : 0
}

function groupCount<T extends string>(items: T[]) {
  return items.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] || 0) + 1
    return acc
  }, {})
}

function statusTone(value: string) {
  const tones: Record<string, string> = {
    urgent: "bg-red-100 text-red-700",
    reported: "bg-red-100 text-red-700",
    high: "bg-red-100 text-red-700",
    deceased: "bg-red-100 text-red-700",
    full: "bg-red-100 text-red-700",
    on_progress: "bg-amber-100 text-amber-700",
    medium: "bg-amber-100 text-amber-700",
    injured: "bg-amber-100 text-amber-700",
    verified: "bg-blue-100 text-blue-700",
    missing: "bg-blue-100 text-blue-700",
    completed: "bg-emerald-100 text-emerald-700",
    low: "bg-emerald-100 text-emerald-700",
    safe: "bg-emerald-100 text-emerald-700",
    active: "bg-emerald-100 text-emerald-700",
    operational: "bg-emerald-100 text-emerald-700",
    inactive: "bg-gray-100 text-gray-700",
    closed: "bg-gray-100 text-gray-700",
  }

  return tones[value] || "bg-muted text-muted-foreground"
}

function Badge({ value, label }: { value: string; label: string }) {
  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusTone(value))}>{label}</span>
}

function KpiCard({
  icon,
  label,
  value,
  helper,
  tone = "bg-primary/10 text-primary",
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  helper?: string
  tone?: string
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", tone)}>{icon}</div>
        <div className="min-w-0">
          <p className="tabular-nums text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
      {helper && <p className="mt-3 text-xs text-muted-foreground">{helper}</p>}
    </div>
  )
}

function MetricBar({ label, value, total, unit }: { label: string; value: number; total: number; unit?: string }) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-3 text-xs">
        <span className="truncate text-muted-foreground">{label}</span>
        <span className="tabular-nums font-semibold text-foreground">{value}{unit ? ` ${unit}` : ""}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, percentage)}%` }} />
      </div>
    </div>
  )
}

function CapacityBar({ occupied, total }: { occupied: number; total: number }) {
  const percentage = capacityPct(occupied, total)
  const tone = percentage >= 100 ? "bg-red-500" : percentage >= 85 ? "bg-amber-500" : "bg-emerald-500"
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="tabular-nums font-medium text-foreground">{occupied}/{total}</span>
        <span className="tabular-nums text-muted-foreground">{percentage}% kapasitas</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${Math.min(100, percentage)}%` }} />
      </div>
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-border bg-card px-4 text-center text-sm text-muted-foreground" role="status">
      {label}
    </div>
  )
}

function DrilldownLinks({ links }: { links: Array<{ label: string; href: string }> }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {links.map((link) => (
        <Link
          key={`${link.label}-${link.href}`}
          href={link.href}
          className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
        >
          {link.label}
        </Link>
      ))}
    </div>
  )
}

export function OperationsOverview() {
  const [data, setData] = useState<OperationsData>(emptyData)
  const [activeTab, setActiveTab] = useState<OverviewTab>("incidents")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)

  const loadData = useCallback(async (isActive: () => boolean = () => true) => {
    if (!isActive()) return

    setIsLoading(true)
    setError("")
    try {
      const [incidents, activityLogs, needs, history, victims, shelters, evacuationPoints] = await Promise.all([
        getIncidentService().list({ limit: "all", sortBy: "createdAt", sortWith: "DESC" }),
        getActivityLogService().list({ limit: "all", sortBy: "createdAt", sortWith: "DESC" }),
        getNeedService().list({ limit: "all", sortBy: "id", sortWith: "ASC" }),
        getNeedDistributionHistoryService().list({ limit: "all", sortBy: "changedAt", sortWith: "DESC" }),
        getVictimService().list({ limit: "all", sortBy: "id", sortWith: "ASC" }),
        getShelterService().list({ limit: "all", sortBy: "id", sortWith: "ASC" }),
        getEvacuationPointService().list({ limit: "all", sortBy: "id", sortWith: "ASC" }),
      ])
      if (!isActive()) return

      setData({
        incidents: incidents.data,
        activityLogs: activityLogs.data,
        needs: needs.data,
        history: history.data,
        victims: victims.data,
        shelters: shelters.data,
        evacuationPoints: evacuationPoints.data,
      })
      setHasLoadedOnce(true)
    } catch (loadError) {
      if (isActive()) {
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat operations overview.")
      }
    } finally {
      if (isActive()) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadData(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadData])

  const model = useMemo(() => {
    const incidentMap = new Map(data.incidents.map((incident) => [incident.id, incident]))
    const needsByIncident = new Map<string, Need[]>()
    const victimsByIncident = new Map<string, Victim[]>()
    const logsByIncident = new Map<string, ActivityLog[]>()

    data.needs.forEach((need) => {
      const rows = needsByIncident.get(need.incidentId) || []
      rows.push(need)
      needsByIncident.set(need.incidentId, rows)
    })

    data.victims.forEach((victim) => {
      const rows = victimsByIncident.get(victim.incidentId) || []
      rows.push(victim)
      victimsByIncident.set(victim.incidentId, rows)
    })

    data.activityLogs.forEach((log) => {
      const rows = logsByIncident.get(log.incidentId) || []
      rows.push(log)
      logsByIncident.set(log.incidentId, rows)
    })

    const activeIncidents = data.incidents.filter((incident) => incident.status !== "completed")
    const urgentIncidents = data.incidents.filter((incident) => incident.status === "urgent" || incident.severityLevel === "high")
    const handled = data.incidents.filter((incident) => incident.status === "completed")
    const unhandled = data.incidents.filter((incident) => ["reported", "urgent"].includes(incident.status))
    const noRecentActivity = data.incidents.filter((incident) => {
      const latestLog = (logsByIncident.get(incident.id) || [])[0]
      return incident.status !== "completed" && (!latestLog || ageHours(latestLog.createdAt) > 24)
    })

    const incidentAttention = activeIncidents
      .map((incident) => {
        const incidentNeeds = needsByIncident.get(incident.id) || []
        const incidentVictims = victimsByIncident.get(incident.id) || []
        const latestLog = (logsByIncident.get(incident.id) || [])[0]
        const unmet = incidentNeeds.reduce((sum, need) => sum + remainingNeed(need), 0)
        const urgentVictims = incidentVictims.filter((victim) => ["injured", "missing", "deceased"].includes(victim.conditionStatus)).length
        const stale = !latestLog || ageHours(latestLog.createdAt) > 24
        const score =
          (incident.status === "urgent" ? 50 : 0) +
          (incident.severityLevel === "high" ? 35 : incident.severityLevel === "medium" ? 15 : 5) +
          Math.min(30, unmet) +
          urgentVictims * 8 +
          (stale ? 18 : 0)

        return { incident, unmet, urgentVictims, latestLog, stale, score }
      })
      .sort((a, b) => b.score - a.score)

    const totalRequired = data.needs.reduce((sum, need) => sum + Number(need.quantityRequired || 0), 0)
    const totalFulfilled = data.needs.reduce((sum, need) => sum + Number(need.quantityFulfilled || 0), 0)
    const unmetNeeds = data.needs.filter((need) => remainingNeed(need) > 0)
    const criticalUnmetNeeds = unmetNeeds.filter((need) => need.priorityLevel === "high")
    const needsByCategory = Object.entries(
      data.needs.reduce<Record<string, { count: number; remaining: number }>>((acc, need) => {
        const current = acc[need.category] || { count: 0, remaining: 0 }
        current.count += 1
        current.remaining += remainingNeed(need)
        acc[need.category] = current
        return acc
      }, {})
    ).sort((a, b) => b[1].remaining - a[1].remaining)

    const victimsByCondition = groupCount(data.victims.map((victim) => victim.conditionStatus))
    const victimsRequiringFollowUp = data.victims.filter((victim) => ["injured", "missing", "deceased"].includes(victim.conditionStatus))

    const completedNeeds = data.needs.filter((need) => remainingNeed(need) === 0)
    const delayedNeeds = unmetNeeds.filter((need) => need.priorityLevel === "high" && ageHours(need.updatedAt || need.createdAt) > 24)
    const distributionLogs = data.activityLogs
      .filter((log) => ["distribution", "reception"].includes(log.type))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const sheltersNearCapacity = data.shelters
      .filter((shelter) => {
        const percentage = capacityPct(shelter.capacity?.occupied || 0, shelter.capacity?.total || 0)
        return shelter.status === "full" || percentage >= 85
      })
      .sort((a, b) => capacityPct(b.capacity?.occupied || 0, b.capacity?.total || 0) - capacityPct(a.capacity?.occupied || 0, a.capacity?.total || 0))

    const evacuationOverloaded = data.evacuationPoints
      .filter((point) => capacityPct(point.capacity?.currentOccupancy || 0, point.capacity?.estimatedCapacity || 0) >= 85)
      .sort((a, b) => capacityPct(b.capacity?.currentOccupancy || 0, b.capacity?.estimatedCapacity || 0) - capacityPct(a.capacity?.currentOccupancy || 0, a.capacity?.estimatedCapacity || 0))

    const areaLoad = Object.values(
      data.incidents.reduce<Record<string, { area: string; incidents: number; active: number; unmet: number; victims: number }>>((acc, incident) => {
        const area = incident.location?.district || "Tidak diketahui"
        const row = acc[area] || { area, incidents: 0, active: 0, unmet: 0, victims: 0 }
        row.incidents += 1
        row.active += incident.status !== "completed" ? 1 : 0
        row.unmet += (needsByIncident.get(incident.id) || []).reduce((sum, need) => sum + remainingNeed(need), 0)
        row.victims += (victimsByIncident.get(incident.id) || []).filter((victim) => ["injured", "missing", "deceased"].includes(victim.conditionStatus)).length
        acc[area] = row
        return acc
      }, {})
    ).sort((a, b) => b.active * 10 + b.unmet + b.victims * 3 - (a.active * 10 + a.unmet + a.victims * 3))

    return {
      incidentMap,
      needsByIncident,
      victimsByIncident,
      logsByIncident,
      activeIncidents,
      urgentIncidents,
      handled,
      unhandled,
      noRecentActivity,
      incidentAttention,
      totalRequired,
      totalFulfilled,
      unmetNeeds,
      criticalUnmetNeeds,
      needsByCategory,
      victimsByCondition,
      victimsRequiringFollowUp,
      completedNeeds,
      delayedNeeds,
      distributionLogs,
      sheltersNearCapacity,
      evacuationOverloaded,
      areaLoad,
      incidentsByStatus: groupCount(data.incidents.map((incident) => incident.status)),
      incidentsBySeverity: groupCount(data.incidents.map((incident) => incident.severityLevel)),
      incidentsByCategory: groupCount(data.incidents.map((incident) => incident.category)),
    }
  }, [data])

  if (isLoading && !hasLoadedOnce) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Memuat decision overview...</p>
        </div>
      </div>
    )
  }

  if (error && !hasLoadedOnce) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="max-w-md text-center">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-red-500" />
          <p className="text-sm font-semibold text-foreground">{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    )
  }

  const tabs: Array<{ id: OverviewTab; label: string; count?: number }> = [
    { id: "incidents", label: "Kejadian", count: data.incidents.length },
    { id: "needs", label: "Kebutuhan", count: data.needs.length },
    { id: "victims", label: "Korban", count: data.victims.length },
    { id: "distribution", label: "Distribusi", count: model.distributionLogs.length },
    { id: "shelters", label: "Posko", count: data.shelters.length },
    { id: "evacuation", label: "Titik Evakuasi", count: data.evacuationPoints.length },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="border-b border-border bg-card px-5 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">Ringkasan Operasi</h1>
            <p className="text-sm text-muted-foreground">
              Ringkasan beban kejadian, kebutuhan yang belum terpenuhi, tindak lanjut korban, distribusi, dan risiko kapasitas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="flex h-9 w-fit items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" />
            {isLoading ? "Memperbarui..." : "Perbarui data"}
          </button>
        </div>
      </div>

      {isLoading && hasLoadedOnce && (
        <div className="border-b border-primary/20 bg-primary/5 px-5 py-2 text-xs text-primary" role="status">
          Memperbarui data. Tampilan dan hasil terakhir tetap tersedia.
        </div>
      )}
      {error && hasLoadedOnce && (
        <div className="mx-5 mt-4 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          <span>Gagal memperbarui data: {error}</span>
          <button type="button" onClick={() => void loadData()} className="shrink-0 font-semibold underline">Coba lagi</button>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard icon={<Activity className="h-5 w-5" />} label="Kejadian aktif" value={model.activeIncidents.length} helper={`${model.urgentIncidents.length} prioritas tinggi/mendesak`} tone="bg-red-100 text-red-700" />
          <KpiCard icon={<Package className="h-5 w-5" />} label="Kebutuhan belum terpenuhi" value={model.unmetNeeds.length} helper={`${model.criticalUnmetNeeds.length} kesenjangan prioritas tinggi`} tone="bg-amber-100 text-amber-700" />
          <KpiCard icon={<Users className="h-5 w-5" />} label="Tindak lanjut korban" value={model.victimsRequiringFollowUp.length} helper={`${data.victims.length} total data korban`} tone="bg-blue-100 text-blue-700" />
          <KpiCard icon={<Home className="h-5 w-5" />} label="Peringatan kapasitas" value={model.sheltersNearCapacity.length + model.evacuationOverloaded.length} helper="Posko atau titik evakuasi mendekati/melewati kapasitas" tone="bg-emerald-100 text-emerald-700" />
        </div>

        <div className="mb-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-lg border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <ShieldAlert className="h-4 w-4 text-red-600" />
                Perlu Perhatian Segera
              </h2>
              <Link href="/dashboard/incidents" className="text-xs font-medium text-primary hover:underline">Buka kejadian</Link>
            </div>
            <div className="space-y-3">
              {model.incidentAttention.slice(0, 5).map(({ incident, unmet, urgentVictims, stale }) => (
                <div key={incident.id} className="rounded-lg border border-border p-3">
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <Link href={`/dashboard/incidents/${incident.id}`} className="font-semibold text-foreground hover:text-primary">{incident.title}</Link>
                      <p className="mt-1 text-xs text-muted-foreground">{incident.location?.district || "-"} - {INCIDENT_CATEGORY_LABELS[incident.category]}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-1.5">
                      <Badge value={incident.status} label={INCIDENT_STATUS_LABELS[incident.status]} />
                      <Badge value={incident.severityLevel} label={SEVERITY_LABELS[incident.severityLevel]} />
                    </div>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs text-muted-foreground md:grid-cols-3">
                    <span className="tabular-nums">{unmet} unit belum terpenuhi</span>
                    <span className="tabular-nums">{urgentVictims} tindak lanjut korban</span>
                    <span className={stale ? "font-semibold text-red-600" : ""}>{stale ? "Belum ada pembaruan baru" : "Baru diperbarui"}</span>
                  </div>
                  <IncidentImpactSummary incident={incident} compact className="mt-2" />
                  <DrilldownLinks
                    links={[
                      { label: "Detail", href: `/dashboard/incidents/${incident.id}` },
                      { label: "Perbarui", href: `/dashboard/incidents?edit=${incident.id}` },
                      { label: "Kebutuhan", href: `/dashboard/incidents/${incident.id}?tab=needs` },
                      { label: "Korban", href: `/dashboard/incidents/${incident.id}?tab=victims` },
                    ]}
                  />
                </div>
              ))}
              {model.incidentAttention.length === 0 && <EmptyState label="Tidak ada kejadian aktif yang memerlukan perhatian." />}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
              <TrendingUp className="h-4 w-4 text-primary" />
              Beban Operasi per Wilayah
            </h2>
            <div className="space-y-3">
              {model.areaLoad.slice(0, 6).map((area) => (
                <div key={area.area} className="rounded-lg border border-border p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{area.area}</p>
                    <span className="tabular-nums text-xs text-muted-foreground">{area.active} aktif / {area.incidents} total</span>
                  </div>
                  <div className="grid gap-2 text-xs text-muted-foreground">
                    <MetricBar label="Tekanan kejadian aktif" value={area.active} total={Math.max(1, model.activeIncidents.length)} unit="kejadian" />
                    <MetricBar label="Kesenjangan kebutuhan" value={area.unmet} total={Math.max(1, model.unmetNeeds.reduce((sum, need) => sum + remainingNeed(need), 0))} unit="unit" />
                  </div>
              <DrilldownLinks links={[{ label: "Buka kejadian wilayah", href: `/dashboard/incidents?district=${encodeURIComponent(area.area)}` }]} />
                </div>
              ))}
              {model.areaLoad.length === 0 && <EmptyState label="Belum ada data beban wilayah." />}
            </div>
          </section>
        </div>

        <div className="mb-4 flex overflow-x-auto rounded-lg border border-border bg-card p-1" role="tablist" aria-label="Bagian ringkasan operasi">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`operations-panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
                activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
              {tab.count !== undefined && <span className="rounded-full bg-background/20 px-1.5 text-[10px]">{tab.count}</span>}
            </button>
          ))}
        </div>

        {activeTab === "incidents" && (
          <div id="operations-panel-incidents" role="tabpanel" className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Ringkasan Kejadian</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <KpiCard icon={<Activity className="h-4 w-4" />} label="Total kejadian" value={data.incidents.length} />
                <KpiCard icon={<Clock className="h-4 w-4" />} label="Kejadian aktif" value={model.activeIncidents.length} tone="bg-amber-100 text-amber-700" />
                <KpiCard icon={<AlertTriangle className="h-4 w-4" />} label="Mendesak/prioritas tinggi" value={model.urgentIncidents.length} tone="bg-red-100 text-red-700" />
                <KpiCard icon={<CheckCircle2 className="h-4 w-4" />} label="Kejadian tertangani" value={model.handled.length} tone="bg-emerald-100 text-emerald-700" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Menurut status</p>
                  {Object.entries(model.incidentsByStatus).map(([status, count]) => (
                    <MetricBar key={status} label={INCIDENT_STATUS_LABELS[status as keyof typeof INCIDENT_STATUS_LABELS] || status} value={count} total={data.incidents.length} />
                  ))}
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Menurut tingkat keparahan</p>
                  {Object.entries(model.incidentsBySeverity).map(([severity, count]) => (
                    <MetricBar key={severity} label={SEVERITY_LABELS[severity as keyof typeof SEVERITY_LABELS] || severity} value={count} total={data.incidents.length} />
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Belum Ada Aktivitas Terbaru</h2>
              <div className="space-y-3">
                {model.noRecentActivity.slice(0, 8).map((incident) => (
                  <div key={incident.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
                    <div>
                      <Link href={`/dashboard/incidents/${incident.id}`} className="text-sm font-semibold text-foreground hover:text-primary">{incident.title}</Link>
                      <p className="text-xs text-muted-foreground">{incident.location?.district || "-"} - updated {formatDateTime(incident.updatedAt)}</p>
                      <DrilldownLinks
                        links={[
                          { label: "Detail", href: `/dashboard/incidents/${incident.id}` },
                          { label: "Perbarui", href: `/dashboard/incidents?edit=${incident.id}` },
                          { label: "Aktivitas", href: `/dashboard/incidents/${incident.id}?tab=activity` },
                        ]}
                      />
                    </div>
                    <Badge value={incident.status} label={INCIDENT_STATUS_LABELS[incident.status]} />
                  </div>
                ))}
                {model.noRecentActivity.length === 0 && <EmptyState label="Semua kejadian aktif memiliki aktivitas terbaru." />}
              </div>
            </section>
          </div>
        )}

        {activeTab === "needs" && (
          <div id="operations-panel-needs" role="tabpanel" className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Ringkasan Kebutuhan</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <KpiCard icon={<Package className="h-4 w-4" />} label="Total kebutuhan" value={data.needs.length} />
                <KpiCard icon={<AlertTriangle className="h-4 w-4" />} label="Belum terpenuhi (kritis)" value={model.criticalUnmetNeeds.length} tone="bg-red-100 text-red-700" />
                <KpiCard icon={<CheckCircle2 className="h-4 w-4" />} label="Unit terpenuhi" value={model.totalFulfilled} tone="bg-emerald-100 text-emerald-700" />
                <KpiCard icon={<Clock className="h-4 w-4" />} label="Unit belum terpenuhi" value={Math.max(0, model.totalRequired - model.totalFulfilled)} tone="bg-amber-100 text-amber-700" />
              </div>
              <div className="mt-4 space-y-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Kebutuhan menurut kategori</p>
                {model.needsByCategory.map(([category, stats]) => (
                  <MetricBar key={category} label={`${NEED_CATEGORY_LABELS[category as keyof typeof NEED_CATEGORY_LABELS] || category} (${stats.count})`} value={stats.remaining} total={Math.max(1, model.totalRequired - model.totalFulfilled)} unit="unit" />
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Kebutuhan yang Perlu Ditindaklanjuti</h2>
              <div className="space-y-3">
                {model.unmetNeeds
                  .slice()
                  .sort((a, b) => (b.priorityLevel === "high" ? 1 : 0) - (a.priorityLevel === "high" ? 1 : 0) || remainingNeed(b) - remainingNeed(a))
                  .slice(0, 10)
                  .map((need) => {
                    const incident = model.incidentMap.get(need.incidentId)
                    return (
                      <div key={need.id} className="rounded-lg border border-border p-3">
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-foreground">{need.itemName}</p>
                            <p className="text-xs text-muted-foreground">
                              {incident?.title || need.incidentId} - {incident?.location?.district || "-"}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-1.5">
                            <Badge value={need.priorityLevel} label={NEED_PRIORITY_LABELS[need.priorityLevel]} />
                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{NEED_CATEGORY_LABELS[need.category]}</span>
                          </div>
                        </div>
                        <div className="mt-3">
                          <CapacityBar occupied={need.quantityFulfilled} total={need.quantityRequired} />
                        </div>
                        <p className="mt-2 tabular-nums text-xs text-muted-foreground">Sisa {remainingNeed(need)} {need.unit}</p>
                        <DrilldownLinks
                          links={[
                            { label: "Detail kebutuhan", href: `/dashboard/incidents/${need.incidentId}?tab=needs&needId=${need.id}` },
                            { label: "Kejadian", href: `/dashboard/incidents/${need.incidentId}` },
                            { label: "Distribusi", href: `/dashboard/incidents/${need.incidentId}?tab=distribution&needId=${need.id}` },
                          ]}
                        />
                      </div>
                    )
                  })}
                {model.unmetNeeds.length === 0 && <EmptyState label="Semua kebutuhan yang tercatat sudah terpenuhi." />}
              </div>
            </section>
          </div>
        )}

        {activeTab === "victims" && (
          <div id="operations-panel-victims" role="tabpanel" className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Ringkasan Korban</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <KpiCard icon={<Users className="h-4 w-4" />} label="Total korban" value={data.victims.length} />
                <KpiCard icon={<AlertTriangle className="h-4 w-4" />} label="Tindak lanjut mendesak" value={model.victimsRequiringFollowUp.length} tone="bg-red-100 text-red-700" />
              </div>
              <div className="mt-4 space-y-3">
                {Object.entries(model.victimsByCondition).map(([condition, count]) => (
                  <MetricBar key={condition} label={CONDITION_STATUS_LABELS[condition as keyof typeof CONDITION_STATUS_LABELS] || condition} value={count} total={data.victims.length} />
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Korban yang Perlu Ditindaklanjuti</h2>
              <div className="space-y-3">
                {model.victimsRequiringFollowUp.slice(0, 12).map((victim) => {
                  const incident = model.incidentMap.get(victim.incidentId)
                  return (
                    <div key={victim.id} className="flex flex-col gap-2 rounded-lg border border-border p-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{victim.fullName}</p>
                        <p className="text-xs text-muted-foreground">
                          {incident?.title || victim.incidentId} - {victim.evacuationLocation || "Lokasi follow-up belum tercatat"}
                        </p>
                        <DrilldownLinks
                          links={[
                            { label: "Detail korban", href: `/dashboard/incidents/${victim.incidentId}?tab=victims&victimId=${victim.id}` },
                            { label: "Kejadian", href: `/dashboard/incidents/${victim.incidentId}` },
                          ]}
                        />
                      </div>
                      <Badge value={victim.conditionStatus} label={CONDITION_STATUS_LABELS[victim.conditionStatus]} />
                    </div>
                  )
                })}
                {model.victimsRequiringFollowUp.length === 0 && <EmptyState label="Tidak ada antrean tindak lanjut korban." />}
              </div>
            </section>
          </div>
        )}

        {activeTab === "distribution" && (
          <div id="operations-panel-distribution" role="tabpanel" className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Ringkasan Distribusi</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <KpiCard icon={<Clock className="h-4 w-4" />} label="Kebutuhan menunggu" value={model.unmetNeeds.length} tone="bg-amber-100 text-amber-700" />
                <KpiCard icon={<CheckCircle2 className="h-4 w-4" />} label="Kebutuhan selesai" value={model.completedNeeds.length} tone="bg-emerald-100 text-emerald-700" />
                <KpiCard icon={<AlertTriangle className="h-4 w-4" />} label="Prioritas tinggi terlambat" value={model.delayedNeeds.length} tone="bg-red-100 text-red-700" />
              </div>
              <div className="mt-4 space-y-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Kesenjangan diminta dan didistribusikan</p>
                {model.unmetNeeds.slice(0, 8).map((need) => (
                  <div key={need.id} className="rounded-lg border border-border p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-foreground">{need.itemName}</p>
                      <span className="tabular-nums text-xs text-muted-foreground">Kesenjangan {remainingNeed(need)} {need.unit}</span>
                    </div>
                    <CapacityBar occupied={need.quantityFulfilled} total={need.quantityRequired} />
                    <DrilldownLinks
                      links={[
                        { label: "Detail kebutuhan", href: `/dashboard/incidents/${need.incidentId}?tab=needs&needId=${need.id}` },
                        { label: "Detail distribusi", href: `/dashboard/incidents/${need.incidentId}?tab=distribution&needId=${need.id}` },
                      ]}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Aktivitas Distribusi Terbaru</h2>
              <div className="space-y-3">
                {model.distributionLogs.slice(0, 10).map((log) => {
                  const incident = model.incidentMap.get(log.incidentId)
                  return (
                    <div key={log.id} className="rounded-lg border border-border p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                            {ACTIVITY_LOG_TYPE_LABELS[log.type]}
                          </span>
                          <p className="mt-2 text-sm font-semibold text-foreground">{log.title}</p>
                          <p className="text-xs text-muted-foreground">{incident?.title || log.incidentId}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">{log.description}</p>
                      <DrilldownLinks
                        links={[
                          { label: "Detail distribusi", href: `/dashboard/incidents/${log.incidentId}?tab=distribution&logId=${log.id}` },
                          { label: "Log aktivitas", href: `/dashboard/incidents/${log.incidentId}?tab=activity&logId=${log.id}` },
                          { label: "Kejadian", href: `/dashboard/incidents/${log.incidentId}` },
                        ]}
                      />
                    </div>
                  )
                })}
                {model.distributionLogs.length === 0 && <EmptyState label="Belum ada aktivitas distribusi." />}
              </div>
            </section>
          </div>
        )}

        {activeTab === "shelters" && (
          <div id="operations-panel-shelters" role="tabpanel" className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Ringkasan Posko</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <KpiCard icon={<Home className="h-4 w-4" />} label="Total posko" value={data.shelters.length} />
                <KpiCard icon={<CheckCircle2 className="h-4 w-4" />} label="Posko aktif" value={data.shelters.filter((shelter) => shelter.status === "active").length} tone="bg-emerald-100 text-emerald-700" />
                <KpiCard icon={<Users className="h-4 w-4" />} label="Penghuni saat ini" value={data.shelters.reduce((sum, shelter) => sum + Number(shelter.capacity?.occupied || 0), 0)} tone="bg-blue-100 text-blue-700" />
                <KpiCard icon={<AlertTriangle className="h-4 w-4" />} label="Mendekati/melewati kapasitas" value={model.sheltersNearCapacity.length} tone="bg-red-100 text-red-700" />
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Pantauan Kapasitas</h2>
              <div className="space-y-3">
                {(model.sheltersNearCapacity.length ? model.sheltersNearCapacity : data.shelters).slice(0, 10).map((shelter) => (
                  <div key={shelter.id} className="rounded-lg border border-border p-3">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{shelter.name}</p>
                        <p className="text-xs text-muted-foreground">{shelter.location?.district || "-"} - {shelter.location?.fullAddress || "-"}</p>
                      </div>
                      <Badge value={shelter.status} label={SHELTER_STATUS_LABELS[shelter.status]} />
                    </div>
                    <CapacityBar occupied={shelter.capacity?.occupied || 0} total={shelter.capacity?.total || 0} />
                    <DrilldownLinks
                      links={[
                        { label: "Detail", href: `/dashboard/shelters?detail=${shelter.id}` },
                        { label: "Perbarui", href: `/dashboard/shelters?edit=${shelter.id}` },
                      ]}
                    />
                  </div>
                ))}
                {data.shelters.length === 0 && <EmptyState label="Belum ada data posko." />}
              </div>
            </section>
          </div>
        )}

        {activeTab === "evacuation" && (
          <div id="operations-panel-evacuation" role="tabpanel" className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Ringkasan Titik Evakuasi</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <KpiCard icon={<Navigation2 className="h-4 w-4" />} label="Total titik" value={data.evacuationPoints.length} />
                <KpiCard icon={<CheckCircle2 className="h-4 w-4" />} label="Beroperasi" value={data.evacuationPoints.filter((point) => point.status === "operational").length} tone="bg-emerald-100 text-emerald-700" />
                <KpiCard icon={<Users className="h-4 w-4" />} label="Penghuni saat ini" value={data.evacuationPoints.reduce((sum, point) => sum + Number(point.capacity?.currentOccupancy || 0), 0)} tone="bg-blue-100 text-blue-700" />
                <KpiCard icon={<AlertTriangle className="h-4 w-4" />} label="Risiko kelebihan kapasitas" value={model.evacuationOverloaded.length} tone="bg-red-100 text-red-700" />
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-bold text-foreground">Pantauan Kepadatan</h2>
              <div className="space-y-3">
                {(model.evacuationOverloaded.length ? model.evacuationOverloaded : data.evacuationPoints).slice(0, 10).map((point) => (
                  <div key={point.id} className="rounded-lg border border-border p-3">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{point.name}</p>
                        <p className="text-xs text-muted-foreground">{point.location?.district || "-"} - {point.location?.fullAddress || "-"}</p>
                      </div>
                      <Badge value={point.status} label={EVACUATION_POINT_STATUS_LABELS[point.status]} />
                    </div>
                    <CapacityBar occupied={point.capacity?.currentOccupancy || 0} total={point.capacity?.estimatedCapacity || 0} />
                    <DrilldownLinks
                      links={[
                        { label: "Detail", href: `/dashboard/evacuation-points?detail=${point.id}` },
                        { label: "Perbarui", href: `/dashboard/evacuation-points?edit=${point.id}` },
                      ]}
                    />
                  </div>
                ))}
                {data.evacuationPoints.length === 0 && <EmptyState label="Belum ada data titik evakuasi." />}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
