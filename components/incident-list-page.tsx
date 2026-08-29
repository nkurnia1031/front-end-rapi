"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type { FocusEvent } from "react"
import Link from "next/link"
import { AlertCircle, Calendar, ChevronLeft, ChevronRight, Eye, Filter, MapPin, RefreshCw, Search, SlidersHorizontal } from "lucide-react"
import type { AuthSession, Incident, IncidentCategory, IncidentStatus, SeverityLevel } from "@/types/entities"
import {
  INCIDENT_CATEGORIES,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LABELS,
  SEVERITY_LEVELS,
} from "@/types/entities"
import { getIncidentService } from "@/api/IncidentApi"
import { cn } from "@/lib/utils"

const FILTER_STORAGE_KEY = "rapi.incident-list.filters"
const PAGE_SIZE = 12
const DUMAI_DISTRICTS = [
  "Bukit Kapur",
  "Dumai Barat",
  "Dumai Kota",
  "Dumai Selatan",
  "Dumai Timur",
  "Dumai Utara",
  "Medang Kampai",
  "Sungai Sembilan",
]

interface Filters {
  q: string
  dateFrom: string
  dateTo: string
  category: "" | IncidentCategory
  severity: "" | SeverityLevel
  status: "" | IncidentStatus
  district: string
}

interface StoredFilters {
  day: string
  filters: Filters
}

function todayString() {
  const date = new Date()
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function defaultFilters(day = todayString()): Filters {
  return {
    q: "",
    dateFrom: day,
    dateTo: day,
    category: "",
    severity: "",
    status: "",
    district: "",
  }
}

function readInitialFilters(): Filters {
  if (typeof window === "undefined") return defaultFilters()

  const day = todayString()
  try {
    const stored = JSON.parse(window.localStorage.getItem(FILTER_STORAGE_KEY) || "") as StoredFilters
    if (stored?.day === day && stored.filters) {
      return { ...defaultFilters(day), ...stored.filters }
    }
  } catch {
    // Ignore invalid persisted filters.
  }

  return defaultFilters(day)
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function statusClass(status: IncidentStatus) {
  switch (status) {
    case "urgent":
    case "reported":
      return "bg-red-100 text-red-700"
    case "verified":
      return "bg-blue-100 text-blue-700"
    case "on_progress":
      return "bg-amber-100 text-amber-700"
    case "completed":
      return "bg-emerald-100 text-emerald-700"
  }
}

function severityClass(severity: SeverityLevel) {
  switch (severity) {
    case "high":
      return "bg-red-100 text-red-700"
    case "medium":
      return "bg-amber-100 text-amber-700"
    case "low":
      return "bg-emerald-100 text-emerald-700"
  }
}

export default function IncidentListPage({ session }: { session: AuthSession }) {
  const [filters, setFilters] = useState<Filters>(() => readInitialFilters())
  const [dateDraft, setDateDraft] = useState(() => {
    const initial = readInitialFilters()
    return { dateFrom: initial.dateFrom, dateTo: initial.dateTo }
  })
  const [searchDraft, setSearchDraft] = useState(() => readInitialFilters().q)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [accessDay, setAccessDay] = useState(() => todayString())

  const loadIncidents = useCallback(async (isActive: () => boolean = () => true) => {
    if (!isActive()) return

    setIsLoading(true)
    setError("")
    try {
      const params = {
        q: filters.q,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        category: filters.category || undefined,
        severityLevel: filters.severity || undefined,
        status: filters.status || undefined,
        districts: filters.district || undefined,
        SortBy: "dateOccurred",
        SortWith: "DESC",
        limit: 1000,
      }
      const loadedIncidents = await getIncidentService().getAll(params)
      if (isActive()) setIncidents(loadedIncidents)
    } catch (loadError) {
      if (isActive()) {
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat daftar kejadian.")
      }
    } finally {
      if (isActive()) setIsLoading(false)
    }
  }, [filters])

  useEffect(() => {
    if (searchDraft === filters.q) return

    const timer = window.setTimeout(() => {
      setFilters((prev) => ({ ...prev, q: searchDraft }))
      setPage(1)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [filters.q, searchDraft])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadIncidents(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadIncidents])

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem(
      FILTER_STORAGE_KEY,
      JSON.stringify({
        day: accessDay,
        filters,
      } satisfies StoredFilters)
    )
  }, [accessDay, filters])

  useEffect(() => {
    const id = window.setInterval(() => {
      const day = todayString()
      if (day !== accessDay) {
        setAccessDay(day)
        setFilters((prev) => ({ ...prev, dateFrom: day, dateTo: day }))
        setDateDraft({ dateFrom: day, dateTo: day })
        setPage(1)
      }
    }, 60_000)

    return () => window.clearInterval(id)
  }, [accessDay])

  const totalPages = Math.max(1, Math.ceil(incidents.length / PAGE_SIZE))
  const pagedIncidents = useMemo(
    () => incidents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [incidents, page]
  )

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const applyDateFilters = (event?: FocusEvent<HTMLInputElement>) => {
    if (event?.relatedTarget instanceof HTMLElement && event.relatedTarget.dataset.dateFilterInput === "true") return

    setFilters((prev) => {
      if (prev.dateFrom === dateDraft.dateFrom && prev.dateTo === dateDraft.dateTo) return prev
      return { ...prev, dateFrom: dateDraft.dateFrom, dateTo: dateDraft.dateTo }
    })
    setPage(1)
  }

  const resetFilters = () => {
    const day = todayString()
    setAccessDay(day)
    setFilters(defaultFilters(day))
    setDateDraft({ dateFrom: day, dateTo: day })
    setSearchDraft("")
    setPage(1)
  }

  const hasPendingDateFilter = dateDraft.dateFrom !== filters.dateFrom || dateDraft.dateTo !== filters.dateTo
  const activeFilterCount = [filters.q, filters.category, filters.severity, filters.status, filters.district].filter(Boolean).length

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-foreground">Daftar Kejadian</h1>
            <p className="text-sm text-muted-foreground">
              Temukan kejadian, lokasi, status, dan dampak dari data terbaru.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Reset ke Hari Ini
          </button>
        </div>
      </div>

      <div className="border-b border-border bg-card px-6 py-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-8">
          <div className="relative xl:col-span-3">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  setFilters((prev) => ({ ...prev, q: searchDraft }))
                  setPage(1)
                }
              }}
              placeholder="Cari judul, pelapor, deskripsi..."
              aria-label="Cari kejadian"
              className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 xl:col-span-3">
            <label className="min-w-0">
              <span className="sr-only">Tanggal mulai</span>
              <input
                type="date"
                value={dateDraft.dateFrom}
                onChange={(event) => setDateDraft((prev) => ({ ...prev, dateFrom: event.target.value }))}
                onBlur={applyDateFilters}
                data-date-filter-input="true"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    applyDateFilters()
                  }
                }}
                aria-label="Tanggal mulai"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </label>
            <label className="min-w-0">
              <span className="sr-only">Tanggal akhir</span>
              <input
                type="date"
                value={dateDraft.dateTo}
                onChange={(event) => setDateDraft((prev) => ({ ...prev, dateTo: event.target.value }))}
                onBlur={applyDateFilters}
                data-date-filter-input="true"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    applyDateFilters()
                  }
                }}
                aria-label="Tanggal akhir"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => applyDateFilters()}
            disabled={!hasPendingDateFilter}
            className="h-9 rounded-lg border border-primary/30 bg-primary/10 px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Terapkan tanggal
          </button>
          <button
            type="button"
            onClick={() => setIsFiltersOpen((value) => !value)}
            aria-expanded={isFiltersOpen}
            className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted md:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
          <div className={cn("contents", !isFiltersOpen && "hidden md:contents")}>
            <select
              value={filters.category}
              onChange={(event) => updateFilter("category", event.target.value as Filters["category"])}
              aria-label="Filter jenis kejadian"
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Semua Jenis</option>
              {INCIDENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {INCIDENT_CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
            <select
              value={filters.severity}
              onChange={(event) => updateFilter("severity", event.target.value as Filters["severity"])}
              aria-label="Filter level kejadian"
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Semua Level</option>
              {SEVERITY_LEVELS.map((severity) => (
                <option key={severity} value={severity}>
                  {SEVERITY_LABELS[severity]}
                </option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value as Filters["status"])}
              aria-label="Filter status kejadian"
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Semua Status</option>
              {INCIDENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {INCIDENT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <select
              value={filters.district}
              onChange={(event) => updateFilter("district", event.target.value)}
              aria-label="Filter kecamatan"
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Semua Kecamatan</option>
              {DUMAI_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-6">
        <div className="mb-3 flex items-center justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            {incidents.length} kejadian{activeFilterCount > 0 ? `, ${activeFilterCount} filter aktif` : ""}
          </span>
          <span className="hidden items-center gap-2 sm:flex">
            <Calendar className="h-4 w-4" />
            {hasPendingDateFilter ? "Tanggal belum diterapkan" : `Tanggal: ${filters.dateFrom} sampai ${filters.dateTo}`}
          </span>
        </div>

        {error && (
          <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{error}</span>
            <button type="button" onClick={() => void loadIncidents()} className="inline-flex h-8 items-center gap-2 rounded-lg border border-red-200 bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted">
              <RefreshCw className="h-3.5 w-3.5" /> Coba lagi
            </button>
          </div>
        )}

        <div className="hidden min-h-0 flex-1 overflow-auto rounded-lg border border-border bg-card md:block">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="sticky top-0 bg-muted text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Kejadian</th>
                <th className="px-4 py-3">Lokasi</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Korban</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    Memuat data kejadian...
                  </td>
                </tr>
              ) : pagedIncidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">Tidak ada kejadian pada filter ini.</p>
                    <p className="mt-1 text-xs text-muted-foreground">Coba ubah kata kunci, rentang tanggal, atau filter lain.</p>
                  </td>
                </tr>
              ) : (
                pagedIncidents.map((incident) => (
                  <tr key={incident.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/incidents/${incident.id}`} className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary hover:underline">
                        {incident.title}
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">Buka detail kejadian</span>
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {incident.id} / {INCIDENT_CATEGORY_LABELS[incident.category]}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-[240px] items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{incident.location.fullAddress}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateTime(incident.dateOccurred)}</td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusClass(incident.status))}>
                        {INCIDENT_STATUS_LABELS[incident.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", severityClass(incident.severityLevel))}>
                        {SEVERITY_LABELS[incident.severityLevel]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {incident.victimsSummary.totalAffected} terdampak, {incident.victimsSummary.totalInjured} luka,{" "}
                      {incident.victimsSummary.totalDeceased} meninggal
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-auto md:hidden">
          {isLoading ? (
            <div className="rounded-lg border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground" role="status">
              Memuat data kejadian...
            </div>
          ) : pagedIncidents.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-card px-4 py-12 text-center">
              <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Tidak ada kejadian pada filter ini.</p>
              <p className="mt-1 text-xs text-muted-foreground">Coba ubah kata kunci, rentang tanggal, atau filter lain.</p>
            </div>
          ) : (
            pagedIncidents.map((incident) => (
              <article key={incident.id} className="rounded-lg border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/dashboard/incidents/${incident.id}`} className="line-clamp-2 break-words text-sm font-bold text-foreground hover:text-primary hover:underline">
                      {incident.title}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{incident.id} / {INCIDENT_CATEGORY_LABELS[incident.category]}</p>
                  </div>
                  <Link href={`/dashboard/incidents/${incident.id}`} aria-label={`Buka detail ${incident.title}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                    <Eye className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="line-clamp-2">{incident.location.fullAddress || "Alamat belum tercatat"}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusClass(incident.status))}>{INCIDENT_STATUS_LABELS[incident.status]}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", severityClass(incident.severityLevel))}>{SEVERITY_LABELS[incident.severityLevel]}</span>
                  <span className="text-xs text-muted-foreground">{formatDateTime(incident.dateOccurred)}</span>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {incident.victimsSummary.totalAffected} terdampak, {incident.victimsSummary.totalInjured} luka, {incident.victimsSummary.totalDeceased} meninggal
                </p>
              </article>
            ))
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Halaman {page} dari {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1}
              className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>
            <button
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages}
              className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
