"use client"

import { useState, useCallback, useEffect, type ReactNode } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import type { Incident, Shelter, EvacuationPoint, CustomMarker, CustomMarkerType, TrackingUnit } from "@/types/entities"
import {
  CUSTOM_MARKER_STATUS_LABELS,
  EVACUATION_POINT_STATUS_LABELS,
  EVACUATION_POINT_TYPE_LABELS,
  SHELTER_STATUS_LABELS,
  SHELTER_TYPE_LABELS,
} from "@/types/entities"
import { getIncidentService } from "@/api/IncidentApi"
import { getShelterService } from "@/api/ShelterApi"
import { getEvacuationPointService } from "@/api/EvacuationPointApi"
import customMarkerService from "@/api/CustomMarkerApi"
import customMarkerTypeService from "@/api/CustomMarkerTypeApi"
import { getTrackingLive } from "@/api/TrackingApi"
import { resetMapMarkers } from "@/api/MapMarkersApi"
import { isTrackingEnabled } from "@/lib/tracking-config"
import { createEntityDraftId, EntityFactory } from "@/api/EntityFactory"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import { MapEntitiesPanel, type MobilePanelState } from "@/components/map-entities-panel"
import IncidentDetail from "@/components/incident-detail"
import ReportForm from "@/components/report-form"
import type { ReportFormData } from "@/components/report-form"
import { saveIncidentReportForm } from "@/lib/incident-report-form-mutations"

import { ShelterForm } from "@/components/shelter-form"
import { EvacuationPointForm } from "@/components/evacuation-point-form"
import DashboardLayout from "@/components/dashboard-layout"
import type { DashboardView } from "@/components/dashboard-layout"
import DashboardOverview from "@/components/dashboard-overview"

import UserManagement from "@/components/user-management"
import IncidentReport from "@/components/incident-report"
import { CustomMarkerManagement } from "@/components/custom-marker-management"
import { CustomMarkerForm } from "@/components/custom-marker-form"
import { DefaultSessionIndicator } from "@/components/default-session-indicator"
import { MapControls, MapControlsHorizontal } from "@/components/map-controls"
import type { MapControlMethods } from "@/components/disaster-map"
import { useModalA11y } from "@/hooks/use-modal-a11y"
import { cn } from "@/lib/utils"
import { Edit3, Home, MapPin, MapPinned, Navigation2, Phone, Radio, RotateCcw, X } from "lucide-react"

const DisasterMap = dynamic(() => import("@/components/disaster-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Memuat peta...</p>
      </div>
    </div>
  ),
})

function detailStatusClass(status: string) {
  const styles: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-700",
    operational: "bg-emerald-100 text-emerald-700",
    inactive: "bg-gray-100 text-gray-700",
    closed: "bg-gray-100 text-gray-700",
    full: "bg-red-100 text-red-700",
    archived: "bg-gray-100 text-gray-700",
    under_construction: "bg-amber-100 text-amber-700",
  }
  return styles[status] || "bg-muted text-muted-foreground"
}

function formatTrackingTime(value?: string | null) {
  if (!value) return "Belum ada"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Waktu tidak valid" : date.toISOString().slice(11, 16)
}

function InfoRow({ label, value }: { label: string; value?: ReactNode }) {
  if (value === undefined || value === null || value === "") return null
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2 last:border-b-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="max-w-[62%] text-right text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}

function EntityDetailPanel({
  title,
  subtitle,
  icon,
  status,
  statusLabel,
  typeLabel,
  description,
  address,
  children,
  canEdit,
  onEdit,
  onClose,
}: {
  title: string
  subtitle: string
  icon: ReactNode
  status: string
  statusLabel: string
  typeLabel?: string
  description?: string
  address?: string
  children: ReactNode
  canEdit: boolean
  onEdit: () => void
  onClose: () => void
}) {
  return (
    <div className="flex h-full w-full max-w-[380px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl" role="dialog" aria-modal="false" aria-labelledby="entity-detail-title">
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{subtitle}</p>
            <h3 id="entity-detail-title" className="truncate text-base font-bold text-foreground">{title}</h3>
          </div>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Tutup detail">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="mb-4 flex flex-wrap gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${detailStatusClass(status)}`}>{statusLabel}</span>
          {typeLabel && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{typeLabel}</span>}
        </div>
        {description && <p className="mb-4 rounded-lg bg-muted/40 p-3 text-sm leading-relaxed text-foreground">{description}</p>}
        {address && (
          <div className="mb-4 flex gap-2 rounded-lg border border-border p-3 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{address}</span>
          </div>
        )}
        <div className="space-y-1">{children}</div>
      </div>

      {canEdit && (
        <div className="border-t border-border p-4">
          <button
            onClick={onEdit}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Edit3 className="h-4 w-4" />
            Update
          </button>
        </div>
      )}
    </div>
  )
}

export default function HomePage() {
  // Auth
  const { session, login, logout, isLoggingIn } = useAuth()

  // Incident state
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [showReportForm, setShowReportForm] = useState(false)
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [reportCoords, setReportCoords] = useState<{ lat: number; lng: number } | null>(null)

  // Shelter state
  const [shelters, setShelters] = useState<Shelter[]>([])
  const [selectedShelter, setSelectedShelter] = useState<Shelter | null>(null)
  const [showShelterForm, setShowShelterForm] = useState(false)
  const [editingShelter, setEditingShelter] = useState<Shelter | null>(null)

  // Evacuation point state
  const [evacuationPoints, setEvacuationPoints] = useState<EvacuationPoint[]>([])
  const [selectedEvacuationPoint, setSelectedEvacuationPoint] = useState<EvacuationPoint | null>(null)
  const [showEvacuationForm, setShowEvacuationForm] = useState(false)
  const [editingEvacuationPoint, setEditingEvacuationPoint] = useState<EvacuationPoint | null>(null)

  // Custom marker state
  const [customMarkers, setCustomMarkers] = useState<CustomMarker[]>([])
  const [customMarkerTypes, setCustomMarkerTypes] = useState<CustomMarkerType[]>([])
  const [selectedCustomMarker, setSelectedCustomMarker] = useState<CustomMarker | null>(null)
  const [showCustomMarkerForm, setShowCustomMarkerForm] = useState(false)
  const [editingCustomMarker, setEditingCustomMarker] = useState<CustomMarker | null>(null)
  const closeCustomMarkerForm = useCallback(() => {
    setShowCustomMarkerForm(false)
    setEditingCustomMarker(null)
  }, [])
  const customMarkerDialogRef = useModalA11y<HTMLDivElement>(closeCustomMarkerForm, { enabled: showCustomMarkerForm })

  // Tracking layer is polled independently so an API hiccup cannot reset the existing map data.
  const [trackingUnits, setTrackingUnits] = useState<TrackingUnit[]>([])
  const [selectedTrackingUnit, setSelectedTrackingUnit] = useState<TrackingUnit | null>(null)
  const [trackingError, setTrackingError] = useState<string | null>(null)

  // Map controls
  const [mapControls, setMapControls] = useState<MapControlMethods | null>(null)
  const [currentMapLayer, setCurrentMapLayer] = useState("light")

  // Sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobilePanelState, setMobilePanelState] = useState<MobilePanelState>("peek")
  const [mapDataError, setMapDataError] = useState<string | null>(null)
  const [isResettingMap, setIsResettingMap] = useState(false)
  const [mapResetMessage, setMapResetMessage] = useState<string | null>(null)

  // Navigation
  const [activeMenu, setActiveMenu] = useState("dashboard")
  const [isLoading, setIsLoading] = useState(true)

  // Dashboard state
  const [dashboardView, setDashboardView] = useState<DashboardView>("overview")

  // Login required state for triggering login modal
  const [requestLoginForReport, setRequestLoginForReport] = useState(false)

  // =============================================
  // DATA LOADING
  // =============================================

  const loadIncidents = useCallback(async () => {
    try {
      const data = await getIncidentService().getAll()
      setIncidents(data)
    } catch {
      setMapDataError("Sebagian data peta belum dapat dimuat.")
    }
  }, [])

  const loadShelters = useCallback(async () => {
    try {
      const data = await getShelterService().getAll()
      setShelters(data)
    } catch {
      setMapDataError("Sebagian data peta belum dapat dimuat.")
    }
  }, [])

  const loadEvacuationPoints = useCallback(async () => {
    try {
      const data = await getEvacuationPointService().getAll()
      setEvacuationPoints(data)
    } catch {
      setMapDataError("Sebagian data peta belum dapat dimuat.")
    }
  }, [])

  const loadCustomMarkers = useCallback(async () => {
    try {
      const data = await customMarkerService.getAll()
      setCustomMarkers(data)
    } catch {
      setMapDataError("Sebagian data peta belum dapat dimuat.")
    }
  }, [])

  const loadCustomMarkerTypes = useCallback(async () => {
    try {
      const data = await customMarkerTypeService.getActiveTypes()
      setCustomMarkerTypes(data)
    } catch {
      setMapDataError("Sebagian data peta belum dapat dimuat.")
    }
  }, [])

  const loadAllMapData = useCallback(async () => {
    setIsLoading(true)
    setMapDataError(null)
    await Promise.all([loadIncidents(), loadShelters(), loadEvacuationPoints(), loadCustomMarkers(), loadCustomMarkerTypes()])
    setIsLoading(false)
  }, [loadIncidents, loadShelters, loadEvacuationPoints, loadCustomMarkers, loadCustomMarkerTypes])

  const handleResetMapMarkers = useCallback(async () => {
    if (session?.user.role !== "admin" || isResettingMap) return
    const confirmed = window.confirm(
      "Reset semua marker kejadian, posko, titik evakuasi, dan marker kustom? Record akan di-soft-delete dan tetap tersimpan untuk audit."
    )
    if (!confirmed) return

    setIsResettingMap(true)
    setMapResetMessage(null)
    try {
      const result = await resetMapMarkers()
      const deletedCount = Object.values(result.deleted).reduce((total, count) => total + Number(count || 0), 0)
      setIncidents([])
      setShelters([])
      setEvacuationPoints([])
      setCustomMarkers([])
      setSelectedIncident(null)
      setSelectedShelter(null)
      setSelectedEvacuationPoint(null)
      setSelectedCustomMarker(null)
      setShowDetail(false)
      setMapDataError(null)
      setMapResetMessage(deletedCount > 0
        ? `Peta dibersihkan. ${deletedCount} record di-soft-delete.`
        : "Tidak ada record marker aktif untuk dihapus.")
    } catch (resetError) {
      setMapResetMessage(resetError instanceof Error ? resetError.message : "Marker peta belum dapat direset.")
    } finally {
      setIsResettingMap(false)
    }
  }, [isResettingMap, session])

  const loadTrackingUnits = useCallback(async () => {
    if (!session || !isTrackingEnabled()) return
    try {
      const snapshot = await getTrackingLive()
      setTrackingUnits(snapshot.units)
      setSelectedTrackingUnit((current) => current ? snapshot.units.find((unit) => unit.id === current.id) || null : null)
      setTrackingError(null)
    } catch (error) {
      setTrackingError(error instanceof Error ? error.message : "Live tracking belum dapat dimuat.")
    }
  }, [session])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAllMapData()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadAllMapData])

  useEffect(() => {
    if (!session || !isTrackingEnabled()) {
      const clearTimer = window.setTimeout(() => {
        setTrackingUnits([])
        setSelectedTrackingUnit(null)
      }, 0)
      return () => window.clearTimeout(clearTimer)
    }
    const initialLoad = window.setTimeout(() => void loadTrackingUnits(), 0)
    const timer = window.setInterval(() => void loadTrackingUnits(), 10000)
    return () => {
      window.clearTimeout(initialLoad)
      window.clearInterval(timer)
    }
  }, [loadTrackingUnits, session])

  // When user logs out, keep Dashboard as the single map entry point.
  const handleLogout = useCallback(() => {
    logout()
    setActiveMenu("dashboard")
    setDashboardView("overview")
  }, [logout])

  // =============================================
  // INCIDENT HANDLERS
  // =============================================

  const handleSelectIncident = useCallback((incident: Incident) => {
    setSelectedIncident(incident)
    setSelectedShelter(null)
    setSelectedEvacuationPoint(null)
    setSelectedCustomMarker(null)
    setShowDetail(true)
  }, [])

  const handleSelectTrackingUnit = useCallback((unit: TrackingUnit) => {
    setSelectedTrackingUnit(unit)
    setSelectedIncident(null)
    setSelectedShelter(null)
    setSelectedEvacuationPoint(null)
    setSelectedCustomMarker(null)
    setShowDetail(true)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setShowDetail(false)
    setSelectedIncident(null)
    setSelectedShelter(null)
    setSelectedEvacuationPoint(null)
    setSelectedCustomMarker(null)
    setSelectedTrackingUnit(null)
  }, [])

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setReportCoords({ lat, lng })
  }, [])

  const handleOpenReport = useCallback(() => {
    if (!session) {
      setRequestLoginForReport(true)
      return
    }
    if (session.user.role === "viewer") return
    setEditingIncident(null)
    setShowReportForm(true)
  }, [session])

  const handleCloseReport = useCallback(() => {
    setShowReportForm(false)
    setEditingIncident(null)
    setReportCoords(null)
  }, [])

  const handleOpenIncidentEdit = useCallback(() => {
    if (!selectedIncident || !session || session.user.role === "viewer") return
    setEditingIncident(selectedIncident)
    setShowDetail(false)
    setShowReportForm(true)
  }, [selectedIncident, session])

  const handleIncidentUpdate = useCallback(async () => {
    await loadIncidents()
    if (selectedIncident) {
      const updated = await getIncidentService().getById(selectedIncident.id)
      if (updated) setSelectedIncident(updated)
    }
  }, [loadIncidents, selectedIncident])

  const handleSubmitReport = useCallback(async (data: ReportFormData) => {
    if (!session || session.user.role === "viewer") return
    const saved = await saveIncidentReportForm(data, session)
    setIncidents((previous) => data.incident.id ? previous.map((item) => item.id === saved.id ? saved : item) : [saved, ...previous])
    setShowReportForm(false)
    setEditingIncident(null)
    setReportCoords(null)
    setSelectedIncident(saved)
    setShowDetail(true)
  }, [session])

  // =============================================
  // SHELTER HANDLERS
  // =============================================

  const handleSelectShelter = useCallback((shelter: Shelter) => {
    setSelectedShelter(shelter)
    setSelectedIncident(null)
    setSelectedEvacuationPoint(null)
    setSelectedCustomMarker(null)
    setShowDetail(true)
  }, [])

  const handleCreateShelter = useCallback(() => {
    setEditingShelter(null)
    setShowShelterForm(true)
  }, [])

  const handleSubmitShelter = useCallback(async (data: Partial<Shelter>) => {
    if (session?.user.role !== "admin") return
    if (data.id) {
      // Update existing
      await getShelterService().update(data.id, data)
    } else {
      // Create new
      const shelter = EntityFactory.createShelter(data)
      await getShelterService().create(shelter)
    }
    await loadShelters()
    setShowShelterForm(false)
    setEditingShelter(null)
    if (data.id) setSelectedShelter(data as Shelter)
  }, [loadShelters, session])

  const handleDeleteShelter = useCallback(async (id: string) => {
    if (session?.user.role !== "admin") return
    await getShelterService().delete(id)
    await loadShelters()
    setShowShelterForm(false)
    setEditingShelter(null)
    setSelectedShelter(null)
  }, [loadShelters, session])

  // =============================================
  // EVACUATION POINT HANDLERS
  // =============================================

  const handleSelectEvacuationPoint = useCallback((point: EvacuationPoint) => {
    setSelectedEvacuationPoint(point)
    setSelectedIncident(null)
    setSelectedShelter(null)
    setSelectedCustomMarker(null)
    setShowDetail(true)
  }, [])

  const handleCreateEvacuationPoint = useCallback(() => {
    setEditingEvacuationPoint(null)
    setShowEvacuationForm(true)
  }, [])

  const handleSubmitEvacuationPoint = useCallback(async (data: Partial<EvacuationPoint>) => {
    if (session?.user.role !== "admin") return
    if (data.id) {
      await getEvacuationPointService().update(data.id, data)
    } else {
      const point = EntityFactory.createEvacuationPoint(data)
      await getEvacuationPointService().create(point)
    }
    await loadEvacuationPoints()
    setShowEvacuationForm(false)
    setEditingEvacuationPoint(null)
    if (data.id) setSelectedEvacuationPoint(data as EvacuationPoint)
  }, [loadEvacuationPoints, session])

  const handleDeleteEvacuationPoint = useCallback(async (id: string) => {
    if (session?.user.role !== "admin") return
    await getEvacuationPointService().delete(id)
    await loadEvacuationPoints()
    setShowEvacuationForm(false)
    setEditingEvacuationPoint(null)
    setSelectedEvacuationPoint(null)
  }, [loadEvacuationPoints, session])

  // =============================================
  // CUSTOM MARKER HANDLERS
  // =============================================

  const handleSelectCustomMarker = useCallback((marker: CustomMarker) => {
    setSelectedCustomMarker(marker)
    setSelectedIncident(null)
    setSelectedShelter(null)
    setSelectedEvacuationPoint(null)
    setShowDetail(true)
  }, [])

  const handleCreateCustomMarker = useCallback(() => {
    if (session?.user.role !== "admin") return
    setEditingCustomMarker(null)
    setShowCustomMarkerForm(true)
  }, [session])

  const handleSubmitCustomMarker = useCallback(async (data: Omit<CustomMarker, "id" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString()
    const payload: CustomMarker = {
      ...data,
      id: editingCustomMarker?.id || createEntityDraftId("CM"),
      createdAt: editingCustomMarker?.createdAt || now,
      updatedAt: now,
      createdBy: editingCustomMarker?.createdBy || session?.user.id || data.createdBy,
      updatedBy: session?.user.id || data.updatedBy,
    }

    if (editingCustomMarker) {
      await customMarkerService.update(editingCustomMarker.id, payload)
    } else {
      await customMarkerService.create(payload)
    }

    await loadCustomMarkers()
    setShowCustomMarkerForm(false)
    setEditingCustomMarker(null)
    setSelectedCustomMarker(payload)
  }, [editingCustomMarker, loadCustomMarkers, session])

  // =============================================
  // MAP POPUP EVENTS
  // =============================================

  useEffect(() => {
    const incidentHandler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      const incident = incidents.find((i) => i.id === detail)
      if (incident) handleSelectIncident(incident)
    }
    const shelterHandler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      const shelter = shelters.find((s) => s.id === detail)
      if (shelter) handleSelectShelter(shelter)
    }
    const evacuationHandler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      const point = evacuationPoints.find((p) => p.id === detail)
      if (point) handleSelectEvacuationPoint(point)
    }
    const customMarkerHandler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      const marker = customMarkers.find((m) => m.id === detail)
      if (marker) handleSelectCustomMarker(marker)
    }

    window.addEventListener("select-incident", incidentHandler)
    window.addEventListener("select-shelter", shelterHandler)
    window.addEventListener("select-evacuation", evacuationHandler)
    window.addEventListener("select-custom-marker", customMarkerHandler)
    return () => {
      window.removeEventListener("select-incident", incidentHandler)
      window.removeEventListener("select-shelter", shelterHandler)
      window.removeEventListener("select-evacuation", evacuationHandler)
      window.removeEventListener("select-custom-marker", customMarkerHandler)
    }
  }, [incidents, shelters, evacuationPoints, customMarkers, handleSelectIncident, handleSelectShelter, handleSelectEvacuationPoint, handleSelectCustomMarker])

  // =============================================
  // NAVIGATION
  // =============================================

  const handleMenuChange = useCallback((menu: string) => {
    setActiveMenu(menu)
    if (menu === "dashboard") {
      if (session?.user.role === "admin") {
        setDashboardView("overview")
      } else {
        setDashboardView("my-profile")
      }
    }
  }, [session])

  const renderDashboardContent = () => {
    if (!session) return null
    const isAdmin = session.user.role === "admin"

    switch (dashboardView) {
      case "overview":
        return <DashboardOverview session={session} />
      case "manage-members":
        return isAdmin ? <UserManagement session={session} /> : null
      case "incident-report":
        return <IncidentReport session={session} />
      case "reports":
        return null
      case "my-profile":
        return <DashboardOverview session={session} />
      case "custom-markers":
        return isAdmin ? (
          <div className="flex flex-1 flex-col overflow-hidden p-6">
            <div className="mb-4">
              <h1 className="text-3xl font-bold text-foreground">Kelola Marker Kustom</h1>
              <p className="text-sm text-muted-foreground">
                Create and manage custom map markers with flexible attributes
              </p>
            </div>
            <div className="flex-1 overflow-auto">
              <CustomMarkerManagement />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-muted-foreground">Admin access required.</p>
          </div>
        )
      default:
        return <DashboardOverview session={session} />
    }
  }

  // =============================================
  // RENDER
  // =============================================

  return (
    <main className="app-viewport">
      {/* Top Navbar */}
      <Navbar
        activeMenu={activeMenu}
        onMenuChange={handleMenuChange}
        session={session}
        onLogin={login}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
        forceShowLogin={requestLoginForReport}
        onForceShowLoginHandled={() => setRequestLoginForReport(false)}
        currentDashboardView={dashboardView}
        onDashboardViewChange={setDashboardView}
      />

      {/* Default Session Indicator */}
      <div className="px-4 pt-2">
        <DefaultSessionIndicator />
      </div>

      {/* Legacy dashboard subview container kept for direct in-page switches. Routes use dedicated pages. */}
      {activeMenu === "dashboard-panel" && session && (
        <DashboardLayout
          session={session}
          activeView={dashboardView}
          onViewChange={setDashboardView}
          onLogout={handleLogout}
        >
          {renderDashboardContent()}
        </DashboardLayout>
      )}

      {/* Dashboard Map View */}
      {(activeMenu === "dashboard" || activeMenu === "peta") && (
        <div className="relative flex-1">
          <div className="absolute inset-0">
            {isLoading ? (
              <div className="flex h-full w-full items-center justify-center bg-muted">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                  <p className="text-sm text-muted-foreground">Memuat data...</p>
                </div>
              </div>
            ) : (
              <DisasterMap
                incidents={incidents}
                shelters={shelters}
                evacuationPoints={evacuationPoints}
                customMarkers={customMarkers}
                customMarkerTypes={customMarkerTypes}
                selectedIncident={selectedIncident}
                selectedShelter={selectedShelter}
                selectedEvacuationPoint={selectedEvacuationPoint}
                selectedCustomMarker={selectedCustomMarker}
                trackingUnits={trackingUnits}
                selectedTrackingUnitId={selectedTrackingUnit?.id || null}
                onSelectIncident={handleSelectIncident}
                onSelectShelter={handleSelectShelter}
                onSelectEvacuationPoint={handleSelectEvacuationPoint}
                onSelectCustomMarker={handleSelectCustomMarker}
                onSelectTrackingUnit={handleSelectTrackingUnit}
                onMapClick={handleMapClick}
                onMapReady={setMapControls}
                currentLayer={currentMapLayer}
              />
            )}
          </div>

          {trackingError && isTrackingEnabled() && (
            <div className="pointer-events-none absolute inset-x-4 top-4 z-[700] flex justify-center md:justify-end">
              <div role="status" className="pointer-events-auto max-w-sm rounded-lg border border-amber-200 bg-amber-50/95 px-3 py-2 text-xs font-medium text-amber-900 shadow-operational">
                Live tracking belum tersambung. Marker terakhir tetap dipertahankan.
              </div>
            </div>
          )}

          {session?.user.role === "admin" && (
            <div className="absolute right-4 top-16 z-[650] flex max-w-[calc(100%-2rem)] flex-col items-end gap-2 md:top-4">
              <button
                type="button"
                onClick={() => void handleResetMapMarkers()}
                disabled={isResettingMap}
                className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 bg-card px-3 text-xs font-semibold text-red-700 shadow-operational transition-colors hover:bg-red-50 disabled:cursor-wait disabled:opacity-70"
                aria-label="Reset semua marker peta dengan soft delete"
              >
                <RotateCcw className={`size-4${isResettingMap ? " animate-spin" : ""}`} aria-hidden="true" />
                {isResettingMap ? "Mereset marker..." : "Reset semua marker"}
              </button>
              {mapResetMessage && (
                <p role="status" className="max-w-sm rounded-lg border border-border bg-card/95 px-3 py-2 text-xs text-foreground shadow-operational">
                  {mapResetMessage}
                </p>
              )}
            </div>
          )}

          {/* Floating Sidebar - Left: Unified entities panel */}
          <div className="layer-map-panel absolute left-4 top-4 hidden h-[calc(100%-2rem)] md:block">
            {sidebarCollapsed ? (
              <div className="flex flex-col items-center gap-3 rounded-xl bg-card p-2 shadow-lg">
                <button
                  onClick={() => setSidebarCollapsed(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                  aria-label="Buka sidebar"
                >
                  <MapPin className="h-5 w-5" />
                </button>
                <div className="h-px w-6 bg-border" />
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-red-600">{incidents.filter((i) => i.severityLevel === "high").length}</span>
                  <span className="text-[10px] text-muted-foreground">Kritis</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-blue-600">{shelters.filter((s) => s.status === "active").length}</span>
                  <span className="text-[10px] text-muted-foreground">Posko</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-emerald-600">{evacuationPoints.filter((e) => e.status === "operational").length}</span>
                  <span className="text-[10px] text-muted-foreground">Evakuasi</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-violet-600">{customMarkers.filter((m) => m.status === "active").length}</span>
                  <span className="text-[10px] text-muted-foreground">Marker</span>
                </div>
                {isTrackingEnabled() && <div className="flex flex-col items-center gap-1"><span className="text-xs font-bold text-emerald-600">{trackingUnits.filter((unit) => unit.isOnline).length}</span><span className="text-[10px] text-muted-foreground">Tracking</span></div>}
              </div>
            ) : (
              <div className="h-full overflow-hidden rounded-xl shadow-lg">
                <MapEntitiesPanel
                  incidents={incidents}
                  shelters={shelters}
                  evacuationPoints={evacuationPoints}
                  customMarkers={customMarkers}
                  customMarkerTypes={customMarkerTypes}
                  selectedIncident={selectedIncident}
                  selectedShelter={selectedShelter}
                  selectedEvacuationPoint={selectedEvacuationPoint}
                  selectedCustomMarker={selectedCustomMarker}
                  onSelectIncident={handleSelectIncident}
                  onSelectShelter={handleSelectShelter}
                  onSelectEvacuationPoint={handleSelectEvacuationPoint}
                  onSelectCustomMarker={handleSelectCustomMarker}
                  onCreateIncident={handleOpenReport}
                  onCreateShelter={handleCreateShelter}
                  onCreateEvacuationPoint={handleCreateEvacuationPoint}
                  onCreateCustomMarker={handleCreateCustomMarker}
                  session={session}
                  collapsed={false}
                  onCollapse={(c) => setSidebarCollapsed(c)}
                  dataError={mapDataError}
                  onRetry={() => void loadAllMapData()}
                />
              </div>
            )}
          </div>

          <div
            className={cn(
              "layer-map-panel absolute inset-x-0 bottom-0 max-h-[calc(100%-4.5rem)] overflow-hidden rounded-t-2xl border border-border bg-card shadow-overlay transition-[height] duration-[var(--motion-overlay)] ease-[var(--motion-ease)] md:hidden",
              mobilePanelState === "peek" && "h-24",
              mobilePanelState === "half" && "h-[44%]",
              mobilePanelState === "full" && "h-[calc(100%-4.5rem)]",
            )}
          >
            <MapEntitiesPanel
              incidents={incidents}
              shelters={shelters}
              evacuationPoints={evacuationPoints}
              customMarkers={customMarkers}
              customMarkerTypes={customMarkerTypes}
              selectedIncident={selectedIncident}
              selectedShelter={selectedShelter}
              selectedEvacuationPoint={selectedEvacuationPoint}
              selectedCustomMarker={selectedCustomMarker}
              onSelectIncident={handleSelectIncident}
              onSelectShelter={handleSelectShelter}
              onSelectEvacuationPoint={handleSelectEvacuationPoint}
              onSelectCustomMarker={handleSelectCustomMarker}
              onCreateIncident={handleOpenReport}
              onCreateShelter={handleCreateShelter}
              onCreateEvacuationPoint={handleCreateEvacuationPoint}
              onCreateCustomMarker={handleCreateCustomMarker}
              session={session}
              collapsed={false}
              onCollapse={() => setMobilePanelState("peek")}
              mobile
              mobileState={mobilePanelState}
              onMobileStateChange={setMobilePanelState}
              dataError={mapDataError}
              onRetry={() => void loadAllMapData()}
            />
          </div>

          {/* Floating Detail Panel - Right */}
          {showDetail && selectedIncident && (
            <div className="absolute inset-x-0 top-12 bottom-0 z-[600] md:inset-x-auto md:right-4 md:top-4 md:bottom-auto md:h-[90%]">
              <IncidentDetail
                incident={selectedIncident}
                onClose={handleCloseDetail}
                onEdit={handleOpenIncidentEdit}
                onIncidentUpdate={handleIncidentUpdate}
                session={session}
              />
            </div>
          )}

          {showDetail && selectedShelter && (
            <div className="absolute inset-x-0 top-12 bottom-0 z-[600] md:inset-x-auto md:right-4 md:top-4 md:bottom-auto md:h-[90%]">
              <EntityDetailPanel
                title={selectedShelter.name}
                subtitle="Detail Posko"
                icon={<Home className="h-5 w-5" />}
                status={selectedShelter.status}
                statusLabel={SHELTER_STATUS_LABELS[selectedShelter.status]}
                typeLabel={SHELTER_TYPE_LABELS[selectedShelter.type]}
                description={selectedShelter.description}
                address={selectedShelter.location.fullAddress}
                canEdit={session?.user.role === "admin"}
                onEdit={() => {
                  setEditingShelter(selectedShelter)
                  setShowShelterForm(true)
                }}
                onClose={handleCloseDetail}
              >
                <InfoRow label="Kecamatan" value={selectedShelter.location.district} />
                <InfoRow
                  label="Kapasitas"
                  value={`${selectedShelter.capacity?.occupied ?? 0}/${selectedShelter.capacity?.total ?? 0} terisi (${selectedShelter.capacity?.available ?? 0} tersedia)`}
                />
                <InfoRow label="Koordinator" value={selectedShelter.contact?.coordinatorName} />
                <InfoRow label="Callsign" value={selectedShelter.contact?.coordinatorCallsign} />
                <InfoRow
                  label="Telepon"
                  value={selectedShelter.contact?.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {selectedShelter.contact.phone}
                    </span>
                  )}
                />
                <InfoRow
                  label="Fasilitas"
                  value={Object.entries({
                    "Air Bersih": selectedShelter.facilities?.hasWater,
                    Listrik: selectedShelter.facilities?.hasElectricity,
                    Medis: selectedShelter.facilities?.hasMedical,
                    Dapur: selectedShelter.facilities?.hasKitchen,
                    MCK: selectedShelter.facilities?.hasToilet,
                    Generator: selectedShelter.facilities?.hasGenerator,
                    Radio: selectedShelter.facilities?.hasRadio,
                  }).filter(([, enabled]) => enabled).map(([label]) => label).join(", ") || "-"}
                />
                <InfoRow label="Catatan" value={selectedShelter.notes} />
              </EntityDetailPanel>
            </div>
          )}

          {showDetail && selectedEvacuationPoint && (
            <div className="absolute inset-x-0 top-12 bottom-0 z-[600] md:inset-x-auto md:right-4 md:top-4 md:bottom-auto md:h-[90%]">
              <EntityDetailPanel
                title={selectedEvacuationPoint.name}
                subtitle="Detail Titik Evakuasi"
                icon={<Navigation2 className="h-5 w-5" />}
                status={selectedEvacuationPoint.status}
                statusLabel={EVACUATION_POINT_STATUS_LABELS[selectedEvacuationPoint.status]}
                typeLabel={EVACUATION_POINT_TYPE_LABELS[selectedEvacuationPoint.type]}
                description={selectedEvacuationPoint.description}
                address={selectedEvacuationPoint.location.fullAddress}
                canEdit={session?.user.role === "admin"}
                onEdit={() => {
                  setEditingEvacuationPoint(selectedEvacuationPoint)
                  setShowEvacuationForm(true)
                }}
                onClose={handleCloseDetail}
              >
                <InfoRow label="Kecamatan" value={selectedEvacuationPoint.location.district} />
                <InfoRow
                  label="Kapasitas"
                  value={`~${selectedEvacuationPoint.capacity?.estimatedCapacity ?? 0} orang (${selectedEvacuationPoint.capacity?.currentOccupancy ?? 0} saat ini)`}
                />
                <InfoRow label="Titik kumpul" value={selectedEvacuationPoint.assembly ? "Ya" : "Tidak"} />
                <InfoRow label="Fasilitas" value={selectedEvacuationPoint.facilities?.join(", ") || "-"} />
                <InfoRow label="Kontak" value={selectedEvacuationPoint.contactPerson} />
                <InfoRow label="Telepon" value={selectedEvacuationPoint.contactPhone} />
                <InfoRow
                  label="Aksesibilitas"
                  value={Object.entries({
                    "Akses Kendaraan": selectedEvacuationPoint.accessibility?.vehicleAccess,
                    "Kursi Roda": selectedEvacuationPoint.accessibility?.wheelchairAccessible,
                    "Tahan Banjir": selectedEvacuationPoint.accessibility?.floodProof,
                    "Tahan Gempa": selectedEvacuationPoint.accessibility?.earthquakeResistant,
                  }).filter(([, enabled]) => enabled).map(([label]) => label).join(", ") || "-"}
                />
                <InfoRow label="Catatan" value={selectedEvacuationPoint.notes} />
              </EntityDetailPanel>
            </div>
          )}

          {showDetail && selectedCustomMarker && (
            <div className="absolute inset-x-0 top-12 bottom-0 z-[600] md:inset-x-auto md:right-4 md:top-4 md:bottom-auto md:h-[90%]">
              {(() => {
                const markerType = customMarkerTypes.find((type) => type.id === selectedCustomMarker.markerTypeId)
                return (
                  <EntityDetailPanel
                    title={selectedCustomMarker.title}
                    subtitle="Detail Marker Kustom"
                    icon={
                      <span className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-bold text-white" style={{ backgroundColor: markerType?.color || "#7c3aed" }}>
                        {markerType?.icon || <MapPinned className="h-4 w-4" />}
                      </span>
                    }
                    status={selectedCustomMarker.status}
                    statusLabel={CUSTOM_MARKER_STATUS_LABELS[selectedCustomMarker.status]}
                    typeLabel={markerType?.name || "Marker Kustom"}
                    description={selectedCustomMarker.description}
                    address={selectedCustomMarker.location.fullAddress}
                    canEdit={session?.user.role === "admin"}
                    onEdit={() => {
                      setEditingCustomMarker(selectedCustomMarker)
                      setShowCustomMarkerForm(true)
                    }}
                    onClose={handleCloseDetail}
                  >
                    <InfoRow label="Kecamatan" value={selectedCustomMarker.location.district} />
                    {markerType?.attributes.map((attr) => {
                      const value = selectedCustomMarker.attributeValues?.[attr.key]
                      const displayValue = attr.type === "boolean" ? (value ? "Ya" : "Tidak") : String(value ?? "-")
                      return <InfoRow key={attr.key} label={attr.label} value={displayValue} />
                    })}
                    <InfoRow label="Dibuat oleh" value={selectedCustomMarker.createdBy} />
                    <InfoRow label="Diupdate oleh" value={selectedCustomMarker.updatedBy} />
                    <InfoRow label="Catatan" value={selectedCustomMarker.notes} />
                  </EntityDetailPanel>
                )
              })()}
            </div>
          )}

          {showDetail && selectedTrackingUnit && (
            <div className="absolute inset-x-0 top-12 bottom-0 z-[600] md:inset-x-auto md:right-4 md:top-4 md:bottom-auto md:h-[90%]">
              <EntityDetailPanel
                title={selectedTrackingUnit.name}
                subtitle={`Unit ${selectedTrackingUnit.code}`}
                icon={<Radio className="h-5 w-5" />}
                status={selectedTrackingUnit.status}
                statusLabel={selectedTrackingUnit.isOnline ? selectedTrackingUnit.status.replaceAll("_", " ") : "Offline"}
                typeLabel={selectedTrackingUnit.type.replaceAll("_", " ")}
                description={selectedTrackingUnit.description || undefined}
                address={selectedTrackingUnit.latestPosition ? `${selectedTrackingUnit.latestPosition.latitude.toFixed(6)}, ${selectedTrackingUnit.latestPosition.longitude.toFixed(6)}` : "Belum ada koordinat GPS"}
                canEdit={false}
                onEdit={() => undefined}
                onClose={handleCloseDetail}
              >
                <InfoRow label="Status koneksi" value={selectedTrackingUnit.isOnline ? "Online" : "Offline / tidak ada heartbeat 30 detik"} />
                <InfoRow label="Personel" value={`${selectedTrackingUnit.rosterCount ?? 0} orang`} />
                <InfoRow label="Update terakhir" value={formatTrackingTime(selectedTrackingUnit.lastSeenAt)} />
                <InfoRow label="Kecepatan" value={selectedTrackingUnit.latestPosition?.speedKph != null ? `${selectedTrackingUnit.latestPosition.speedKph.toFixed(1)} km/jam` : "Belum tersedia"} />
                <InfoRow label="Akurasi GPS" value={selectedTrackingUnit.latestPosition?.accuracyM != null ? `${Math.round(selectedTrackingUnit.latestPosition.accuracyM)} m` : "Belum tersedia"} />
              </EntityDetailPanel>
            </div>
          )}

          {/* Report Form Modal */}
          {showReportForm && session && session.user.role !== "viewer" && (
            <ReportForm
              onClose={handleCloseReport}
              onSubmit={handleSubmitReport}
              initialLat={reportCoords?.lat}
              initialLng={reportCoords?.lng}
              session={session}
              initialIncident={editingIncident}
            />
          )}

          {/* Shelter Form Modal */}
          {showShelterForm && session?.user.role === "admin" && (
            <ShelterForm
              shelter={editingShelter}
              onSubmit={handleSubmitShelter}
              onDelete={handleDeleteShelter}
              onClose={() => { setShowShelterForm(false); setEditingShelter(null) }}
              initialCoords={reportCoords}
            />
          )}

          {/* Evacuation Point Form Modal */}
          {showEvacuationForm && session?.user.role === "admin" && (
            <EvacuationPointForm
              point={editingEvacuationPoint}
              onSubmit={handleSubmitEvacuationPoint}
              onDelete={handleDeleteEvacuationPoint}
              onClose={() => { setShowEvacuationForm(false); setEditingEvacuationPoint(null) }}
              initialCoords={reportCoords}
            />
          )}

          {showCustomMarkerForm && session?.user.role === "admin" && (
            <div ref={customMarkerDialogRef} className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="dashboard-custom-marker-title" aria-describedby="dashboard-custom-marker-description">
              <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-card shadow-2xl">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <div>
                    <h3 id="dashboard-custom-marker-title" className="text-base font-bold text-foreground">
                      {editingCustomMarker ? "Update Marker Kustom" : "Tambah Marker Kustom"}
                    </h3>
                    <p id="dashboard-custom-marker-description" className="text-xs text-muted-foreground">
                      Form ini tersambung langsung ke marker Dashboard.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeCustomMarkerForm}
                    aria-label="Tutup form marker kustom"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    Tutup
                  </button>
                </div>
                <div className="overflow-y-auto p-5">
                  <CustomMarkerForm
                    marker={editingCustomMarker || undefined}
                    markerTypes={customMarkerTypes}
                    onSubmit={handleSubmitCustomMarker}
                    onCancel={closeCustomMarkerForm}
                    initialCoords={reportCoords}
                    userId={session.user.id}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Integrated Map Controls - Desktop (Bottom Right) */}
          <div
            className={cn(
              "absolute bottom-6 right-4 z-[500] hidden md:block",
              showDetail && "right-[27rem]",
            )}
          >
            <MapControls
              onZoomIn={() => mapControls?.zoomIn()}
              onZoomOut={() => mapControls?.zoomOut()}
              onMyLocation={() => mapControls ? mapControls.goToMyLocation() : Promise.resolve(false)}
              onLayerChange={(layer) => {
                setCurrentMapLayer(layer)
                mapControls?.changeLayer(layer)
              }}
              currentLayer={currentMapLayer}
            />
          </div>

          {/* Integrated Map Controls - Mobile (Top Right, Horizontal) */}
          <div className="absolute top-4 right-4 z-[500] md:hidden">
            <MapControlsHorizontal
              onZoomIn={() => mapControls?.zoomIn()}
              onZoomOut={() => mapControls?.zoomOut()}
              onMyLocation={() => mapControls ? mapControls.goToMyLocation() : Promise.resolve(false)}
              onLayerChange={(layer) => {
                setCurrentMapLayer(layer)
                mapControls?.changeLayer(layer)
              }}
              currentLayer={currentMapLayer}
            />
          </div>

          {/* Mobile bottom report button */}
          {session?.user.role !== "viewer" && mobilePanelState !== "full" && (
            <div
              className={cn(
                "layer-map-panel absolute left-1/2 -translate-x-1/2 md:hidden",
                mobilePanelState === "peek" && "bottom-28",
                mobilePanelState === "half" && "bottom-[46%]",
              )}
            >
              <button
                type="button"
                onClick={handleOpenReport}
                className="focus-ring flex min-h-11 items-center gap-2 rounded-full bg-danger-strong px-5 text-sm font-semibold text-white shadow-overlay transition-colors duration-[var(--motion-fast)] hover:bg-danger-text active:scale-[0.98]"
                aria-label="Lapor kejadian"
              >
                <MapPin className="h-5 w-5" />
                Lapor Kejadian
              </button>
            </div>
          )}

          {/* Map coordinate indicator */}
          {reportCoords && !showReportForm && (
            <div
              className={cn(
                "layer-map-panel absolute left-1/2 bottom-20 -translate-x-1/2",
                mobilePanelState === "peek" && "bottom-44 md:bottom-20",
                mobilePanelState === "half" && "bottom-[calc(46%+4.5rem)] md:bottom-20",
                mobilePanelState === "full" && "hidden md:flex",
              )}
            >
              <div className="flex items-center gap-3 rounded-full bg-card px-4 py-2 shadow-lg">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="font-mono text-xs text-foreground">
                  {reportCoords.lat.toFixed(4)}, {reportCoords.lng.toFixed(4)}
                </span>
                {session?.user.role !== "viewer" && (
                  <button
                    onClick={handleOpenReport}
                    className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Lapor di sini
                  </button>
                )}
                {session?.user.role === "admin" && (
                  <button
                    onClick={handleCreateCustomMarker}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    Marker Kustom
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Other menu placeholders */}
      {activeMenu === "kejadian" && (
        <div className="flex flex-1 items-center justify-center bg-background">
          <div className="text-center">
            <p className="text-lg font-semibold text-foreground">Daftar Kejadian</p>
            <p className="text-sm text-muted-foreground">Gunakan peta untuk melihat daftar kejadian di sidebar.</p>
          </div>
        </div>
      )}

      {activeMenu === "tentang" && (
        <div className="flex flex-1 items-center justify-center bg-background">
          <div className="max-w-md text-center">
            <Image
              src="/RAPI KOTA DUMAI (4).png"
              alt="RAPI"
              width={970}
              height={250}
              className="mx-auto mb-4 h-16 w-auto"
            />
            <h2 className="text-lg font-bold text-foreground">RAPI Kota Dumai</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sistem Manajemen Bencana RAPI Kota Dumai adalah platform digital untuk pelaporan, koordinasi, dan pengelolaan kejadian bencana di wilayah Kota Dumai, Provinsi Riau.
            </p>
            <div className="mt-4 flex items-center justify-center gap-1.5">
              <span className="text-[10px] text-muted-foreground">Powered by</span>
              <Image src="/rapi.png" alt="RAPI" width={1600} height={1075} className="h-4 w-auto" />
            </div>
          </div>
        </div>
      )}

    </main>
  )
}
