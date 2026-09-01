"use client"

import { useState, useEffect, useMemo, useRef, type FocusEvent, type ReactNode } from "react"
import Link from "next/link"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  AlertTriangle,
  Users,
  MapPin,
  Calendar,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  Minus,
  Droplets,
  Flame,
  Mountain,
  Siren,
  Heart,
  Globe,
  X,
  ChevronDown,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Shield,
  Loader2,
} from "lucide-react"
import type { Incident, IncidentCategory, SeverityLevel, IncidentStatus, AuthSession } from "@/types/entities"
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LABELS,
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  SEVERITY_LEVELS,
} from "@/types/entities"
import { getIncidentService } from "@/api/IncidentApi"
import { downloadIncidentReport } from "@/api/IncidentReportExportApi"
import { IncidentImpactSummary } from "@/components/incident-impact-summary"
import { cn } from "@/lib/utils"
import { aggregateIncidentVictims } from "@/lib/incident-contract"

// Chart configs
const categoryChartConfig = {
  flood: { label: "Banjir", color: "#3b82f6" },
  fire: { label: "Kebakaran", color: "#ef4444" },
  earthquake: { label: "Gempa Bumi", color: "#f97316" },
  landslide: { label: "Tanah Longsor", color: "#b45309" },
  accident: { label: "Kecelakaan", color: "#dc2626" },
  medical: { label: "Medis", color: "#ec4899" },
  other: { label: "Lainnya", color: "#6b7280" },
} satisfies ChartConfig

const severityChartConfig = {
  high: { label: "Tinggi", color: "#ef4444" },
  medium: { label: "Sedang", color: "#f59e0b" },
  low: { label: "Rendah", color: "#22c55e" },
} satisfies ChartConfig

const statusChartConfig = {
  reported: { label: "Dilaporkan", color: "#ef4444" },
  urgent: { label: "Urgent", color: "#dc2626" },
  verified: { label: "Terverifikasi", color: "#3b82f6" },
  on_progress: { label: "Penanganan", color: "#f59e0b" },
  completed: { label: "Selesai", color: "#22c55e" },
} satisfies ChartConfig

const victimChartConfig = {
  affected: { label: "Terdampak", color: "#6366f1" },
  evacuated: { label: "Dievakuasi", color: "#f59e0b" },
  injured: { label: "Luka-luka", color: "#ef4444" },
  deceased: { label: "Meninggal", color: "#1f2937" },
} satisfies ChartConfig

interface Filters {
  q: string
  dateFrom: string
  dateTo: string
  categories: IncidentCategory[]
  severities: SeverityLevel[]
  statuses: IncidentStatus[]
  districts: string[]
}

interface IncidentReportProps {
  session: AuthSession
}

const REPORT_FILTER_STORAGE_KEY = "rapi.incident-report.filters"

interface StoredReportFilters {
  version: 2
  day: string
  filters: Filters
}

function todayString() {
  const date = new Date()
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function defaultFilters(): Filters {
  return {
    q: "",
    dateFrom: "",
    dateTo: "",
    categories: [],
    severities: [],
    statuses: [],
    districts: [],
  }
}

function readInitialFilters(): Filters {
  if (typeof window === "undefined") return defaultFilters()

  const day = todayString()
  try {
    const stored = JSON.parse(window.localStorage.getItem(REPORT_FILTER_STORAGE_KEY) || "") as StoredReportFilters
    if (stored?.version === 2 && stored?.day === day && stored.filters) {
      return { ...defaultFilters(), ...stored.filters }
    }
  } catch {
    // Ignore invalid persisted filters.
  }

  return defaultFilters()
}

function getTypeIcon(type: IncidentCategory, className?: string) {
  const iconClass = cn("h-4 w-4", className)
  switch (type) {
    case "flood":
      return <Droplets className={iconClass} />
    case "fire":
      return <Flame className={iconClass} />
    case "earthquake":
      return <Globe className={iconClass} />
    case "landslide":
      return <Mountain className={iconClass} />
    case "accident":
      return <Siren className={iconClass} />
    case "medical":
      return <Heart className={iconClass} />
    default:
      return <AlertTriangle className={iconClass} />
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function ChartSummary({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-xs text-muted-foreground" role="status">{children}</p>
}

function ChartEmptyState({ children = "Tidak ada data untuk rentang/filter ini." }: { children?: ReactNode }) {
  return <div className="flex h-[250px] items-center justify-center text-center text-sm text-muted-foreground" role="status">{children}</div>
}

function renderPieLabel({
  name,
  percent,
  x,
  y,
  textAnchor,
}: {
  name?: string | number
  percent?: number
  x?: number
  y?: number
  textAnchor?: "end" | "start" | "middle" | "inherit"
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fill="#1f2937"
      fontSize={12}
      dominantBaseline="middle"
      aria-hidden="true"
    >
      {name} ({((percent || 0) * 100).toFixed(0)}%)
    </text>
  )
}

export default function IncidentReport({ session }: IncidentReportProps) {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<Filters>(() => readInitialFilters())
  const [searchDraft, setSearchDraft] = useState(() => readInitialFilters().q)
  const [dateDraft, setDateDraft] = useState(() => {
    const initial = readInitialFilters()
    return { dateFrom: initial.dateFrom, dateTo: initial.dateTo }
  })
  const [accessDay, setAccessDay] = useState(() => todayString())
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportSuccess, setExportSuccess] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const exportInFlightRef = useRef(false)

  // Only applied filters load data. Date inputs stay local until blur/Enter.
  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      try {
        const data = await getIncidentService().getAll({
          q: filters.q || undefined,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          categories: filters.categories.join(",") || undefined,
          severities: filters.severities.join(",") || undefined,
          statuses: filters.statuses.join(",") || undefined,
          districts: filters.districts.join(",") || undefined,
          SortBy: "dateOccurred",
          SortWith: "DESC",
          limit: 1000,
        })
        if (active) {
          setIncidents(data)
          setLoadError(null)
        }
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Gagal memuat laporan kejadian.")
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [filters])

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem(
      REPORT_FILTER_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        day: accessDay,
        filters,
      } satisfies StoredReportFilters)
    )
  }, [accessDay, filters])

  useEffect(() => {
    const id = window.setInterval(() => {
      const day = todayString()
      if (day !== accessDay) {
        setAccessDay(day)
      }
    }, 60_000)

    return () => window.clearInterval(id)
  }, [accessDay])

  useEffect(() => {
    if (searchDraft === filters.q) return

    const timer = window.setTimeout(() => {
      setFilters((prev) => ({ ...prev, q: searchDraft }))
    }, 300)

    return () => window.clearTimeout(timer)
  }, [filters.q, searchDraft])

  // Get unique districts from incidents
  const allDistricts = useMemo(() => {
    const districts = new Set<string>()
    incidents.forEach((inc) => {
      if (inc.location.district) {
        districts.add(inc.location.district)
      }
    })
    return Array.from(districts).sort()
  }, [incidents])

  // Filters are applied by the API server. Keep this name for the rest of the report pipeline.
  const filteredIncidents = useMemo(() => {
    return incidents
  }, [incidents])

  // Statistics
  const stats = useMemo(() => {
    const totalIncidents = filteredIncidents.length
    const activeIncidents = filteredIncidents.filter((i) => i.status !== "completed").length
    const completedIncidents = filteredIncidents.filter((i) => i.status === "completed").length
    const criticalIncidents = filteredIncidents.filter((i) => i.severityLevel === "high").length

    const totalVictims = aggregateIncidentVictims(filteredIncidents)

    // Category breakdown
    const byCategory = INCIDENT_CATEGORIES.reduce(
      (acc, cat) => {
        acc[cat] = filteredIncidents.filter((i) => i.category === cat).length
        return acc
      },
      {} as Record<IncidentCategory, number>
    )

    // Severity breakdown
    const bySeverity = SEVERITY_LEVELS.reduce(
      (acc, sev) => {
        acc[sev] = filteredIncidents.filter((i) => i.severityLevel === sev).length
        return acc
      },
      {} as Record<SeverityLevel, number>
    )

    // Status breakdown
    const byStatus = INCIDENT_STATUSES.reduce(
      (acc, status) => {
        acc[status] = filteredIncidents.filter((i) => i.status === status).length
        return acc
      },
      {} as Record<IncidentStatus, number>
    )

    // By district
    const byDistrict: Record<string, number> = {}
    filteredIncidents.forEach((inc) => {
      const district = inc.location.district
      byDistrict[district] = (byDistrict[district] || 0) + 1
    })

    // Timeline data (by date)
    const byDate: Record<string, number> = {}
    filteredIncidents.forEach((inc) => {
      const date = new Date(inc.dateOccurred).toISOString().split("T")[0]
      byDate[date] = (byDate[date] || 0) + 1
    })

    return {
      totalIncidents,
      activeIncidents,
      completedIncidents,
      criticalIncidents,
      totalVictims,
      byCategory,
      bySeverity,
      byStatus,
      byDistrict,
      byDate,
    }
  }, [filteredIncidents])

  // Chart data
  const categoryChartData = useMemo(() => {
    return INCIDENT_CATEGORIES.filter((cat) => stats.byCategory[cat] > 0).map((cat) => ({
      name: INCIDENT_CATEGORY_LABELS[cat],
      value: stats.byCategory[cat],
      fill: categoryChartConfig[cat].color,
    }))
  }, [stats.byCategory])

  const severityChartData = useMemo(() => {
    return SEVERITY_LEVELS.filter((sev) => stats.bySeverity[sev] > 0).map((sev) => ({
      name: SEVERITY_LABELS[sev],
      value: stats.bySeverity[sev],
      fill: severityChartConfig[sev].color,
    }))
  }, [stats.bySeverity])

  const statusChartData = useMemo(() => {
    return INCIDENT_STATUSES.map((status) => ({
      name: INCIDENT_STATUS_LABELS[status],
      value: stats.byStatus[status],
      fill: statusChartConfig[status].color,
    }))
  }, [stats.byStatus])

  const districtChartData = useMemo(() => {
    return Object.entries(stats.byDistrict)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([district, count]) => ({
        district,
        count,
      }))
  }, [stats.byDistrict])

  const victimChartData = useMemo(() => {
    return [
      { name: "Terdampak", value: stats.totalVictims.affected, fill: victimChartConfig.affected.color },
      { name: "Dievakuasi", value: stats.totalVictims.evacuated, fill: victimChartConfig.evacuated.color },
      { name: "Luka-luka", value: stats.totalVictims.injured, fill: victimChartConfig.injured.color },
      { name: "Meninggal", value: stats.totalVictims.deceased, fill: victimChartConfig.deceased.color },
    ]
  }, [stats.totalVictims])

  const timelineChartData = useMemo(() => {
    const sorted = Object.entries(stats.byDate)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, count]) => ({
        date: new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
        incidents: count,
      }))
    return sorted
  }, [stats.byDate])

  // Response rate calculation
  const responseRate = useMemo(() => {
    if (stats.totalIncidents === 0) return 0
    return Math.round((stats.completedIncidents / stats.totalIncidents) * 100)
  }, [stats.totalIncidents, stats.completedIncidents])

  const clearFilters = () => {
    const day = todayString()
    setAccessDay(day)
    setFilters(defaultFilters())
    setDateDraft({ dateFrom: "", dateTo: "" })
    setSearchDraft("")
  }

  const applyDateFilters = (event?: FocusEvent<HTMLInputElement>) => {
    const nextTarget = event?.relatedTarget
    if (nextTarget instanceof HTMLElement && nextTarget.matches("[data-date-filter-input='true']")) return

    if (dateDraft.dateFrom && dateDraft.dateTo && dateDraft.dateFrom > dateDraft.dateTo) {
      setLoadError("Tanggal mulai tidak boleh melewati tanggal akhir.")
      return
    }

    setFilters((prev) => {
      if (prev.dateFrom === dateDraft.dateFrom && prev.dateTo === dateDraft.dateTo) return prev
      return { ...prev, dateFrom: dateDraft.dateFrom, dateTo: dateDraft.dateTo }
    })
    setLoadError(null)
  }

  const handleExport = async () => {
    if (exportInFlightRef.current) return

    exportInFlightRef.current = true
    const exportFilters = {
      ...filters,
      q: searchDraft,
      dateFrom: dateDraft.dateFrom,
      dateTo: dateDraft.dateTo,
    }
    setFilters(exportFilters)
    setIsExporting(true)
    setExportError(null)
    setExportSuccess(null)

    try {
      const { blob, filename } = await downloadIncidentReport({
        q: exportFilters.q || undefined,
        dateFrom: exportFilters.dateFrom,
        dateTo: exportFilters.dateTo,
        categories: exportFilters.categories.join(",") || undefined,
        severities: exportFilters.severities.join(",") || undefined,
        statuses: exportFilters.statuses.join(",") || undefined,
        districts: exportFilters.districts.join(",") || undefined,
        SortBy: "dateOccurred",
        SortWith: "DESC",
        limit: 1000,
      })
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = objectUrl
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      setExportSuccess(`Export berhasil disiapkan: ${filename}`)
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Export laporan gagal. Coba lagi.")
    } finally {
      exportInFlightRef.current = false
      setIsExporting(false)
    }
  }

  const hasActiveFilters =
    filters.q ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.categories.length > 0 ||
    filters.severities.length > 0 ||
    filters.statuses.length > 0 ||
    filters.districts.length > 0

  const otherFilterCount =
    (filters.q ? 1 : 0) +
    (filters.categories.length > 0 ? 1 : 0) +
    (filters.severities.length > 0 ? 1 : 0) +
    (filters.statuses.length > 0 ? 1 : 0) +
    (filters.districts.length > 0 ? 1 : 0)
  const hasPendingDateFilter = filters.dateFrom !== dateDraft.dateFrom || filters.dateTo !== dateDraft.dateTo

  const appliedFilterSummary = [
    filters.q ? `Pencarian: ${filters.q}` : "",
    filters.dateFrom && filters.dateTo ? `Tanggal: ${formatDate(filters.dateFrom)} – ${formatDate(filters.dateTo)}` : "",
    filters.dateFrom && !filters.dateTo ? `Mulai: ${formatDate(filters.dateFrom)}` : "",
    !filters.dateFrom && filters.dateTo ? `Sampai: ${formatDate(filters.dateTo)}` : "",
    filters.categories.length ? `Jenis: ${filters.categories.map((value) => INCIDENT_CATEGORY_LABELS[value]).join(", ")}` : "",
    filters.severities.length ? `Level: ${filters.severities.map((value) => SEVERITY_LABELS[value]).join(", ")}` : "",
    filters.statuses.length ? `Status: ${filters.statuses.map((value) => INCIDENT_STATUS_LABELS[value]).join(", ")}` : "",
    filters.districts.length ? `Kecamatan: ${filters.districts.join(", ")}` : "",
  ].filter(Boolean).join(" • ")

  const toggleCategory = (cat: IncidentCategory) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }))
  }

  const toggleSeverity = (sev: SeverityLevel) => {
    setFilters((prev) => ({
      ...prev,
      severities: prev.severities.includes(sev)
        ? prev.severities.filter((s) => s !== sev)
        : [...prev.severities, sev],
    }))
  }

  const toggleStatus = (status: IncidentStatus) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }))
  }

  const toggleDistrict = (district: string) => {
    setFilters((prev) => ({
      ...prev,
      districts: prev.districts.includes(district)
        ? prev.districts.filter((d) => d !== district)
        : [...prev.districts, district],
    }))
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">Laporan Kejadian</h1>
            <p className="text-sm text-muted-foreground">
              Analisis dan visualisasi data kejadian untuk pengambilan keputusan
            </p>
            {loading && (
              <p role="status" className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Memperbarui data...
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-end">
            <label className="min-w-0">
              <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Tanggal mulai</span>
              <input
                id="incident-report-date-from"
                type="date"
                data-date-filter-input="true"
                value={dateDraft.dateFrom}
                onChange={(event) => setDateDraft((prev) => ({ ...prev, dateFrom: event.target.value }))}
                onBlur={applyDateFilters}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    applyDateFilters()
                    event.currentTarget.blur()
                  }
                }}
                aria-label="Tanggal mulai laporan"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </label>
            <label className="min-w-0">
              <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Tanggal akhir</span>
              <input
                id="incident-report-date-to"
                type="date"
                data-date-filter-input="true"
                value={dateDraft.dateTo}
                onChange={(event) => setDateDraft((prev) => ({ ...prev, dateTo: event.target.value }))}
                onBlur={applyDateFilters}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    applyDateFilters()
                    event.currentTarget.blur()
                  }
                }}
                aria-label="Tanggal akhir laporan"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </label>
            <button
              type="button"
              onClick={() => applyDateFilters()}
              disabled={!hasPendingDateFilter}
              className="col-span-2 h-9 rounded-lg border border-primary/30 bg-primary/10 px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1"
            >
              Terapkan tanggal
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                showFilters || otherFilterCount > 0
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-foreground hover:bg-muted"
              )}
            >
              <Filter className="h-4 w-4" />
              Filter lain
              {otherFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {
                    otherFilterCount
                  }
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {isExporting ? "Mengekspor..." : "Export Excel"}
            </button>
          </div>
        </div>

        {(appliedFilterSummary || hasPendingDateFilter) && (
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary" role="status">
            <span className="font-semibold">Filter diterapkan:</span>
            {appliedFilterSummary && <span>{appliedFilterSummary}</span>}
            {hasPendingDateFilter && <span className="font-semibold text-amber-700">Tanggal belum diterapkan</span>}
          </div>
        )}

        {exportError && (
          <div role="alert" className="mb-6 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{exportError}</span>
          </div>
        )}

        {exportSuccess && (
          <div role="status" className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {exportSuccess}
          </div>
        )}

        {loadError && (
          <div role="alert" className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <span>{loadError}</span>
            <button type="button" onClick={() => setFilters((current) => ({ ...current }))} className="shrink-0 font-semibold underline">
              Coba lagi
            </button>
          </div>
        )}

        {/* Filters Panel */}
        {showFilters && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Filter Data</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                  Reset Filter
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="incident-report-search">
                  Cari laporan
                </label>
                <input
                  id="incident-report-search"
                  type="search"
                  value={searchDraft}
                  onChange={(event) => setSearchDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault()
                      setFilters((prev) => ({ ...prev, q: searchDraft }))
                    }
                  }}
                  placeholder="Cari judul, pelapor, deskripsi..."
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">Hasil diperbarui setelah jeda singkat atau tekan Enter.</p>
              </div>
              {/* District */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Kecamatan
                </label>
                <div className="relative">
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) toggleDistrict(e.target.value)
                    }}
                    className="h-9 w-full appearance-none rounded-lg border border-input bg-background px-3 pr-8 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="">Pilih Kecamatan</option>
                    {allDistricts
                      .filter((d) => !filters.districts.includes(d))
                      .map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
            </div>

            {/* Category Filter */}
            <div className="mt-4">
              <label className="mb-2 block text-xs font-medium text-muted-foreground">
                Jenis Kejadian
              </label>
              <div className="flex flex-wrap gap-2">
                {INCIDENT_CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      filters.categories.includes(cat)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {getTypeIcon(cat, "h-3 w-3")}
                    {INCIDENT_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity Filter */}
            <div className="mt-4">
              <label className="mb-2 block text-xs font-medium text-muted-foreground">
                Tingkat Keparahan
              </label>
              <div className="flex flex-wrap gap-2">
                {SEVERITY_LEVELS.map((sev) => (
                  <button
                    type="button"
                    key={sev}
                    onClick={() => toggleSeverity(sev)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      filters.severities.includes(sev)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {SEVERITY_LABELS[sev]}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Filter */}
            <div className="mt-4">
              <label className="mb-2 block text-xs font-medium text-muted-foreground">
                Status Kejadian
              </label>
              <div className="flex flex-wrap gap-2">
                {INCIDENT_STATUSES.map((status) => (
                  <button
                    type="button"
                    key={status}
                    onClick={() => toggleStatus(status)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      filters.statuses.includes(status)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {INCIDENT_STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Filters Display */}
            {filters.districts.length > 0 && (
              <div className="mt-4">
                <label className="mb-2 block text-xs font-medium text-muted-foreground">
                  Kecamatan Terpilih
                </label>
                <div className="flex flex-wrap gap-2">
                  {filters.districts.map((district) => (
                    <span
                      key={district}
                      className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                    >
                      {district}
                      <button type="button" onClick={() => toggleDistrict(district)} className="hover:text-primary/70">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Summary Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.totalIncidents}</p>
                <p className="text-xs text-muted-foreground">Total Kejadian</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.activeIncidents}</p>
                <p className="text-xs text-muted-foreground">Sedang Ditangani</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.criticalIncidents}</p>
                <p className="text-xs text-muted-foreground">Keparahan Tinggi</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{responseRate}%</p>
                <p className="text-xs text-muted-foreground">Tingkat Penyelesaian</p>
              </div>
            </div>
          </div>
        </div>

        {/* Victim Summary */}
        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-bold text-foreground">Ringkasan Korban</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg bg-indigo-50 p-3 text-center">
              <p className="text-2xl font-bold text-indigo-700">{stats.totalVictims.affected.toLocaleString()}</p>
              <p className="text-xs text-indigo-600">Terdampak</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3 text-center">
              <p className="text-2xl font-bold text-amber-700">{stats.totalVictims.evacuated.toLocaleString()}</p>
              <p className="text-xs text-amber-700">Dievakuasi</p>
            </div>
            <div className="rounded-lg bg-red-50 p-3 text-center">
              <p className="text-2xl font-bold text-red-700">{stats.totalVictims.injured.toLocaleString()}</p>
              <p className="text-xs text-red-700">Luka-luka</p>
            </div>
            <div className="rounded-lg bg-gray-100 p-3 text-center">
              <p className="text-2xl font-bold text-gray-800">{stats.totalVictims.deceased.toLocaleString()}</p>
              <p className="text-xs text-gray-600">Meninggal</p>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          {/* Category Distribution Pie Chart */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 text-sm font-bold text-foreground">Distribusi Jenis Kejadian</h2>
            {categoryChartData.length > 0 ? (
              <ChartContainer config={categoryChartConfig} className="mx-auto h-[250px] w-full">
                <PieChart
                  title="Distribusi jenis kejadian"
                  desc="Perbandingan jumlah kejadian berdasarkan jenis kejadian pada filter aktif."
                >
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={categoryChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    paddingAngle={2}
                    label={renderPieLabel}
                    labelLine={false}
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.fill}
                        aria-label={`${entry.name}: ${entry.value.toLocaleString()} kejadian`}
                      />
                    ))}
                  </Pie>
                  <Legend content={<ChartLegendContent />} />
                </PieChart>
              </ChartContainer>
            ) : (
              <ChartEmptyState />
            )}
            <ChartSummary>{stats.totalIncidents} kejadian pada rentang/filter aktif.</ChartSummary>
          </div>

          {/* Severity Distribution */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 text-sm font-bold text-foreground">Distribusi Tingkat Keparahan</h2>
            {severityChartData.length > 0 ? (
              <ChartContainer config={severityChartConfig} className="mx-auto h-[250px] w-full">
                <PieChart
                  title="Distribusi tingkat keparahan"
                  desc="Perbandingan jumlah kejadian berdasarkan tingkat keparahan pada filter aktif."
                >
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={severityChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    paddingAngle={2}
                    label={renderPieLabel}
                    labelLine={false}
                  >
                    {severityChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.fill}
                        aria-label={`${entry.name}: ${entry.value.toLocaleString()} kejadian`}
                      />
                    ))}
                  </Pie>
                  <Legend content={<ChartLegendContent />} />
                </PieChart>
              </ChartContainer>
            ) : (
              <ChartEmptyState />
            )}
            <ChartSummary>{stats.totalIncidents} kejadian menjadi dasar distribusi tingkat keparahan.</ChartSummary>
          </div>

          {/* Status Bar Chart */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 text-sm font-bold text-foreground">Status Penanganan</h2>
            {stats.totalIncidents > 0 ? (
              <ChartContainer config={statusChartConfig} className="h-[250px] w-full">
                <BarChart
                  data={statusChartData}
                  layout="vertical"
                  title="Status penanganan kejadian"
                  desc="Jumlah kejadian pada setiap status penanganan untuk filter aktif."
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            ) : (
              <ChartEmptyState />
            )}
            <ChartSummary>Jumlah pada setiap status dihitung dalam satuan kejadian.</ChartSummary>
          </div>

          {/* District Distribution */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 text-sm font-bold text-foreground">Kejadian per Kecamatan</h2>
            {districtChartData.length > 0 ? (
              <ChartContainer
                config={{ count: { label: "Kejadian", color: "#6366f1" } }}
                className="h-[250px] w-full"
              >
                <BarChart
                  data={districtChartData}
                  layout="vertical"
                  title="Kejadian per kecamatan"
                  desc="Sepuluh kecamatan dengan jumlah kejadian terbanyak pada filter aktif."
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="district" type="category" width={100} tick={{ fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <ChartEmptyState />
            )}
            <ChartSummary>Menampilkan maksimal 10 kecamatan dengan jumlah kejadian terbanyak.</ChartSummary>
          </div>
        </div>

        {/* Timeline Chart */}
        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-bold text-foreground">Tren Kejadian (jumlah per hari)</h2>
          {timelineChartData.length > 1 ? (
            <ChartContainer
              config={{ incidents: { label: "Kejadian", color: "#3b82f6" } }}
              className="h-[250px] w-full"
            >
              <AreaChart
                data={timelineChartData}
                title="Tren kejadian per hari"
                desc="Perubahan jumlah kejadian per hari pada filter aktif."
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          ) : timelineChartData.length === 1 ? (
            <ChartSummary>Satu hari data tersedia ({timelineChartData[0].incidents} kejadian); tren membutuhkan minimal dua hari.</ChartSummary>
          ) : (
            <ChartEmptyState />
          )}
          <ChartSummary>Sumbu vertikal menunjukkan jumlah kejadian; sumber angka tetap tersedia pada daftar di bawah.</ChartSummary>
        </div>

        {/* Detailed Incident List */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-bold text-foreground">Daftar Kejadian</h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {filteredIncidents.length} kejadian
            </span>
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {filteredIncidents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12" role="status">
                <AlertCircle className="mb-2 h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  {loadError ? "Data laporan belum dapat dimuat." : hasActiveFilters ? "Tidak ada kejadian pada filter aktif." : "Belum ada data kejadian."}
                </p>
                <p className="text-xs text-muted-foreground">
                  {hasActiveFilters ? "Coba reset filter atau pilih rentang tanggal lain." : "Kejadian baru akan tampil setelah tersedia."}
                </p>
                {hasActiveFilters && (
                  <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-primary hover:underline">
                    Reset filter
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredIncidents
                  .sort((a, b) => new Date(b.dateOccurred).getTime() - new Date(a.dateOccurred).getTime())
                  .map((incident) => (
                    <Link href={`/dashboard/incidents/${incident.id}`} key={incident.id} className="flex items-start gap-3 px-4 py-3 hover:bg-muted/50">
                      <div
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          incident.severityLevel === "high"
                            ? "bg-red-100"
                            : incident.severityLevel === "medium"
                              ? "bg-amber-100"
                              : "bg-emerald-100"
                        )}
                      >
                        {getTypeIcon(incident.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-foreground">{incident.title}</p>
                            <p className="text-xs text-muted-foreground">{incident.id}</p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                incident.status === "completed"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : incident.status === "on_progress"
                                    ? "bg-amber-100 text-amber-700"
                                    : incident.status === "verified"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-red-100 text-red-700"
                              )}
                            >
                              {INCIDENT_STATUS_LABELS[incident.status]}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                incident.severityLevel === "high"
                                  ? "bg-red-100 text-red-700"
                                  : incident.severityLevel === "medium"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-emerald-100 text-emerald-700"
                              )}
                            >
                              {SEVERITY_LABELS[incident.severityLevel]}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {incident.location.district}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDateTime(incident.dateOccurred)}
                          </span>
                          {(incident.victimsSummary.totalAffected > 0 ||
                            incident.victimsSummary.totalInjured > 0 ||
                            incident.victimsSummary.totalDeceased > 0) && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {incident.victimsSummary.totalAffected} terdampak
                              {incident.victimsSummary.totalInjured > 0 &&
                                `, ${incident.victimsSummary.totalInjured} luka`}
                              {incident.victimsSummary.totalDeceased > 0 &&
                                `, ${incident.victimsSummary.totalDeceased} meninggal`}
                            </span>
                          )}
                        </div>
                        <IncidentImpactSummary incident={incident} compact className="mt-2" />
                      </div>
                    </Link>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Decision Support Insights */}
        <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-sm font-bold text-foreground">Insight untuk Pengambil Kebijakan</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {/* Most Common Incident Type */}
            {categoryChartData.length > 0 && (
              <div className="rounded-lg bg-card p-3">
                <p className="text-xs text-muted-foreground">Jenis Kejadian Terbanyak</p>
                <p className="text-sm font-semibold text-foreground">
                  {categoryChartData.sort((a, b) => b.value - a.value)[0]?.name || "-"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {categoryChartData[0]?.value || 0} dari {stats.totalIncidents} kejadian
                </p>
              </div>
            )}
            {/* Most Affected District */}
            {districtChartData.length > 0 && (
              <div className="rounded-lg bg-card p-3">
                <p className="text-xs text-muted-foreground">Kecamatan Paling Terdampak</p>
                <p className="text-sm font-semibold text-foreground">{districtChartData[0]?.district || "-"}</p>
                <p className="text-xs text-muted-foreground">{districtChartData[0]?.count || 0} kejadian tercatat</p>
              </div>
            )}
            {/* Response Rate */}
            <div className="rounded-lg bg-card p-3">
              <p className="text-xs text-muted-foreground">Tingkat Respons</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground">{responseRate}%</p>
                {responseRate >= 70 ? (
                  <span className="flex items-center gap-0.5 text-xs text-emerald-700">
                    <TrendingUp className="h-3 w-3" /> Baik
                  </span>
                ) : responseRate >= 40 ? (
                  <span className="flex items-center gap-0.5 text-xs text-amber-700">
                    <Minus className="h-3 w-3" /> Sedang
                  </span>
                ) : (
                  <span className="flex items-center gap-0.5 text-xs text-red-700">
                    <TrendingDown className="h-3 w-3" /> Perlu Perbaikan
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.completedIncidents} dari {stats.totalIncidents} selesai
              </p>
            </div>
            {/* Critical Situations */}
            {stats.criticalIncidents > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <p className="text-xs text-red-700">Perlu Perhatian Segera</p>
                <p className="text-sm font-semibold text-red-700">{stats.criticalIncidents} Kejadian Kritis</p>
                <p className="text-xs text-red-700">Tingkat keparahan tinggi yang belum selesai</p>
              </div>
            )}
            {/* Evacuation Status */}
            {stats.totalVictims.evacuated > 0 && (
              <div className="rounded-lg bg-card p-3">
                <p className="text-xs text-muted-foreground">Status Evakuasi</p>
                <p className="text-sm font-semibold text-foreground">
                  {stats.totalVictims.evacuated.toLocaleString()} Jiwa
                </p>
                <p className="text-xs text-muted-foreground">Telah dievakuasi ke tempat aman</p>
              </div>
            )}
            {/* Casualties Summary */}
            {(stats.totalVictims.injured > 0 || stats.totalVictims.deceased > 0) && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs text-amber-700">Korban</p>
                <p className="text-sm font-semibold text-amber-700">
                  {stats.totalVictims.injured} luka, {stats.totalVictims.deceased} meninggal
                </p>
                <p className="text-xs text-amber-700">Perlu penanganan medis dan dukungan</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
