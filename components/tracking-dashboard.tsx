"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import dynamic from "next/dynamic"
import {
  AlertTriangle,
  Check,
  Crosshair,
  Gauge,
  MapPin,
  Navigation,
  PauseCircle,
  PlayCircle,
  Radio,
  RefreshCw,
  ShieldAlert,
  Siren,
  UserRound,
  Users,
  X,
} from "lucide-react"
import { getIncidentService } from "@/api/IncidentApi"
import { getUserService } from "@/api/UserApi"
import {
  createTrackingAssignment,
  createTrackingDispatch,
  createTrackingUnit,
  getTrackingAssignments,
  getTrackingLive,
  getTrackingPositions,
  removeTrackingAssignment,
  sendTrackingPosition,
  startTracking,
  stopTracking,
  triggerTrackingSos,
  updateTrackingDispatchStatus,
  updateTrackingSosStatus,
  updateTrackingUnitStatus,
} from "@/api/TrackingApi"
import { isTrackingEnabled, isTrackingStale } from "@/lib/tracking-config"
import type {
  Incident,
  TrackingDispatch,
  TrackingPosition,
  TrackingSession,
  TrackingSosAlert,
  TrackingUnit,
  TrackingUnitAssignment,
  TrackingUnitStatus,
  TrackingUnitType,
  User,
} from "@/types/entities"
import {
  TRACKING_DISPATCH_STATUS_LABELS,
  TRACKING_SOS_STATUS_LABELS,
  TRACKING_UNIT_STATUS_LABELS,
  TRACKING_UNIT_TYPE_LABELS,
  TRACKING_UNIT_TYPES,
  TRACKING_UNIT_STATUSES,
} from "@/types/entities"
import { useAuth } from "@/hooks/use-auth"
import type { MapControlMethods } from "@/components/disaster-map"
import { MapControls } from "@/components/map-controls"
import { cn } from "@/lib/utils"

const DisasterMap = dynamic(() => import("@/components/disaster-map"), {
  ssr: false,
  loading: () => <div className="flex min-h-[420px] items-center justify-center bg-surface-subtle text-sm text-muted-foreground">Memuat peta tracking...</div>,
})

const EMPTY_INCIDENTS: Incident[] = []

function statusTone(status: string, online = true) {
  if (!online || status === "offline") return "border-slate-200 bg-slate-50 text-slate-700"
  if (status === "responding" || status === "dispatched") return "border-red-200 bg-red-50 text-red-700"
  if (status === "on_scene") return "border-amber-200 bg-amber-50 text-amber-800"
  if (status === "returning") return "border-blue-200 bg-blue-50 text-blue-700"
  return "border-emerald-200 bg-emerald-50 text-emerald-700"
}

function formatTime(value?: string | null) {
  if (!value) return "Belum ada"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Waktu tidak valid"
  return `${new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date)} WIB`
}

function formatDistance(value?: number | null) {
  if (value == null) return "Jarak belum tersedia"
  return value >= 1000 ? `${(value / 1000).toFixed(1)} km` : `${Math.round(value)} m`
}

function formatEta(value?: number | null) {
  if (value == null) return "ETA tidak tersedia"
  const minutes = Math.max(1, Math.round(value / 60))
  return `${minutes} menit`
}

function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{children}</label>
}

function Stat({ label, value, icon: Icon, tone = "text-primary" }: { label: string; value: string | number; icon: typeof Radio; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className={cn("size-4", tone)} aria-hidden="true" /><span>{label}</span></div>
      <p className="mt-1 text-xl font-bold tracking-tight text-foreground">{value}</p>
    </div>
  )
}

function UnitRow({ unit, selected, onSelect }: { unit: TrackingUnit; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn("w-full rounded-lg border p-3 text-left transition-colors hover:border-primary/50 hover:bg-surface-subtle", selected ? "border-primary bg-surface-selected" : "border-border bg-card")}
      aria-pressed={selected}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2"><span className={cn("size-2 rounded-full", unit.isOnline ? "bg-emerald-500" : "bg-slate-400")} data-online={unit.isOnline ? "true" : "false"} /><span className="font-mono text-xs font-semibold text-primary">{unit.code}</span></div>
          <p className="mt-1 truncate text-sm font-semibold text-foreground">{unit.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{TRACKING_UNIT_TYPE_LABELS[unit.type]} · {unit.rosterCount ?? 0} personel</p>
        </div>
        <span className={cn("shrink-0 rounded-full border px-2 py-1 text-[11px] font-semibold", statusTone(unit.status, unit.isOnline))}>{unit.isOnline ? TRACKING_UNIT_STATUS_LABELS[unit.status] : "Offline"}</span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden="true" />{unit.latestPosition ? `${unit.latestPosition.latitude.toFixed(4)}, ${unit.latestPosition.longitude.toFixed(4)}` : "Belum ada GPS"}</span>
        <span>{formatTime(unit.lastSeenAt)}</span>
      </div>
    </button>
  )
}

export function TrackingDashboard() {
  const { session } = useAuth()
  const isAdmin = session?.user.role === "admin"
  const isMember = session?.user.role === "member"
  const [units, setUnits] = useState<TrackingUnit[]>([])
  const [assignments, setAssignments] = useState<TrackingUnitAssignment[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [incidents, setIncidents] = useState<Incident[]>(EMPTY_INCIDENTS)
  const [dispatches, setDispatches] = useState<TrackingDispatch[]>([])
  const [sosAlerts, setSosAlerts] = useState<TrackingSosAlert[]>([])
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null)
  const [trackingSession, setTrackingSession] = useState<TrackingSession | null>(null)
  const [latestPosition, setLatestPosition] = useState<TrackingPosition | null>(null)
  const [positionHistory, setPositionHistory] = useState<TrackingPosition[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [mapControls, setMapControls] = useState<MapControlMethods | null>(null)
  const [currentMapLayer, setCurrentMapLayer] = useState("light")
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<TrackingUnitType | "all">("all")
  const [statusFilter, setStatusFilter] = useState<TrackingUnitStatus | "all">("all")
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ kind: "success" | "gps-waiting"; message: string } | null>(null)
  const [newUnit, setNewUnit] = useState({ code: "", name: "", type: "fire_truck" as TrackingUnitType })
  const [assignmentForm, setAssignmentForm] = useState({ unitId: "", userId: "", assignmentRole: "personnel" })
  const [dispatchForm, setDispatchForm] = useState({ incidentId: "", unitId: "", notes: "" })
  const [watching, setWatching] = useState(false)
  const [gpsUnavailable, setGpsUnavailable] = useState(false)
  const latestGpsRef = useRef<TrackingPosition | null>(null)
  const sessionRef = useRef<TrackingSession | null>(null)
  const gpsUnavailableRef = useRef(false)
  const watchIdRef = useRef<number | null>(null)
  const heartbeatTimerRef = useRef<number | null>(null)
  const firstFixSentRef = useRef(false)
  const heartbeatSequenceRef = useRef(0)
  const updateGpsUnavailable = useCallback((unavailable: boolean) => {
    gpsUnavailableRef.current = unavailable
    setGpsUnavailable(unavailable)
  }, [])
  const clearGpsWaitingNotice = useCallback(() => {
    setNotice((current) => current?.kind === "gps-waiting" ? null : current)
  }, [])

  const refreshLive = useCallback(async (silent = false) => {
    if (!isTrackingEnabled()) return
    if (!silent) setIsLoading(true)
    setIsRefreshing(true)
    try {
      const snapshot = await getTrackingLive()
      const activeUnits = snapshot.units.filter((unit) => unit.isActive === true)
      setUnits(activeUnits)
      setSelectedUnitId((current) => current && activeUnits.some((unit) => unit.id === current) ? current : activeUnits[0]?.id || null)
      setDispatches(snapshot.dispatches)
      setSosAlerts(snapshot.sosAlerts)
      setLastRefresh(snapshot.serverTime)
      setError(null)
    } catch (refreshError) {
      // Keep the previous snapshot so a transient poll failure cannot erase map markers.
      setError(refreshError instanceof Error ? refreshError.message : "Snapshot tracking tidak dapat dimuat.")
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    if (!session || !isTrackingEnabled()) {
      return
    }
    let cancelled = false
    const bootstrap = async () => {
      await refreshLive()
      if (cancelled) return
      try {
        const [activeAssignments, loadedIncidents, loadedUsers] = await Promise.all([
          getTrackingAssignments(isMember ? { userId: session.user.id, active: true } : { active: true }),
          isAdmin ? getIncidentService().getAll() : Promise.resolve([] as Incident[]),
          isAdmin ? getUserService().search("") : Promise.resolve([] as User[]),
        ])
        if (cancelled) return
        setAssignments(activeAssignments)
        setIncidents(loadedIncidents)
        setUsers(loadedUsers.filter((user) => user.isActive && user.role !== "viewer"))
        if (isMember) setSelectedUnitId(activeAssignments[0]?.unitId || null)
      } catch (bootstrapError) {
        if (!cancelled) setError(bootstrapError instanceof Error ? bootstrapError.message : "Data pendukung tracking tidak dapat dimuat.")
      }
    }
    void bootstrap()
    const timer = window.setInterval(() => void refreshLive(true), 10000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [isAdmin, isMember, refreshLive, session])

  useEffect(() => {
    sessionRef.current = trackingSession
  }, [trackingSession])

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchIdRef.current)
      if (heartbeatTimerRef.current !== null) window.clearInterval(heartbeatTimerRef.current)
    }
  }, [])

  const filteredUnits = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return units.filter((unit) => {
      if (unit.isActive !== true) return false
      const matchesSearch = !needle || `${unit.code} ${unit.name} ${unit.type}`.toLowerCase().includes(needle)
      const matchesType = typeFilter === "all" || unit.type === typeFilter
      const matchesStatus = statusFilter === "all" || unit.status === statusFilter
      return matchesSearch && matchesType && matchesStatus
    })
  }, [search, statusFilter, typeFilter, units])

  const selectedUnit = units.find((unit) => unit.id === selectedUnitId) || null
  const activeUnitIds = new Set(units.filter((unit) => unit.isActive === true && unit.isOnline).map((unit) => unit.id))
  const assignedUnitIds = new Set(assignments.filter((assignment) => assignment.isActive).map((assignment) => assignment.unitId))
  const writableUnit = isAdmin || isMember
    ? (isMember
      ? (selectedUnit && assignedUnitIds.has(selectedUnit.id)
        ? selectedUnit
        : units.find((unit) => assignedUnitIds.has(unit.id)) || null)
      : selectedUnit)
    : null
  const selectedRoster = assignments.filter((assignment) => assignment.isActive && assignment.unitId === selectedUnitId)

  useEffect(() => {
    if (!selectedUnitId || !isTrackingEnabled()) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      setHistoryLoading(true)
      void getTrackingPositions({ unitId: selectedUnitId, limit: 100 })
        .then((history) => {
          if (!cancelled) setPositionHistory(history)
        })
        .catch(() => {
          if (!cancelled) setPositionHistory([])
        })
        .finally(() => {
          if (!cancelled) setHistoryLoading(false)
        })
    }, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [selectedUnitId])

  const sendHeartbeat = useCallback(async () => {
    const activeSession = sessionRef.current
    const position = latestGpsRef.current
    if (!activeSession || !position) return
    if (gpsUnavailableRef.current || isTrackingStale(position.receivedAt)) {
      updateGpsUnavailable(true)
      return
    }
    const heartbeatSequence = heartbeatSequenceRef.current + 1
    heartbeatSequenceRef.current = heartbeatSequence
    try {
      const saved = await sendTrackingPosition({
        sessionId: activeSession.id,
        latitude: position.latitude,
        longitude: position.longitude,
        accuracyM: position.accuracyM,
        altitudeM: position.altitudeM,
        speedKph: position.speedKph,
        headingDeg: position.headingDeg,
        capturedAt: position.capturedAt,
        idempotencyKey: `${activeSession.id}-${position.capturedAt}-${heartbeatSequence}`,
      })
      setLatestPosition(saved)
      setGeoError(null)
      void refreshLive(true)
    } catch (heartbeatError) {
      setGeoError(heartbeatError instanceof Error ? heartbeatError.message : "Posisi belum dapat dikirim.")
    }
  }, [refreshLive, updateGpsUnavailable])

  const handleGeoPosition = useCallback((position: GeolocationPosition) => {
    const next: TrackingPosition = {
      id: "local",
      unitId: sessionRef.current?.unitId || "",
      trackerUserId: session?.user.id || "",
      sessionId: sessionRef.current?.id || "",
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracyM: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : null,
      altitudeM: Number.isFinite(position.coords.altitude ?? NaN) ? position.coords.altitude : null,
      speedKph: Number.isFinite(position.coords.speed ?? NaN) && position.coords.speed !== null ? position.coords.speed * 3.6 : null,
      headingDeg: Number.isFinite(position.coords.heading ?? NaN) ? position.coords.heading : null,
      capturedAt: new Date(position.timestamp).toISOString(),
      receivedAt: new Date().toISOString(),
      source: "browser_geolocation",
    }
    latestGpsRef.current = next
    updateGpsUnavailable(false)
    setLatestPosition(next)
    setGeoError(null)
    clearGpsWaitingNotice()
    if (!firstFixSentRef.current) {
      firstFixSentRef.current = true
      void sendHeartbeat()
    }
  }, [clearGpsWaitingNotice, sendHeartbeat, session?.user.id, updateGpsUnavailable])

  const handleGeoError = useCallback((positionError: GeolocationPositionError) => {
    updateGpsUnavailable(true)
    clearGpsWaitingNotice()
    setGeoError(positionError.code === positionError.PERMISSION_DENIED
      ? "Izin lokasi ditolak. Izinkan lokasi browser untuk mengirim posisi."
      : null)
  }, [clearGpsWaitingNotice, updateGpsUnavailable])

  const handleStart = useCallback(async () => {
    const unit = writableUnit
    if (!unit) {
      setActionError("Pilih unit yang akan ditracking terlebih dahulu.")
      return
    }
    if (!navigator.geolocation) {
      setActionError("Browser ini tidak mendukung GPS.")
      return
    }
    setActionError(null)
    setGeoError(null)
    updateGpsUnavailable(false)
    latestGpsRef.current = null
    try {
      const nextSession = await startTracking(unit.id)
      sessionRef.current = nextSession
      setTrackingSession(nextSession)
      firstFixSentRef.current = false
      heartbeatSequenceRef.current = 0
      watchIdRef.current = navigator.geolocation.watchPosition(handleGeoPosition, handleGeoError, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 })
      heartbeatTimerRef.current = window.setInterval(() => void sendHeartbeat(), 10000)
      setWatching(true)
      setNotice({ kind: "gps-waiting", message: `Tracking ${unit.code} aktif. Menunggu posisi GPS...` })
    } catch (startError) {
      setActionError(startError instanceof Error ? startError.message : "Tracking belum dapat dimulai.")
    }
  }, [handleGeoError, handleGeoPosition, sendHeartbeat, updateGpsUnavailable, writableUnit])

  const handleStop = useCallback(async () => {
    const activeSession = sessionRef.current
    if (!activeSession) return
    try {
      if (watchIdRef.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchIdRef.current)
      if (heartbeatTimerRef.current !== null) window.clearInterval(heartbeatTimerRef.current)
      watchIdRef.current = null
      heartbeatTimerRef.current = null
      await stopTracking(activeSession.id)
      sessionRef.current = null
      setTrackingSession(null)
      setWatching(false)
      updateGpsUnavailable(false)
      setNotice({ kind: "success", message: "Tracking dihentikan." })
      void refreshLive(true)
    } catch (stopError) {
      setActionError(stopError instanceof Error ? stopError.message : "Tracking belum dapat dihentikan.")
    }
  }, [refreshLive, updateGpsUnavailable])

  const isMutatingRef = useRef(false)

  const submitUnit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isMutatingRef.current) return
    isMutatingRef.current = true
    setActionError(null)
    try {
      const created = await createTrackingUnit(newUnit)
      setNewUnit({ code: "", name: "", type: "fire_truck" })
      setSelectedUnitId(created.id)
      setNotice({ kind: "success", message: "Unit tracking berhasil dibuat." })
      await refreshLive(true)
    } catch (createError) {
      setActionError(createError instanceof Error ? createError.message : "Unit belum dapat dibuat.")
    } finally {
      isMutatingRef.current = false
    }
  }

  const submitAssignment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isMutatingRef.current) return
    isMutatingRef.current = true
    setActionError(null)
    try {
      await createTrackingAssignment(assignmentForm)
      setAssignmentForm({ unitId: "", userId: "", assignmentRole: "personnel" })
      setNotice({ kind: "success", message: "Assignment roster berhasil dibuat." })
      setAssignments(await getTrackingAssignments({ active: true }))
    } catch (assignmentError) {
      setActionError(assignmentError instanceof Error ? assignmentError.message : "Assignment belum dapat dibuat.")
    } finally {
      isMutatingRef.current = false
    }
  }

  const submitDispatch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isMutatingRef.current) return
    isMutatingRef.current = true
    setActionError(null)
    try {
      await createTrackingDispatch(dispatchForm)
      setDispatchForm({ incidentId: "", unitId: "", notes: "" })
      setNotice({ kind: "success", message: "Dispatch berhasil dibuat." })
      await refreshLive(true)
    } catch (dispatchError) {
      setActionError(dispatchError instanceof Error ? dispatchError.message : "Dispatch belum dapat dibuat.")
    } finally {
      isMutatingRef.current = false
    }
  }

  const handleSos = async () => {
    if (isMutatingRef.current) return
    if (!trackingSession) {
      setActionError("Aktifkan tracking dan tunggu posisi GPS sebelum mengirim SOS.")
      return
    }
    if (!window.confirm("Kirim SOS ke operator sekarang?")) return
    isMutatingRef.current = true
    try {
      await triggerTrackingSos(trackingSession.id, "SOS dikirim dari browser tracker")
      setNotice({ kind: "success", message: "SOS dikirim ke operator." })
      await refreshLive(true)
    } catch (sosError) {
      setActionError(sosError instanceof Error ? sosError.message : "SOS belum dapat dikirim.")
    } finally {
      isMutatingRef.current = false
    }
  }

  const handleStatus = async (status: TrackingUnitStatus) => {
    if (!writableUnit || isMutatingRef.current) return
    isMutatingRef.current = true
    try {
      await updateTrackingUnitStatus(writableUnit.id, status)
      setNotice({ kind: "success", message: "Status unit diperbarui." })
      await refreshLive(true)
    } catch (statusError) {
      setActionError(statusError instanceof Error ? statusError.message : "Status belum dapat diperbarui.")
    } finally {
      isMutatingRef.current = false
    }
  }

  const handleDispatchStatus = async (id: string, status: TrackingDispatch["status"]) => {
    if (isMutatingRef.current) return
    isMutatingRef.current = true
    try {
      await updateTrackingDispatchStatus(id, status)
      setNotice({ kind: "success", message: "Status dispatch diperbarui." })
      await refreshLive(true)
    } catch (statusError) {
      setActionError(statusError instanceof Error ? statusError.message : "Status dispatch belum dapat diperbarui.")
    } finally {
      isMutatingRef.current = false
    }
  }

  const handleSosStatus = async (id: string, action: "acknowledge" | "resolve") => {
    if (isMutatingRef.current) return
    isMutatingRef.current = true
    try {
      await updateTrackingSosStatus(id, action)
      setNotice({ kind: "success", message: action === "acknowledge" ? "SOS diakui operator." : "SOS diselesaikan." })
      await refreshLive(true)
    } catch (statusError) {
      setActionError(statusError instanceof Error ? statusError.message : "Status SOS belum dapat diperbarui.")
    } finally {
      isMutatingRef.current = false
    }
  }

  if (!isTrackingEnabled()) {
    return (
      <section className="mx-auto flex min-h-[70dvh] max-w-3xl items-center justify-center p-6">
        <div className="w-full rounded-xl border border-border bg-card p-8 text-center shadow-operational">
          <Radio className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-semibold text-foreground">Live tracking belum diaktifkan</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Aktifkan <code className="rounded bg-muted px-1.5 py-0.5">NEXT_PUBLIC_TRACKING_ENABLED=true</code> setelah migration tracking dan endpoint API siap.</p>
        </div>
      </section>
    )
  }

  const activeSos = sosAlerts.filter((alert) => alert.status !== "resolved")
  const activeDispatches = dispatches.filter((dispatch) => !["completed", "cancelled"].includes(dispatch.status))

  return (
    <section className="min-h-0 min-w-0 flex flex-1 flex-col gap-4 overflow-y-auto bg-background p-4 md:p-6">
      <header className="mx-auto flex w-full max-w-[1500px] flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary"><Radio className="size-4" aria-hidden="true" />Operasional live</div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground md:text-3xl">Emergency Live Tracking</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">Pantau posisi unit lapangan, status penugasan, dan alert SOS dalam satu snapshot yang diperbarui setiap 10 detik.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={cn("size-2 rounded-full", isRefreshing ? "animate-pulse bg-amber-500" : "bg-emerald-500")} />
          {lastRefresh ? `Snapshot ${formatTime(lastRefresh)}` : "Menunggu snapshot"}
          {isAdmin && <a href="#tracking-unit-management-heading" className="focus-ring inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-brand-hover"><Users className="size-4" aria-hidden="true" />Kelola unit</a>}
          <button type="button" onClick={() => void refreshLive()} className="rounded-md border border-border bg-card p-2 text-foreground hover:bg-surface-subtle" aria-label="Muat ulang tracking"><RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} /></button>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total unit" value={units.length} icon={Radio} />
        <Stat label="Unit online" value={activeUnitIds.size} icon={Navigation} tone="text-emerald-600" />
        <Stat label="Dispatch aktif" value={activeDispatches.length} icon={Crosshair} tone="text-amber-600" />
        <Stat label="SOS aktif" value={activeSos.length} icon={Siren} tone="text-red-600" />
      </div>

      {(error || actionError || geoError || notice) && (
        <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-2">
          {error && <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"><AlertTriangle className="mt-0.5 size-4 shrink-0" />Snapshot gagal dimuat; marker terakhir tetap ditampilkan. <button type="button" className="ml-auto underline" onClick={() => setError(null)}>Tutup</button></div>}
          {actionError && <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"><AlertTriangle className="mt-0.5 size-4 shrink-0" />{actionError}<button type="button" className="ml-auto" onClick={() => setActionError(null)} aria-label="Tutup error"><X className="size-4" /></button></div>}
          {geoError && <div role="status" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"><MapPin className="mt-0.5 size-4 shrink-0" />{geoError}</div>}
          {notice && <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><Check className="mt-0.5 size-4 shrink-0" />{notice.message}<button type="button" className="ml-auto" onClick={() => setNotice(null)} aria-label="Tutup notifikasi"><X className="size-4" /></button></div>}
        </div>
      )}

      {activeSos.length > 0 && (
        <div className="mx-auto w-full max-w-[1500px] rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-red-800"><ShieldAlert className="size-5" />Alert SOS perlu perhatian</div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {activeSos.map((alert) => <div key={alert.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-white/70 p-3 text-sm"><span className="font-mono font-semibold text-red-800">{alert.unitCode || alert.unitId}</span><span>{TRACKING_SOS_STATUS_LABELS[alert.status]}</span><span className="text-xs text-muted-foreground">{formatTime(alert.triggeredAt)} · {alert.latitude.toFixed(5)}, {alert.longitude.toFixed(5)}</span>{isAdmin && alert.status === "active" && <button type="button" className="ml-auto rounded-md bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white" onClick={() => void handleSosStatus(alert.id, "acknowledge")}>Akui</button>}{isAdmin && alert.status === "acknowledged" && <button type="button" className="ml-auto rounded-md bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white" onClick={() => void handleSosStatus(alert.id, "resolve")}>Selesaikan</button>}</div>)}
          </div>
        </div>
      )}

      <div className="mx-auto grid min-h-[520px] w-full max-w-[1500px] gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="relative min-h-[520px] overflow-hidden rounded-xl border border-border bg-card shadow-operational">
          {isLoading ? <div className="flex min-h-[520px] items-center justify-center text-sm text-muted-foreground">Memuat data unit...</div> : <DisasterMap incidents={EMPTY_INCIDENTS} shelters={[]} evacuationPoints={[]} selectedIncident={null} selectedShelter={null} selectedEvacuationPoint={null} trackingUnits={filteredUnits} selectedTrackingUnitId={selectedUnitId} onSelectIncident={() => undefined} onSelectShelter={() => undefined} onSelectEvacuationPoint={() => undefined} onSelectTrackingUnit={(unit) => setSelectedUnitId(unit.id)} onMapReady={setMapControls} currentLayer={currentMapLayer} visibleLayers={{ incidents: false, shelters: false, evacuation: false, customMarkers: false, tracking: true }} />}
          <div className="absolute right-3 top-3 z-[500]"><MapControls onZoomIn={mapControls?.zoomIn} onZoomOut={mapControls?.zoomOut} onMyLocation={mapControls?.goToMyLocation} onLayerChange={setCurrentMapLayer} currentLayer={currentMapLayer} /></div>
          <div className="absolute bottom-3 left-3 z-[500] rounded-lg border border-border bg-card/95 px-3 py-2 text-xs text-muted-foreground shadow-operational backdrop-blur-sm">Klik marker untuk memilih unit · polling 10 detik</div>
        </div>

        <aside className="flex min-h-0 flex-col rounded-xl border border-border bg-card shadow-operational">
          <div className="border-b border-border p-4"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-foreground">Unit lapangan</h2><p className="mt-0.5 text-xs text-muted-foreground">{filteredUnits.length} dari {units.length} unit tampil</p></div><span className="rounded-full bg-surface-selected px-2 py-1 text-xs font-semibold text-primary">Live</span></div><div className="mt-3 grid gap-2"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari kode atau nama unit" className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35" aria-label="Cari unit tracking" /><div className="grid grid-cols-2 gap-2"><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as TrackingUnitType | "all")} className="h-9 rounded-md border border-input bg-background px-2 text-xs" aria-label="Filter tipe unit"><option value="all">Semua tipe</option>{TRACKING_UNIT_TYPES.map((type) => <option key={type} value={type}>{TRACKING_UNIT_TYPE_LABELS[type]}</option>)}</select><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as TrackingUnitStatus | "all")} className="h-9 rounded-md border border-input bg-background px-2 text-xs" aria-label="Filter status unit"><option value="all">Semua status</option>{TRACKING_UNIT_STATUSES.map((status) => <option key={status} value={status}>{TRACKING_UNIT_STATUS_LABELS[status]}</option>)}</select></div></div></div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">{filteredUnits.length === 0 ? <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Belum ada unit dengan filter ini.</div> : filteredUnits.map((unit) => <UnitRow key={unit.id} unit={unit} selected={unit.id === selectedUnitId} onSelect={() => setSelectedUnitId(unit.id)} />)}{selectedUnitId && <><div className="rounded-lg border border-border bg-surface-subtle p-3"><div className="flex items-center gap-2 text-xs font-semibold text-foreground"><Users className="size-3.5 text-primary" />Roster unit terpilih</div>{selectedRoster.length === 0 ? <p className="mt-2 text-xs text-muted-foreground">Belum ada personel terdaftar.</p> : <ul className="mt-2 space-y-1">{selectedRoster.map((assignment) => <li key={assignment.id} className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span className="truncate">{assignment.userLabel || assignment.userId}</span><span className="shrink-0 rounded bg-card px-1.5 py-0.5 text-[10px]">{assignment.assignmentRole}</span></li>)}</ul>}</div><div className="rounded-lg border border-border bg-surface-subtle p-3"><div className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground"><span className="inline-flex items-center gap-2"><MapPin className="size-3.5 text-primary" />Riwayat posisi</span><span className="font-normal text-muted-foreground">30 hari</span></div>{historyLoading ? <p className="mt-2 text-xs text-muted-foreground">Memuat histori...</p> : positionHistory.length === 0 ? <p className="mt-2 text-xs text-muted-foreground">Belum ada histori posisi.</p> : <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto">{positionHistory.slice(0, 20).map((position) => <li key={position.id} className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground"><span>{position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}</span><span className="shrink-0">{formatTime(position.capturedAt)}</span></li>)}</ul>}</div></>}</div>
        </aside>
      </div>

      <div className="mx-auto grid w-full max-w-[1500px] gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-4 shadow-operational">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-foreground">Tracker browser</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">GPS hanya dikirim untuk unit yang diizinkan server. Jika GPS tidak tersedia, sesi tetap aktif dan posisi terakhir tidak dikirim ulang.</p>
            </div>
            <Gauge className="size-5 text-primary" />
          </div>
          <div className="mt-4 rounded-lg bg-surface-subtle p-3">
            <p className="text-xs font-semibold text-muted-foreground">Unit tracker</p>
            <p className="mt-1 font-mono text-sm font-semibold text-foreground">{(writableUnit ?? selectedUnit) ? `${(writableUnit ?? selectedUnit)!.code} · ${(writableUnit ?? selectedUnit)!.name}` : "Pilih unit / assignment"}</p>
            <p className="mt-1 text-xs text-muted-foreground">{trackingSession ? `Session aktif · GPS ${latestPosition ? `${latestPosition.latitude.toFixed(5)}, ${latestPosition.longitude.toFixed(5)}` : "menunggu fix"}` : "Belum ada session aktif"}</p>
          </div>
          {isAdmin || isMember ? (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {trackingSession ? <button type="button" onClick={() => void handleStop()} className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-700"><PauseCircle className="size-4" />Hentikan tracking</button> : <button type="button" onClick={() => void handleStart()} disabled={!writableUnit} className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"><PlayCircle className="size-4" />Mulai tracking</button>}
                <button type="button" onClick={() => void handleSos()} className="inline-flex h-10 items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100"><Siren className="size-4" />Kirim SOS</button>
                {watching && (gpsUnavailable
                  ? <span title="GPS tidak tersedia. Sesi tetap aktif dan posisi ini sudah usang." className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">Posisi terakhir · tidak terkini</span>
                  : <span role="status" aria-live="polite" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"><span className="size-2 animate-pulse rounded-full bg-emerald-500" />GPS aktif</span>)}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {TRACKING_UNIT_STATUSES.filter((status) => status !== "offline").map((status) => <button type="button" key={status} onClick={() => void handleStatus(status)} disabled={!writableUnit} className={cn("rounded-full border px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40", statusTone(status))}>{TRACKING_UNIT_STATUS_LABELS[status]}</button>)}
              </div>
            </>
          ) : <p className="mt-3 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">Viewer hanya dapat melihat posisi, status, roster, dispatch, dan alert live.</p>}
        </section>

        <section className="rounded-xl border border-border bg-card p-4 shadow-operational"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-foreground">Penugasan aktif</h2><p className="mt-1 text-xs text-muted-foreground">Unit yang sedang menerima dispatch</p></div><Crosshair className="size-5 text-amber-600" /></div><div className="mt-3 space-y-2">{activeDispatches.length === 0 ? <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">Belum ada dispatch aktif.</p> : activeDispatches.map((dispatch) => <div key={dispatch.id} className="rounded-lg border border-border p-3"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs font-semibold text-primary">{dispatch.unitCode || dispatch.unitId}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">{TRACKING_DISPATCH_STATUS_LABELS[dispatch.status]}</span></div><p className="mt-1 text-sm font-medium text-foreground">{dispatch.incidentTitle || dispatch.incidentId}</p><p className="mt-1 text-xs text-muted-foreground">{formatDistance(dispatch.distanceM)} · {formatEta(dispatch.etaSeconds)}{dispatch.routeProvider ? ` · ${dispatch.routeProvider}` : ""}</p>{isAdmin && <div className="mt-2 flex flex-wrap gap-1.5">{(["acknowledged", "responding", "on_scene", "completed", "cancelled"] as TrackingDispatch["status"][]).map((status) => <button type="button" key={status} className="rounded border border-border px-2 py-1 text-[11px] hover:bg-surface-subtle" onClick={() => void handleDispatchStatus(dispatch.id, status)}>{TRACKING_DISPATCH_STATUS_LABELS[status]}</button>)}</div>}</div>)}</div></section>
      </div>

      {isAdmin && <section aria-labelledby="tracking-unit-management-heading" className="mx-auto grid w-full max-w-[1500px] gap-4 lg:grid-cols-3"><h2 id="tracking-unit-management-heading" tabIndex={-1} className="col-span-full scroll-mt-4 text-lg font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">Manajemen unit dan operasi</h2><form onSubmit={submitUnit} className="rounded-xl border border-border bg-card p-4 shadow-operational"><div className="flex items-center gap-2"><Radio className="size-5 text-primary" /><h2 className="font-semibold text-foreground">Tambah unit</h2></div><div className="mt-3 grid gap-2"><FieldLabel>Kode unit</FieldLabel><input required value={newUnit.code} onChange={(event) => setNewUnit((current) => ({ ...current, code: event.target.value }))} placeholder="PMK-01" className="h-9 rounded-md border border-input px-3 text-sm" /><FieldLabel>Nama unit</FieldLabel><input required value={newUnit.name} onChange={(event) => setNewUnit((current) => ({ ...current, name: event.target.value }))} placeholder="Mobil Pemadam 01" className="h-9 rounded-md border border-input px-3 text-sm" /><FieldLabel>Tipe</FieldLabel><select value={newUnit.type} onChange={(event) => setNewUnit((current) => ({ ...current, type: event.target.value as TrackingUnitType }))} className="h-9 rounded-md border border-input px-2 text-sm">{TRACKING_UNIT_TYPES.map((type) => <option key={type} value={type}>{TRACKING_UNIT_TYPE_LABELS[type]}</option>)}</select><button type="submit" className="mt-2 inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-brand-hover"><Radio className="size-4" />Simpan unit</button></div></form><form onSubmit={submitAssignment} className="rounded-xl border border-border bg-card p-4 shadow-operational"><div className="flex items-center gap-2"><Users className="size-5 text-primary" /><h2 className="font-semibold text-foreground">Atur roster</h2></div><div className="mt-3 grid gap-2"><FieldLabel>Unit</FieldLabel><select required value={assignmentForm.unitId} onChange={(event) => setAssignmentForm((current) => ({ ...current, unitId: event.target.value }))} className="h-9 rounded-md border border-input px-2 text-sm"><option value="">Pilih unit</option>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.code} · {unit.name}</option>)}</select><FieldLabel>Personel</FieldLabel><select required value={assignmentForm.userId} onChange={(event) => setAssignmentForm((current) => ({ ...current, userId: event.target.value }))} className="h-9 rounded-md border border-input px-2 text-sm"><option value="">Pilih user</option>{users.map((user) => <option key={user.id} value={user.id}>{user.displayLabel || user.name || user.email}</option>)}</select><FieldLabel>Peran</FieldLabel><input required value={assignmentForm.assignmentRole} onChange={(event) => setAssignmentForm((current) => ({ ...current, assignmentRole: event.target.value }))} className="h-9 rounded-md border border-input px-3 text-sm" /><button type="submit" className="mt-2 inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-brand-hover"><UserRound className="size-4" />Simpan roster</button></div></form><form onSubmit={submitDispatch} className="rounded-xl border border-border bg-card p-4 shadow-operational"><div className="flex items-center gap-2"><Crosshair className="size-5 text-amber-600" /><h2 className="font-semibold text-foreground">Dispatch unit</h2></div><div className="mt-3 grid gap-2"><FieldLabel>Kejadian</FieldLabel><select required value={dispatchForm.incidentId} onChange={(event) => setDispatchForm((current) => ({ ...current, incidentId: event.target.value }))} className="h-9 rounded-md border border-input px-2 text-sm"><option value="">Pilih kejadian</option>{incidents.map((incident) => <option key={incident.id} value={incident.id}>{incident.title}</option>)}</select><FieldLabel>Unit</FieldLabel><select required value={dispatchForm.unitId} onChange={(event) => setDispatchForm((current) => ({ ...current, unitId: event.target.value }))} className="h-9 rounded-md border border-input px-2 text-sm"><option value="">Pilih unit</option>{units.filter((unit) => unit.isActive).map((unit) => <option key={unit.id} value={unit.id}>{unit.code} · {unit.name}</option>)}</select><FieldLabel>Catatan</FieldLabel><input value={dispatchForm.notes} onChange={(event) => setDispatchForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Opsional" className="h-9 rounded-md border border-input px-3 text-sm" /><button type="submit" className="mt-2 inline-flex h-9 items-center justify-center gap-2 rounded-md bg-amber-600 px-3 text-sm font-semibold text-white hover:bg-amber-700"><Navigation className="size-4" />Kirim dispatch</button></div></form></section>}
    </section>
  )
}
