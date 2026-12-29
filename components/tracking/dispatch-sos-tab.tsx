"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  Check,
  Compass,
  Crosshair,
  Navigation,
  ShieldAlert,
  Siren,
} from "lucide-react"
import { getNearestTrackingUnits } from "@/api/TrackingApi"
import type {
  Incident,
  TrackingDispatch,
  TrackingNearestUnit,
  TrackingSosAlert,
  TrackingUnit,
} from "@/types/entities"
import {
  TRACKING_DISPATCH_STATUS_LABELS,
  TRACKING_SOS_STATUS_LABELS,
  TRACKING_UNIT_STATUS_LABELS,
  TRACKING_UNIT_TYPE_LABELS,
} from "@/types/entities"
import { cn } from "@/lib/utils"
import { formatDistance, formatEta, formatTime, statusTone } from "./tracking-format"

interface DispatchSosTabProps {
  isAdmin: boolean
  activeUnits: TrackingUnit[]
  incidents: Incident[]
  dispatches: TrackingDispatch[]
  sosAlerts: TrackingSosAlert[]
  busy: boolean
  onCreateDispatch: (input: { incidentId: string; unitId: string; notes: string }) => Promise<boolean>
  onUpdateDispatchStatus: (id: string, status: TrackingDispatch["status"]) => Promise<boolean>
  onUpdateSosStatus: (id: string, action: "acknowledge" | "resolve") => Promise<boolean>
}

export function DispatchSosTab({
  isAdmin,
  activeUnits,
  incidents,
  dispatches,
  sosAlerts,
  busy,
  onCreateDispatch,
  onUpdateDispatchStatus,
  onUpdateSosStatus,
}: DispatchSosTabProps) {
  const [incidentId, setIncidentId] = useState("")
  const [unitId, setUnitId] = useState("")
  const [notes, setNotes] = useState("")
  const [nearestUnits, setNearestUnits] = useState<TrackingNearestUnit[]>([])
  const [nearestLoading, setNearestLoading] = useState(false)
  const [nearestError, setNearestError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAdmin || !incidentId) {
      return
    }
    let cancelled = false
    const timer = window.setTimeout(() => {
      setNearestLoading(true)
      setNearestError(null)
      void getNearestTrackingUnits({ incidentId })
        .then((results) => {
          if (!cancelled) setNearestUnits(results)
        })
        .catch((error) => {
          if (!cancelled) {
            setNearestUnits([])
            setNearestError(error instanceof Error ? error.message : "Gagal memuat rekomendasi unit terdekat.")
          }
        })
        .finally(() => {
          if (!cancelled) setNearestLoading(false)
        })
    }, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [incidentId, isAdmin])

  const handleIncidentChange = (nextIncidentId: string) => {
    setIncidentId(nextIncidentId)
    if (!nextIncidentId) {
      setNearestUnits([])
      setNearestError(null)
      setNearestLoading(false)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!incidentId || !unitId) return
    const ok = await onCreateDispatch({ incidentId, unitId, notes: notes.trim() })
    if (!ok) return
    setIncidentId("")
    setUnitId("")
    setNotes("")
    setNearestUnits([])
  }

  return (
    <section aria-labelledby="tracking-dispatch-sos-heading" className="mx-auto w-full max-w-[1500px] space-y-4">
      <div className="rounded-xl border border-border bg-card p-4 shadow-operational">
        <h2 id="tracking-dispatch-sos-heading" className="text-lg font-semibold text-foreground">
          Dispatch & Penanganan Alert SOS
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Kirim unit terdekat ke lokasi kejadian, pantau progres dispatch real-time, dan tindaklanjuti sinyal darurat SOS dari lapangan.
        </p>
      </div>

      {/* SOS Alerts Section */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-operational">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className={cn("size-4", sosAlerts.length > 0 ? "text-red-600" : "text-muted-foreground")} aria-hidden="true" />
            <h3 className="font-semibold text-foreground">Alert SOS Aktif ({sosAlerts.length})</h3>
          </div>
          {sosAlerts.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              <Siren className="size-3.5" aria-hidden="true" />
              Butuh Tindak Lanjut
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2">
          {sosAlerts.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              Tidak ada alert SOS aktif saat ini.
            </p>
          ) : (
            sosAlerts.map((alert) => (
              <div key={alert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/70 p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-red-800">{alert.unitCode || alert.unitId}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-red-700">
                      {TRACKING_SOS_STATUS_LABELS[alert.status]}
                    </span>
                    <span className="text-xs text-red-700/80">{formatTime(alert.triggeredAt)}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-red-950">{alert.note || "Sinyal SOS dari unit lapangan"}</p>
                  <p className="mt-0.5 text-xs text-red-800/80">
                    Koordinat: {alert.latitude.toFixed(5)}, {alert.longitude.toFixed(5)}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-2">
                    {alert.status === "active" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void onUpdateSosStatus(alert.id, "acknowledge")}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-red-300 bg-white px-3 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
                      >
                        Akui SOS
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onUpdateSosStatus(alert.id, "resolve")}
                      className="inline-flex h-8 items-center gap-1 rounded-md bg-red-700 px-3 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      Selesaikan
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className={cn("grid gap-4", isAdmin ? "lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)]" : "grid-cols-1")}>
        {/* Create Dispatch + Nearest Unit Recommendation (Admin only) */}
        {isAdmin && (
          <form onSubmit={(event) => void handleSubmit(event)} className="rounded-xl border border-border bg-card p-4 shadow-operational space-y-3.5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Crosshair className="size-4 text-amber-600" aria-hidden="true" />
              <h3 className="font-semibold text-foreground">Buat Dispatch Baru</h3>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dispatch-incident" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Kejadian *
              </label>
              <select
                id="dispatch-incident"
                required
                value={incidentId}
                onChange={(event) => handleIncidentChange(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
              >
                <option value="">Pilih kejadian aktif...</option>
                {incidents.map((incident) => (
                  <option key={incident.id} value={incident.id}>
                    {incident.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Nearest Unit Recommendations */}
            {incidentId && (
              <div className="rounded-lg border border-border bg-surface-subtle p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Compass className="size-3.5 text-primary" aria-hidden="true" />
                    Rekomendasi Unit Terdekat
                  </span>
                  {nearestLoading && <span className="text-[11px] text-muted-foreground">Menghitung jarak...</span>}
                </div>
                {nearestError ? (
                  <p className="mt-2 text-xs text-amber-800">{nearestError}</p>
                ) : !nearestLoading && nearestUnits.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Belum ada unit aktif yang memiliki koordinat GPS terakhir. Anda tetap dapat memilih unit manual di bawah.
                  </p>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {nearestUnits.slice(0, 5).map((item) => {
                      const selected = unitId === item.unitId
                      return (
                        <div
                          key={item.unitId}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-xs",
                            selected ? "border-primary bg-surface-selected" : "border-border bg-card"
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-semibold text-primary">{item.code}</span>
                              <span className="truncate font-medium text-foreground">{item.name}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              {formatDistance(item.distanceM)} · {TRACKING_UNIT_TYPE_LABELS[item.type]} ·{" "}
                              <span className={cn("rounded px-1 py-0.5 text-[10px] font-semibold", statusTone(item.status))}>
                                {TRACKING_UNIT_STATUS_LABELS[item.status]}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUnitId(item.unitId)}
                            className={cn(
                              "shrink-0 rounded px-2.5 py-1 text-[11px] font-semibold",
                              selected
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-background text-foreground hover:bg-surface-subtle"
                            )}
                          >
                            {selected ? "Terpilih" : "Pilih"}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="dispatch-unit" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Unit Tujuan *
              </label>
              <select
                id="dispatch-unit"
                required
                value={unitId}
                onChange={(event) => setUnitId(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
              >
                <option value="">Pilih unit aktif...</option>
                {activeUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.code} · {unit.name} ({unit.isOnline ? TRACKING_UNIT_STATUS_LABELS[unit.status] : "Offline"})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dispatch-notes" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Catatan / Instruksi Lapangan
              </label>
              <textarea
                id="dispatch-notes"
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Opsional: akses jalan terbaik, kontak pelapor, kebutuhan peralatan..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>

            <button
              type="submit"
              disabled={busy || !incidentId || !unitId}
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-amber-600 px-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              <Navigation className="size-4" aria-hidden="true" />
              Kirim Dispatch
            </button>
          </form>
        )}

        {/* Active Dispatches List */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-operational">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h3 className="font-semibold text-foreground">Penugasan Dispatch Aktif ({dispatches.length})</h3>
              <p className="text-xs text-muted-foreground">Pantau dan perbarui tahapan respons unit yang sedang bertugas.</p>
            </div>
            <Crosshair className="size-4 text-amber-600" aria-hidden="true" />
          </div>

          <div className="mt-3 space-y-2.5">
            {dispatches.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Belum ada dispatch aktif saat ini.
              </p>
            ) : (
              dispatches.map((dispatch) => (
                <div key={dispatch.id} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {dispatch.unitCode || dispatch.unitId}
                      </span>
                      {dispatch.unitName && <span className="text-xs text-muted-foreground">{dispatch.unitName}</span>}
                    </div>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      {TRACKING_DISPATCH_STATUS_LABELS[dispatch.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">{dispatch.incidentTitle || dispatch.incidentId}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDistance(dispatch.distanceM)} · {formatEta(dispatch.etaSeconds)}
                    {dispatch.routeProvider ? ` · ${dispatch.routeProvider}` : ""}
                  </p>
                  {dispatch.notes && <p className="mt-1 text-xs italic text-muted-foreground">&ldquo;{dispatch.notes}&rdquo;</p>}
                  {isAdmin && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {(["acknowledged", "responding", "on_scene", "completed", "cancelled"] as TrackingDispatch["status"][]).map((status) => (
                        <button
                          type="button"
                          key={status}
                          disabled={busy || dispatch.status === status}
                          onClick={() => void onUpdateDispatchStatus(dispatch.id, status)}
                          className={cn(
                            "rounded border px-2 py-1 text-[11px] font-medium transition-colors disabled:opacity-45",
                            dispatch.status === status
                              ? "border-primary bg-surface-selected text-primary"
                              : "border-border bg-card text-foreground hover:bg-surface-subtle"
                          )}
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
        </div>
      </div>
    </section>
  )
}
