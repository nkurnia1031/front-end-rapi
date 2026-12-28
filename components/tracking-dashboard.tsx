"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import {
  AlertTriangle,
  Crosshair,
  Gauge,
  Map,
  MapPin,
  PauseCircle,
  PlayCircle,
  Radio,
  RefreshCw,
  ShieldAlert,
  Siren,
  Users,
  Wrench,
  X,
} from "lucide-react"
import { getIncidentService } from "@/api/IncidentApi"
import { getUserService } from "@/api/UserApi"
import {
  archiveTrackingUnit,
  createTrackingAssignment,
  createTrackingDispatch,
  createTrackingUnit,
  deleteTrackingUnitPermanently,
  getTrackingAssignments,
  getTrackingLive,
  getTrackingPositions,
  getTrackingUnits,
  reactivateTrackingUnit,
  removeTrackingAssignment,
  sendTrackingPosition,
  startTracking,
  stopTracking,
  triggerTrackingSos,
  updateTrackingAssignment,
  updateTrackingDispatchStatus,
  updateTrackingSosStatus,
  updateTrackingUnit,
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
import { ConfirmDialog } from "./tracking/confirm-dialog"
import { DispatchSosTab } from "./tracking/dispatch-sos-tab"
import type { CreatePersonnelValues } from "./tracking/personnel-create-modal"
import { RosterManagementTab } from "./tracking/roster-management-tab"
import { formatDistance, formatEta, formatTime, statusTone } from "./tracking/tracking-format"
import type { UnitFormValues } from "./tracking/unit-form-modal"
import { UnitManagementTab } from "./tracking/unit-management-tab"

const DisasterMap = dynamic(() => import("@/components/disaster-map"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[420px] items-center justify-center bg-surface-subtle text-sm text-muted-foreground">
      Memuat peta tracking...
    </div>
  ),
})

const EMPTY_INCIDENTS: Incident[] = []

type TrackingTab = "live" | "units" | "roster" | "dispatch"

type PendingConfirm =
  | { kind: "sos" }
  | { kind: "archive-unit"; unit: TrackingUnit }
  | { kind: "delete-unit"; unit: TrackingUnit }
  | { kind: "remove-assignment"; assignment: TrackingUnitAssignment }

function Stat({
  label,
  value,
  icon: Icon,
  tone = "text-primary",
}: {
  label: string
  value: string | number
  icon: typeof Radio
  tone?: string
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className={cn("size-4", tone)} aria-hidden="true" />
        <span>{label}</span>
      </div>
      <p className="mt-1 text-xl font-bold tracking-tight text-foreground">{value}</p>
    </div>
  )
}

function UnitRow({ unit, selected, onSelect }: { unit: TrackingUnit; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full rounded-lg border p-3 text-left transition-colors hover:border-primary/50 hover:bg-surface-subtle",
        selected ? "border-primary bg-surface-selected" : "border-border bg-card"
      )}
      aria-pressed={selected}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn("size-2 rounded-full", unit.isOnline ? "bg-emerald-500" : "bg-slate-400")}
              data-online={unit.isOnline ? "true" : "false"}
            />
            <span className="font-mono text-xs font-semibold text-primary">{unit.code}</span>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-foreground">{unit.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {TRACKING_UNIT_TYPE_LABELS[unit.type]} · {unit.rosterCount ?? 0} personel
          </p>
        </div>
        <span className={cn("shrink-0 rounded-full border px-2 py-1 text-[11px] font-semibold", statusTone(unit.status, unit.isOnline))}>
          {unit.isOnline ? TRACKING_UNIT_STATUS_LABELS[unit.status] : "Offline"}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden="true" />
          {unit.latestPosition
            ? `${unit.latestPosition.latitude.toFixed(4)}, ${unit.latestPosition.longitude.toFixed(4)}`
            : "Belum ada GPS"}
        </span>
        <span>{formatTime(unit.lastSeenAt)}</span>
      </div>
    </button>
  )
}

export function TrackingDashboard() {
  const { session } = useAuth()
  const isAdmin = session?.user.role === "admin"
  const isMember = session?.user.role === "member"

  const [activeTab, setActiveTab] = useState<TrackingTab>(() => {
    if (typeof window !== "undefined" && window.location.hash === "#tracking-unit-management-heading") {
      return "units"
    }
    return "live"
  })
  const [units, setUnits] = useState<TrackingUnit[]>([])
  const [managedUnits, setManagedUnits] = useState<TrackingUnit[]>([])
  const [assignments, setAssignments] = useState<TrackingUnitAssignment[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [incidents, setIncidents] = useState<Incident[]>(EMPTY_INCIDENTS)
  const [dispatches, setDispatches] = useState<TrackingDispatch[]>([])
  const [sosAlerts, setSosAlerts] = useState<TrackingSosAlert[]>([])
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null)
  const [rosterUnitFilter, setRosterUnitFilter] = useState<string>("all")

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
  const [isMutating, setIsMutating] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ kind: "success" | "gps-waiting"; message: string } | null>(null)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null)

  const [watching, setWatching] = useState(false)
  const [gpsUnavailable, setGpsUnavailable] = useState(false)
  const latestGpsRef = useRef<TrackingPosition | null>(null)
  const sessionRef = useRef<TrackingSession | null>(null)
  const gpsUnavailableRef = useRef(false)
  const watchIdRef = useRef<number | null>(null)
  const heartbeatTimerRef = useRef<number | null>(null)
  const firstFixSentRef = useRef(false)
  const heartbeatSequenceRef = useRef(0)
  const isMutatingRef = useRef(false)

  const updateGpsUnavailable = useCallback((unavailable: boolean) => {
    gpsUnavailableRef.current = unavailable
    setGpsUnavailable(unavailable)
  }, [])

  const clearGpsWaitingNotice = useCallback(() => {
    setNotice((current) => (current?.kind === "gps-waiting" ? null : current))
  }, [])

  const refreshManagedUnits = useCallback(async () => {
    if (!isAdmin || !isTrackingEnabled()) return
    try {
      const allUnits = await getTrackingUnits({ includeInactive: true })
      setManagedUnits(allUnits)
    } catch {
      // Keep previous list if transient refresh fails.
    }
  }, [isAdmin])

  const refreshLive = useCallback(async (silent = false) => {
    if (!isTrackingEnabled()) return
    if (!silent) setIsLoading(true)
    setIsRefreshing(true)
    try {
      const snapshot = await getTrackingLive()
      const activeUnits = snapshot.units.filter((unit) => unit.isActive === true)
      setUnits(activeUnits)
      setSelectedUnitId((current) => (current && activeUnits.some((unit) => unit.id === current) ? current : activeUnits[0]?.id || null))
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
        const [activeAssignments, loadedIncidents, loadedUsers, allUnits] = await Promise.all([
          getTrackingAssignments(isMember ? { userId: session.user.id, active: true } : { active: true }),
          isAdmin ? getIncidentService().getAll() : Promise.resolve([] as Incident[]),
          isAdmin ? getUserService().search("") : Promise.resolve([] as User[]),
          isAdmin ? getTrackingUnits({ includeInactive: true }) : Promise.resolve([] as TrackingUnit[]),
        ])
        if (cancelled) return
        setAssignments(activeAssignments)
        setIncidents(loadedIncidents)
        setUsers(loadedUsers.filter((user) => user.isActive && user.role !== "viewer"))
        if (isAdmin) setManagedUnits(allUnits)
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
  const assignedUnitIds = new Set(assignments.filter((assignment) => assignment.isActive).map((assignment) => assignment.unitId))
  const writableUnit =
    isAdmin || isMember
      ? isMember
        ? selectedUnit && assignedUnitIds.has(selectedUnit.id)
          ? selectedUnit
          : units.find((unit) => assignedUnitIds.has(unit.id)) || null
        : selectedUnit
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

  const handleGeoPosition = useCallback(
    (position: GeolocationPosition) => {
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
    },
    [clearGpsWaitingNotice, sendHeartbeat, session?.user.id, updateGpsUnavailable]
  )

  const handleGeoError = useCallback(
    (positionError: GeolocationPositionError) => {
      updateGpsUnavailable(true)
      clearGpsWaitingNotice()
      setGeoError(
        positionError.code === positionError.PERMISSION_DENIED
          ? "Izin lokasi ditolak. Izinkan lokasi browser untuk mengirim posisi."
          : null
      )
    },
    [clearGpsWaitingNotice, updateGpsUnavailable]
  )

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
      watchIdRef.current = navigator.geolocation.watchPosition(handleGeoPosition, handleGeoError, {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      })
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

  const runMutation = async (fn: () => Promise<void>, fallbackMessage: string): Promise<boolean> => {
    if (isMutatingRef.current) return false
    isMutatingRef.current = true
    setIsMutating(true)
    setActionError(null)
    try {
      await fn()
      return true
    } catch (mutationError) {
      setActionError(mutationError instanceof Error ? mutationError.message : fallbackMessage)
      return false
    } finally {
      isMutatingRef.current = false
      setIsMutating(false)
    }
  }

  const refreshAfterAssignmentMutation = async () => {
    const [nextAssignments] = await Promise.all([
      getTrackingAssignments({ active: true }),
      refreshLive(true),
      refreshManagedUnits(),
    ])
    setAssignments(nextAssignments)
  }

  // Unit CRUD handlers
  const handleCreateUnit = async (values: UnitFormValues): Promise<boolean> =>
    runMutation(async () => {
      const created = await createTrackingUnit({
        code: values.code,
        name: values.name,
        type: values.type,
        status: values.status,
        description: values.description || null,
      })
      setSelectedUnitId(created.id)
      setNotice({ kind: "success", message: `Unit ${created.code} berhasil ditambahkan.` })
      await Promise.all([refreshLive(true), refreshManagedUnits()])
    }, "Unit belum dapat dibuat.")

  const handleUpdateUnit = async (unitId: string, values: UnitFormValues): Promise<boolean> =>
    runMutation(async () => {
      const updated = await updateTrackingUnit(unitId, {
        code: values.code,
        name: values.name,
        type: values.type,
        status: values.status,
        description: values.description || null,
      })
      setNotice({ kind: "success", message: `Unit ${updated.code} berhasil diperbarui.` })
      await Promise.all([refreshLive(true), refreshManagedUnits()])
    }, "Unit belum dapat diperbarui.")

  const handleReactivateUnit = async (unit: TrackingUnit): Promise<boolean> =>
    runMutation(async () => {
      await reactivateTrackingUnit(unit.id)
      setNotice({ kind: "success", message: `Unit ${unit.code} diaktifkan kembali.` })
      await Promise.all([refreshLive(true), refreshManagedUnits()])
    }, "Unit belum dapat diaktifkan kembali.")

  // Roster & Personnel handlers
  const handleCreateAssignment = async (input: { unitId: string; userId: string; assignmentRole: string }): Promise<boolean> =>
    runMutation(async () => {
      await createTrackingAssignment(input)
      setNotice({ kind: "success", message: "Personel berhasil ditugaskan ke unit." })
      await refreshAfterAssignmentMutation()
    }, "Assignment belum dapat dibuat.")

  const handleUpdateAssignment = async (id: string, input: { unitId?: string; assignmentRole?: string }): Promise<boolean> =>
    runMutation(async () => {
      await updateTrackingAssignment(id, input)
      setNotice({ kind: "success", message: "Penugasan personel berhasil diperbarui." })
      await refreshAfterAssignmentMutation()
    }, "Penugasan belum dapat diperbarui.")

  const handleCreatePersonnel = async (values: CreatePersonnelValues): Promise<boolean> =>
    runMutation(async () => {
      const createdUser = await getUserService().createUser({
        name: values.name,
        display_label: values.displayLabel,
        email: values.email,
        password: values.password,
        role: values.role,
        isActive: true,
      })
      let assignError: Error | null = null
      if (values.assignUnitId) {
        try {
          await createTrackingAssignment({
            unitId: values.assignUnitId,
            userId: createdUser.id,
            assignmentRole: values.assignmentRole,
          })
        } catch (error) {
          assignError = error instanceof Error ? error : new Error("Akun dibuat, namun penugasan ke unit gagal.")
        }
      }
      const [loadedUsers] = await Promise.all([
        getUserService().search(""),
        refreshAfterAssignmentMutation(),
      ])
      setUsers(loadedUsers.filter((user) => user.isActive && user.role !== "viewer"))
      if (assignError) {
        throw new Error(`Akun ${values.displayLabel} berhasil dibuat (Standby), namun plot ke unit gagal: ${assignError.message}`)
      }
      setNotice({
        kind: "success",
        message: values.assignUnitId
          ? `Personel ${values.displayLabel} berhasil dibuat dan langsung diplot ke unit.`
          : `Akun personel ${values.displayLabel} berhasil dibuat (status Standby).`,
      })
    }, "Personel baru belum dapat dibuat.")

  // Dispatch, Status, & SOS handlers
  const handleCreateDispatch = async (input: { incidentId: string; unitId: string; notes: string }): Promise<boolean> =>
    runMutation(async () => {
      await createTrackingDispatch(input)
      setNotice({ kind: "success", message: "Dispatch berhasil dikirim ke unit." })
      await refreshLive(true)
    }, "Dispatch belum dapat dibuat.")

  const handleStatus = async (status: TrackingUnitStatus): Promise<boolean> => {
    if (!writableUnit) return false
    return runMutation(async () => {
      await updateTrackingUnitStatus(writableUnit.id, status)
      setNotice({ kind: "success", message: `Status ${writableUnit.code} diubah menjadi ${TRACKING_UNIT_STATUS_LABELS[status]}.` })
      await Promise.all([refreshLive(true), refreshManagedUnits()])
    }, "Status unit belum dapat diperbarui.")
  }

  const handleDispatchStatus = async (id: string, status: TrackingDispatch["status"]): Promise<boolean> =>
    runMutation(async () => {
      await updateTrackingDispatchStatus(id, status)
      setNotice({ kind: "success", message: `Dispatch diubah menjadi ${TRACKING_DISPATCH_STATUS_LABELS[status]}.` })
      await refreshLive(true)
    }, "Status dispatch belum dapat diperbarui.")

  const handleSosStatus = async (id: string, action: "acknowledge" | "resolve"): Promise<boolean> =>
    runMutation(async () => {
      await updateTrackingSosStatus(id, action)
      setNotice({ kind: "success", message: action === "acknowledge" ? "Alert SOS diakui." : "Alert SOS diselesaikan." })
      await refreshLive(true)
    }, "Status SOS belum dapat diperbarui.")

  const handleRequestSos = () => {
    if (!trackingSession) {
      setActionError("Aktifkan tracking dan tunggu posisi GPS sebelum mengirim SOS.")
      return
    }
    setPendingConfirm({ kind: "sos" })
  }

  const handleConfirmAction = async () => {
    const target = pendingConfirm
    if (!target) return

    try {
      if (target.kind === "sos") {
        if (!trackingSession) return
        await runMutation(async () => {
          await triggerTrackingSos(trackingSession.id, "SOS dikirim dari browser tracker")
          setNotice({ kind: "success", message: "SOS dikirim ke operator." })
          await refreshLive(true)
        }, "SOS belum dapat dikirim.")
        return
      }

      if (target.kind === "archive-unit") {
        await runMutation(async () => {
          await archiveTrackingUnit(target.unit.id)
          setNotice({ kind: "success", message: `Unit ${target.unit.code} berhasil diarsipkan.` })
          await Promise.all([refreshLive(true), refreshManagedUnits()])
        }, "Unit belum dapat diarsipkan.")
        return
      }

      if (target.kind === "delete-unit") {
        await runMutation(async () => {
          await deleteTrackingUnitPermanently(target.unit.id)
          setNotice({ kind: "success", message: `Unit ${target.unit.code} dihapus secara permanen.` })
          await Promise.all([refreshLive(true), refreshManagedUnits()])
        }, "Unit belum dapat dihapus permanen.")
        return
      }

      if (target.kind === "remove-assignment") {
        await runMutation(async () => {
          await removeTrackingAssignment(target.assignment.id)
          setNotice({ kind: "success", message: `${target.assignment.userLabel || "Personel"} dilepas dari unit.` })
          await refreshAfterAssignmentMutation()
        }, "Personel belum dapat dilepas dari unit.")
      }
    } finally {
      setPendingConfirm(null)
    }
  }

  const confirmDialogProps = useMemo(() => {
    if (!pendingConfirm) return null
    if (pendingConfirm.kind === "sos") {
      return {
        title: "Kirim Sinyal Darurat SOS?",
        description: "Sinyal SOS akan langsung muncul di layar seluruh operator posko beserta koordinat GPS unit Anda saat ini.",
        confirmLabel: "Kirim SOS Sekarang",
        tone: "danger" as const,
      }
    }
    if (pendingConfirm.kind === "archive-unit") {
      return {
        title: `Arsipkan Unit ${pendingConfirm.unit.code}?`,
        description: `Unit "${pendingConfirm.unit.name}" akan dinonaktifkan dari peta live dan tidak dapat di-dispatch. Histori GPS & dispatch tetap tersimpan dan unit dapat diaktifkan kembali kapan saja.`,
        confirmLabel: "Arsipkan Unit",
        tone: "warning" as const,
      }
    }
    if (pendingConfirm.kind === "delete-unit") {
      return {
        title: `Hapus Permanen Unit ${pendingConfirm.unit.code}?`,
        description: `Unit "${pendingConfirm.unit.name}" beserta histori nonaktifnya akan dihapus permanen dari database dan tidak dapat dikembalikan.`,
        confirmLabel: "Hapus Permanen",
        tone: "danger" as const,
      }
    }
    return {
      title: "Lepas Personel dari Unit?",
      description: `${pendingConfirm.assignment.userLabel || pendingConfirm.assignment.userId} akan dilepas dari penugasan aktif dan kembali ke daftar Personel Standby.`,
      confirmLabel: "Lepas Tugas",
      tone: "danger" as const,
    }
  }, [pendingConfirm])

  if (!isTrackingEnabled()) {
    return (
      <section className="mx-auto max-w-3xl rounded-xl border border-border bg-card p-6 shadow-operational">
        <div className="flex items-start gap-3">
          <Radio className="mt-0.5 size-6 text-primary" />
          <div>
            <h1 className="text-xl font-bold text-foreground">Live Tracking belum diaktifkan</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Aktifkan <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_TRACKING_ENABLED=true</code> dan{" "}
              <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs">TRACKING_ENABLED=true</code> setelah migrasi tabel tracking siap.
            </p>
          </div>
        </div>
      </section>
    )
  }

  const onlineCount = units.filter((unit) => unit.isOnline).length
  const availableCount = units.filter((unit) => unit.isOnline && unit.status === "available").length
  const activeDispatches = dispatches.filter((dispatch) => !["completed", "cancelled"].includes(dispatch.status))
  const openSos = sosAlerts.filter((alert) => alert.status !== "resolved")

  const tabs: { id: TrackingTab; label: string; icon: typeof Map; badge?: number; adminOnly?: boolean }[] = [
    { id: "live", label: "Peta Live", icon: Map, badge: onlineCount },
    { id: "units", label: "Kelola Unit", icon: Wrench, badge: managedUnits.length || units.length, adminOnly: true },
    { id: "roster", label: "Roster & Personel", icon: Users, badge: assignments.filter((a) => a.isActive).length, adminOnly: true },
    { id: "dispatch", label: "Dispatch & SOS", icon: Crosshair, badge: activeDispatches.length + openSos.length },
  ]

  const visibleTabs = tabs.filter((tab) => !tab.adminOnly || isAdmin)
  const effectiveTab: TrackingTab = !isAdmin && (activeTab === "units" || activeTab === "roster") ? "live" : activeTab

  return (
    <section className="space-y-4 bg-background p-4 md:p-6">
      {/* Header + KPI + Tab Navigation */}
      <div className="mx-auto w-full max-w-[1500px] rounded-xl border border-border bg-card p-5 shadow-operational">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Operasi Darurat Real-time</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Live Tracking & Manajemen Unit</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Pemantauan peta posisi armada, manajemen unit & roster personel, dispatch terdekat, dan penanganan sinyal SOS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-surface-subtle px-3 py-1.5 text-xs text-muted-foreground">
              Sinkron: {formatTime(lastRefresh)}
            </span>
            <button
              type="button"
              onClick={() => {
                void refreshLive(true)
                void refreshManagedUnits()
              }}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-surface-subtle"
            >
              <RefreshCw className={cn("size-3.5", isRefreshing && "animate-spin")} />
              Muat ulang
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Unit Online" value={`${onlineCount}/${units.length}`} icon={Radio} tone="text-emerald-600" />
          <Stat label="Siaga Tersedia" value={availableCount} icon={Users} tone="text-primary" />
          <Stat label="Dispatch Aktif" value={activeDispatches.length} icon={Crosshair} tone="text-amber-600" />
          <Stat label="SOS Aktif" value={openSos.length} icon={Siren} tone={openSos.length > 0 ? "text-red-600" : "text-slate-500"} />
        </div>

        <nav aria-label="Navigasi workspace live tracking" className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-3.5">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon
            const active = effectiveTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-background text-foreground hover:bg-surface-subtle"
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-white/20 text-white"
                        : tab.id === "dispatch" && openSos.length > 0
                          ? "bg-red-100 text-red-700"
                          : "bg-surface-subtle text-muted-foreground"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Global SOS Banner (visible across all tabs so emergencies are never missed) */}
      {openSos.length > 0 && (
        <div className="mx-auto w-full max-w-[1500px] rounded-xl border border-red-300 bg-red-50 p-4 text-red-900 shadow-operational" role="alert">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="size-5 text-red-600" />
              <span>{openSos.length} Alert SOS aktif memerlukan respons segera</span>
            </div>
            {effectiveTab !== "dispatch" && (
              <button
                type="button"
                onClick={() => setActiveTab("dispatch")}
                className="rounded-md bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800"
              >
                Buka Panel SOS
              </button>
            )}
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {openSos.map((alert) => (
              <div key={alert.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-white/90 px-3 py-2 text-xs">
                <div>
                  <span className="font-mono font-semibold text-red-700">{alert.unitCode || alert.unitId}</span> ·{" "}
                  {TRACKING_SOS_STATUS_LABELS[alert.status]} · {alert.latitude.toFixed(5)}, {alert.longitude.toFixed(5)}
                  {alert.note ? ` · ${alert.note}` : ""}
                </div>
                {isAdmin && (
                  <div className="flex gap-1.5">
                    {alert.status === "active" && (
                      <button
                        type="button"
                        onClick={() => void handleSosStatus(alert.id, "acknowledge")}
                        className="rounded border border-red-300 px-2 py-1 font-semibold text-red-700 hover:bg-red-100"
                      >
                        Akui
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSosStatus(alert.id, "resolve")}
                      className="rounded bg-red-700 px-2 py-1 font-semibold text-white hover:bg-red-800"
                    >
                      Selesaikan
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback banners */}
      {(error || actionError || geoError || notice) && (
        <div className="mx-auto w-full max-w-[1500px] space-y-2">
          {error && (
            <div className="flex items-center justify-between rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
              <span className="inline-flex items-center gap-2">
                <AlertTriangle className="size-4" />
                {error}
              </span>
              <button type="button" onClick={() => setError(null)} aria-label="Tutup pesan error">
                <X className="size-4" />
              </button>
            </div>
          )}
          {actionError && (
            <div className="flex items-center justify-between rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-800">
              <span>{actionError}</span>
              <button type="button" onClick={() => setActionError(null)} aria-label="Tutup pesan aksi">
                <X className="size-4" />
              </button>
            </div>
          )}
          {geoError && (
            <div className="flex items-center justify-between rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
              <span>{geoError}</span>
              <button type="button" onClick={() => setGeoError(null)} aria-label="Tutup pesan GPS">
                <X className="size-4" />
              </button>
            </div>
          )}
          {notice && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
              <span>{notice.message}</span>
              <button type="button" onClick={() => setNotice(null)} aria-label="Tutup notifikasi">
                <X className="size-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: PETA LIVE */}
      {effectiveTab === "live" && (
        <>
          <div className="mx-auto grid w-full max-w-[1500px] gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="relative min-h-[460px] overflow-hidden rounded-xl border border-border bg-card shadow-operational lg:h-[620px]">
              {isLoading && units.length === 0 ? (
                <div className="flex h-full min-h-[460px] items-center justify-center text-sm text-muted-foreground">
                  Memuat unit live tracking...
                </div>
              ) : (
                <DisasterMap
                  incidents={EMPTY_INCIDENTS}
                  shelters={[]}
                  evacuationPoints={[]}
                  selectedIncident={null}
                  selectedShelter={null}
                  selectedEvacuationPoint={null}
                  trackingUnits={filteredUnits}
                  selectedTrackingUnitId={selectedUnitId}
                  onSelectIncident={() => undefined}
                  onSelectShelter={() => undefined}
                  onSelectEvacuationPoint={() => undefined}
                  onSelectTrackingUnit={(unit) => setSelectedUnitId(unit.id)}
                  onMapReady={setMapControls}
                  currentLayer={currentMapLayer}
                  visibleLayers={{ incidents: false, shelters: false, evacuation: false, customMarkers: false, tracking: true }}
                />
              )}
              <div className="absolute right-3 top-3 z-[500]">
                <MapControls
                  onZoomIn={mapControls?.zoomIn}
                  onZoomOut={mapControls?.zoomOut}
                  onMyLocation={mapControls?.goToMyLocation}
                  onLayerChange={setCurrentMapLayer}
                  currentLayer={currentMapLayer}
                />
              </div>
              <div className="absolute bottom-3 left-3 z-[500] rounded-lg border border-border bg-card/95 px-3 py-2 text-xs text-muted-foreground shadow-operational backdrop-blur-sm">
                Klik marker untuk memilih unit · polling 10 detik
              </div>
            </div>

            <aside className="flex min-h-0 flex-col rounded-xl border border-border bg-card shadow-operational lg:h-[620px]">
              <div className="border-b border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-foreground">Unit lapangan</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {filteredUnits.length} dari {units.length} unit tampil
                    </p>
                  </div>
                  <span className="rounded-full bg-surface-selected px-2 py-1 text-xs font-semibold text-primary">Live</span>
                </div>
                <div className="mt-3 grid gap-2">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari kode atau nama unit"
                    className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
                    aria-label="Cari unit tracking"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={typeFilter}
                      onChange={(event) => setTypeFilter(event.target.value as TrackingUnitType | "all")}
                      className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                      aria-label="Filter tipe unit"
                    >
                      <option value="all">Semua tipe</option>
                      {TRACKING_UNIT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {TRACKING_UNIT_TYPE_LABELS[type]}
                        </option>
                      ))}
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value as TrackingUnitStatus | "all")}
                      className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                      aria-label="Filter status unit"
                    >
                      <option value="all">Semua status</option>
                      {TRACKING_UNIT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {TRACKING_UNIT_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
                {filteredUnits.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Belum ada unit dengan filter ini.
                  </div>
                ) : (
                  filteredUnits.map((unit) => (
                    <UnitRow key={unit.id} unit={unit} selected={unit.id === selectedUnitId} onSelect={() => setSelectedUnitId(unit.id)} />
                  ))
                )}

                {selectedUnitId && (
                  <>
                    <div className="rounded-lg border border-border bg-surface-subtle p-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
                        <span className="inline-flex items-center gap-2">
                          <Users className="size-3.5 text-primary" />
                          Roster unit terpilih
                        </span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setRosterUnitFilter(selectedUnitId)
                              setActiveTab("roster")
                            }}
                            className="text-[11px] font-semibold text-primary hover:underline"
                          >
                            Kelola roster
                          </button>
                        )}
                      </div>
                      {selectedRoster.length === 0 ? (
                        <p className="mt-2 text-xs text-muted-foreground">Belum ada personel terdaftar.</p>
                      ) : (
                        <ul className="mt-2 space-y-1">
                          {selectedRoster.map((assignment) => (
                            <li key={assignment.id} className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                              <span className="truncate">{assignment.userLabel || assignment.userId}</span>
                              <span className="shrink-0 rounded bg-card px-1.5 py-0.5 text-[10px]">{assignment.assignmentRole}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-lg border border-border bg-surface-subtle p-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="size-3.5 text-primary" />
                          Riwayat posisi
                        </span>
                        <span className="font-normal text-muted-foreground">30 hari</span>
                      </div>
                      {historyLoading ? (
                        <p className="mt-2 text-xs text-muted-foreground">Memuat histori...</p>
                      ) : positionHistory.length === 0 ? (
                        <p className="mt-2 text-xs text-muted-foreground">Belum ada histori posisi.</p>
                      ) : (
                        <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto">
                          {positionHistory.slice(0, 20).map((position) => (
                            <li key={position.id} className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                              <span>
                                {position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}
                              </span>
                              <span className="shrink-0">{formatTime(position.capturedAt)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </>
                )}
              </div>
            </aside>
          </div>

          <div className="mx-auto grid w-full max-w-[1500px] gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-border bg-card p-4 shadow-operational">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-foreground">Tracker browser</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    GPS hanya dikirim untuk unit yang diizinkan server. Jika GPS tidak tersedia, sesi tetap aktif dan posisi terakhir tidak dikirim ulang.
                  </p>
                </div>
                <Gauge className="size-5 text-primary" />
              </div>
              <div className="mt-4 rounded-lg bg-surface-subtle p-3">
                <p className="text-xs font-semibold text-muted-foreground">Unit tracker</p>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {(writableUnit ?? selectedUnit)
                    ? `${(writableUnit ?? selectedUnit)!.code} · ${(writableUnit ?? selectedUnit)!.name}`
                    : "Pilih unit / assignment"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {trackingSession
                    ? `Session aktif · GPS ${latestPosition ? `${latestPosition.latitude.toFixed(5)}, ${latestPosition.longitude.toFixed(5)}` : "menunggu fix"}`
                    : "Belum ada session aktif"}
                </p>
              </div>
              {isAdmin || isMember ? (
                <>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {trackingSession ? (
                      <button
                        type="button"
                        onClick={() => void handleStop()}
                        className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-700"
                      >
                        <PauseCircle className="size-4" />
                        Hentikan tracking
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleStart()}
                        disabled={!writableUnit}
                        className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <PlayCircle className="size-4" />
                        Mulai tracking
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRequestSos}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Siren className="size-4" />
                      Kirim SOS
                    </button>
                    {watching &&
                      (gpsUnavailable ? (
                        <span
                          title="GPS tidak tersedia. Sesi tetap aktif dan posisi ini sudah usang."
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700"
                        >
                          Posisi terakhir · tidak terkini
                        </span>
                      ) : (
                        <span role="status" aria-live="polite" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                          GPS aktif
                        </span>
                      ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {TRACKING_UNIT_STATUSES.filter((status) => status !== "offline").map((status) => (
                      <button
                        type="button"
                        key={status}
                        onClick={() => void handleStatus(status)}
                        disabled={!writableUnit || isMutating}
                        className={cn("rounded-full border px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40", statusTone(status))}
                      >
                        {TRACKING_UNIT_STATUS_LABELS[status]}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-3 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                  Viewer hanya dapat melihat posisi, status, roster, dispatch, dan alert live.
                </p>
              )}
            </section>

            <section className="rounded-xl border border-border bg-card p-4 shadow-operational">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-foreground">Penugasan aktif</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Ringkasan unit yang sedang menerima dispatch</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("dispatch")}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Kelola Dispatch
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {activeDispatches.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                    Belum ada dispatch aktif.
                  </p>
                ) : (
                  activeDispatches.map((dispatch) => (
                    <div key={dispatch.id} className="rounded-lg border border-border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">{dispatch.unitCode || dispatch.unitId}</span>
                        <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">
                          {TRACKING_DISPATCH_STATUS_LABELS[dispatch.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-foreground">{dispatch.incidentTitle || dispatch.incidentId}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDistance(dispatch.distanceM)} · {formatEta(dispatch.etaSeconds)}
                        {dispatch.routeProvider ? ` · ${dispatch.routeProvider}` : ""}
                      </p>
                      {isAdmin && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(["acknowledged", "responding", "on_scene", "completed", "cancelled"] as TrackingDispatch["status"][]).map((status) => (
                            <button
                              type="button"
                              key={status}
                              disabled={isMutating}
                              className="rounded border border-border px-2 py-1 text-[11px] hover:bg-surface-subtle disabled:opacity-45"
                              onClick={() => void handleDispatchStatus(dispatch.id, status)}
                            >
                              {TRACKING_DISPATCH_STATUS_LABELS[status]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {/* TAB 2: KELOLA UNIT (ADMIN ONLY) */}
      {effectiveTab === "units" && isAdmin && (
        <UnitManagementTab
          units={managedUnits.length > 0 ? managedUnits : units}
          busy={isMutating}
          onCreateUnit={handleCreateUnit}
          onUpdateUnit={handleUpdateUnit}
          onRequestArchive={(unit) => setPendingConfirm({ kind: "archive-unit", unit })}
          onReactivateUnit={handleReactivateUnit}
          onRequestPermanentDelete={(unit) => setPendingConfirm({ kind: "delete-unit", unit })}
          onManageRoster={(unitId) => {
            setRosterUnitFilter(unitId)
            setActiveTab("roster")
          }}
        />
      )}

      {/* TAB 3: ROSTER & PERSONEL (ADMIN ONLY) */}
      {effectiveTab === "roster" && isAdmin && (
        <RosterManagementTab
          activeUnits={units}
          assignments={assignments}
          users={users}
          unitFilter={rosterUnitFilter}
          onUnitFilterChange={setRosterUnitFilter}
          busy={isMutating}
          onCreateAssignment={handleCreateAssignment}
          onUpdateAssignment={handleUpdateAssignment}
          onRequestRemoveAssignment={(assignment) => setPendingConfirm({ kind: "remove-assignment", assignment })}
          onCreatePersonnel={handleCreatePersonnel}
        />
      )}

      {/* TAB 4: DISPATCH & SOS */}
      {effectiveTab === "dispatch" && (
        <DispatchSosTab
          isAdmin={isAdmin}
          activeUnits={units}
          incidents={incidents}
          dispatches={activeDispatches}
          sosAlerts={openSos}
          busy={isMutating}
          onCreateDispatch={handleCreateDispatch}
          onUpdateDispatchStatus={handleDispatchStatus}
          onUpdateSosStatus={handleSosStatus}
        />
      )}

      {/* Shared Accessible Confirmation Dialog */}
      <ConfirmDialog
        open={pendingConfirm !== null}
        title={confirmDialogProps?.title || ""}
        description={confirmDialogProps?.description || ""}
        confirmLabel={confirmDialogProps?.confirmLabel}
        tone={confirmDialogProps?.tone}
        busy={isMutating}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingConfirm(null)}
      />
    </section>
  )
}
