"use client"

import Image from "next/image"
import { useState, useEffect } from "react"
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
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Users,
  Shield,
} from "lucide-react"
import type { Incident, IncidentCategory, SeverityLevel, AuthSession } from "@/types/entities"
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LABELS,
  INCIDENT_CATEGORIES,
} from "@/types/entities"
import { cn } from "@/lib/utils"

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

function getSeverityTextColor(severity: SeverityLevel): string {
  switch (severity) {
    case "high":
      return "text-red-600"
    case "medium":
      return "text-amber-600"
    case "low":
      return "text-emerald-600"
    default:
      return "text-muted-foreground"
  }
}

function getStatusStyle(status: string): string {
  switch (status) {
    case "urgent":
      return "bg-red-100 text-red-700"
    case "reported":
      return "bg-red-100 text-red-700"
    case "verified":
      return "bg-blue-100 text-blue-700"
    case "on_progress":
      return "bg-amber-100 text-amber-700"
    case "completed":
      return "bg-emerald-100 text-emerald-700"
    default:
      return "bg-muted text-muted-foreground"
  }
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
      return <Mountain className={cn(iconClass, "text-amber-700")} />
    case "accident":
      return <Siren className={cn(iconClass, "text-red-600")} />
    case "medical":
      return <Heart className={cn(iconClass, "text-pink-500")} />
    default:
      return <AlertTriangle className={cn(iconClass, "text-muted-foreground")} />
  }
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

interface SidebarPanelProps {
  incidents: Incident[]
  selectedIncident: Incident | null
  onSelectIncident: (incident: Incident) => void
  onOpenReport: () => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  session?: AuthSession | null
  onRequestLogin?: () => void
}

export default function SidebarPanel({
  incidents,
  selectedIncident,
  onSelectIncident,
  onOpenReport,
  isCollapsed,
  onToggleCollapse,
  session,
  onRequestLogin,
}: SidebarPanelProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<IncidentCategory | "all">("all")
  const [showFilters, setShowFilters] = useState(false)
  const [lastUpdated, setLastUpdated] = useState("")

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLastUpdated(new Date().toISOString())
    }, 0)

    return () => window.clearTimeout(timer)
  }, [incidents])

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.location.fullAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === "all" || inc.category === filterType
    return matchesSearch && matchesType
  })

  const criticalCount = incidents.filter((i) => i.severityLevel === "high").length
  const activeCount = incidents.filter((i) => i.status !== "completed").length

  if (isCollapsed) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl bg-card p-2 shadow-lg">
        <button
          onClick={onToggleCollapse}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          aria-label="Buka sidebar"
        >
          <Shield className="h-5 w-5" />
        </button>
        <button
          onClick={onOpenReport}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500 text-card transition-colors hover:bg-red-600"
          aria-label="Lapor kejadian"
        >
          <Plus className="h-5 w-5" />
        </button>
        <div className="h-px w-6 bg-border" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-bold text-red-600">{criticalCount}</span>
          <span className="text-[10px] text-muted-foreground">Kritis</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-bold text-amber-600">{activeCount}</span>
          <span className="text-[10px] text-muted-foreground">Aktif</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full w-[380px] flex-col overflow-hidden rounded-xl bg-card shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between bg-primary px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary-foreground" />
          <h2 className="text-xs font-bold text-primary-foreground">Daftar Kejadian</h2>
        </div>
        <button
          onClick={onToggleCollapse}
          className="rounded-md p-1 text-primary-foreground/70 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground"
          aria-label="Tutup sidebar"
        >
          <ChevronDown className="h-4 w-4 rotate-90" />
        </button>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-red-500" />
          <span className="text-xs text-foreground"><strong>{criticalCount}</strong> Kritis</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-amber-500" />
          <span className="text-xs text-foreground"><strong>{activeCount}</strong> Aktif</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs text-foreground"><strong>{incidents.length}</strong> Total</span>
        </div>
      </div>

      {/* Search */}
      <div className="p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Cari kejadian, lokasi, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          {showFilters ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          Filter Jenis Kejadian
        </button>

        {showFilters && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              onClick={() => setFilterType("all")}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                filterType === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
              )}
            >
              Semua
            </button>
            {INCIDENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterType(cat)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  filterType === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
                )}
              >
                {INCIDENT_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Report button */}
      <div className="px-3 pb-3">
        {session ? (
          <button
            onClick={onOpenReport}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-red-500 text-sm font-semibold text-card shadow-md transition-all hover:bg-red-600 hover:shadow-lg active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Lapor Kejadian Baru
          </button>
        ) : (
          <button
            onClick={onRequestLogin}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-muted text-sm font-medium text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
            Login untuk Melapor
          </button>
        )}
      </div>

      {/* Incident list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            {filteredIncidents.length} kejadian ditemukan
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {filteredIncidents.map((incident) => (
            <button
              key={incident.id}
              onClick={() => onSelectIncident(incident)}
              className={cn(
                "group w-full rounded-lg border p-3 text-left transition-all hover:shadow-md",
                selectedIncident?.id === incident.id
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border bg-card hover:border-primary/30"
              )}
            >
              <div className="mb-1.5 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-lg",
                    incident.severityLevel === "high" ? "bg-red-100" : incident.severityLevel === "medium" ? "bg-amber-100" : "bg-emerald-100"
                  )}>
                    {getTypeIcon(incident.category)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-tight text-foreground">{incident.title}</p>
                    <p className="text-[10px] text-muted-foreground">{incident.id}</p>
                  </div>
                </div>
              </div>

              <div className="mb-1.5 flex items-center gap-1.5">
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", getStatusStyle(incident.status))}>
                  {INCIDENT_STATUS_LABELS[incident.status]}
                </span>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  `${getSeverityColor(incident.severityLevel)}/10 ${getSeverityTextColor(incident.severityLevel)}`
                )}>
                  {SEVERITY_LABELS[incident.severityLevel]}
                </span>
              </div>

              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-0.5">
                  <MapPin className="h-3 w-3" />
                  {incident.location.fullAddress.length > 25
                    ? incident.location.fullAddress.slice(0, 25) + "..."
                    : incident.location.fullAddress}
                </span>
                <span className="flex items-center gap-0.5">
                  <Clock className="h-3 w-3" />
                  {formatTime(incident.createdAt)}
                </span>
              </div>

              {(incident.victimsSummary.totalDeceased > 0 || incident.victimsSummary.totalInjured > 0) && (
                <div className="mt-1.5 flex items-center gap-2 text-[10px]">
                  <Users className="h-3 w-3 text-muted-foreground" />
                  {incident.victimsSummary.totalDeceased > 0 && (
                    <span className="font-semibold text-red-600">{incident.victimsSummary.totalDeceased} meninggal</span>
                  )}
                  {incident.victimsSummary.totalInjured > 0 && (
                    <span className="font-semibold text-amber-600">{incident.victimsSummary.totalInjured} luka</span>
                  )}
                </div>
              )}
            </button>
          ))}

          {filteredIncidents.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Search className="mb-2 h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Tidak ada kejadian ditemukan</p>
              <p className="text-xs text-muted-foreground/60">Coba ubah filter atau kata kunci</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-muted/30 px-4 py-3">
        <p className="mb-2 text-center text-[10px] text-muted-foreground">
          {lastUpdated ? `Terakhir diperbarui: ${formatDate(lastUpdated)} ${formatTime(lastUpdated)}` : "\u00A0"}
        </p>
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-[10px] text-muted-foreground">Powered by</span>
          <Image src="/rapi.png" alt="RAPI" width={1600} height={1075} className="h-4 w-auto" />
        </div>
      </div>
    </div>
  )
}
