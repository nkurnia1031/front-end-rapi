"use client"

import { useMemo, useState } from "react"
import {
  Archive,
  ArchiveRestore,
  Pencil,
  Plus,
  Radio,
  Search,
  Trash2,
  Users,
} from "lucide-react"
import type { TrackingUnit, TrackingUnitType } from "@/types/entities"
import {
  TRACKING_UNIT_STATUS_LABELS,
  TRACKING_UNIT_TYPES,
  TRACKING_UNIT_TYPE_LABELS,
} from "@/types/entities"
import { cn } from "@/lib/utils"
import { formatTime, statusTone } from "./tracking-format"
import { UnitFormModal, type UnitFormValues } from "./unit-form-modal"

interface UnitManagementTabProps {
  units: TrackingUnit[]
  busy: boolean
  onCreateUnit: (values: UnitFormValues) => Promise<boolean>
  onUpdateUnit: (unitId: string, values: UnitFormValues) => Promise<boolean>
  onRequestArchive: (unit: TrackingUnit) => void
  onReactivateUnit: (unit: TrackingUnit) => Promise<boolean>
  onRequestPermanentDelete: (unit: TrackingUnit) => void
  onManageRoster: (unitId: string) => void
}

export function UnitManagementTab({
  units,
  busy,
  onCreateUnit,
  onUpdateUnit,
  onRequestArchive,
  onReactivateUnit,
  onRequestPermanentDelete,
  onManageRoster,
}: UnitManagementTabProps) {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<TrackingUnitType | "all">("all")
  const [activeFilter, setActiveFilter] = useState<"active" | "archived" | "all">("active")
  const [modalState, setModalState] = useState<{ open: boolean; mode: "create" | "edit"; unit: TrackingUnit | null }>({
    open: false,
    mode: "create",
    unit: null,
  })

  const stats = useMemo(() => {
    const active = units.filter((unit) => unit.isActive)
    const archived = units.filter((unit) => !unit.isActive)
    const understaffed = active.filter((unit) => (unit.rosterCount ?? 0) === 0)
    return {
      total: units.length,
      active: active.length,
      archived: archived.length,
      understaffed: understaffed.length,
    }
  }, [units])

  const filteredUnits = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return units.filter((unit) => {
      if (activeFilter === "active" && !unit.isActive) return false
      if (activeFilter === "archived" && unit.isActive) return false
      if (typeFilter !== "all" && unit.type !== typeFilter) return false
      if (!needle) return true
      const haystack = `${unit.code} ${unit.name} ${unit.description || ""} ${TRACKING_UNIT_TYPE_LABELS[unit.type]}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [activeFilter, search, typeFilter, units])

  const handleFormSubmit = async (values: UnitFormValues) => {
    const ok = modalState.mode === "edit" && modalState.unit
      ? await onUpdateUnit(modalState.unit.id, values)
      : await onCreateUnit(values)
    if (ok) {
      setModalState({ open: false, mode: "create", unit: null })
    }
  }

  return (
    <section aria-labelledby="tracking-unit-management-heading" className="mx-auto w-full max-w-[1500px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-operational">
        <div>
          <h2 id="tracking-unit-management-heading" tabIndex={-1} className="text-lg font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Manajemen Unit Lapangan
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Kelola armada & regu lapangan: tambah, edit spesifikasi, arsipkan tanpa menghilangkan histori GPS, aktifkan kembali, atau hapus permanen unit nonaktif.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalState({ open: true, mode: "create", unit: null })}
          disabled={busy}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:bg-brand-hover disabled:opacity-50"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Unit
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Total Unit Terdaftar</p>
          <p className="mt-1 text-xl font-bold text-foreground">{stats.total}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Unit Aktif</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{stats.active}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Diarsipkan / Nonaktif</p>
          <p className="mt-1 text-xl font-bold text-slate-600">{stats.archived}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Aktif Tanpa Personel</p>
          <p className={cn("mt-1 text-xl font-bold", stats.understaffed > 0 ? "text-amber-700" : "text-foreground")}>{stats.understaffed}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-operational">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode, nama, atau spesifikasi unit..."
              aria-label="Cari daftar manajemen unit"
              className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as TrackingUnitType | "all")}
            aria-label="Filter tipe unit manajemen"
            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
          >
            <option value="all">Semua Tipe</option>
            {TRACKING_UNIT_TYPES.map((type) => (
              <option key={type} value={type}>
                {TRACKING_UNIT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-md border border-border bg-surface-subtle p-0.5 text-xs font-medium" role="group" aria-label="Filter status aktif unit">
            {(
              [
                { id: "active", label: `Aktif (${stats.active})` },
                { id: "archived", label: `Arsip (${stats.archived})` },
                { id: "all", label: `Semua (${stats.total})` },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setActiveFilter(option.id)}
                className={cn(
                  "rounded px-2.5 py-1 transition-colors",
                  activeFilter === option.id ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {filteredUnits.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <Radio className="mx-auto size-7 text-muted-foreground/60" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-foreground">Belum ada unit pada filter ini</p>
              <p className="mt-1 text-xs text-muted-foreground">Ubah filter pencarian atau tambahkan unit lapangan baru.</p>
            </div>
          ) : (
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="px-3 py-2.5">Unit</th>
                  <th className="px-3 py-2.5">Tipe</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Personel</th>
                  <th className="px-3 py-2.5">Terakhir Aktif</th>
                  <th className="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUnits.map((unit) => (
                  <tr key={unit.id} className={cn("transition-colors hover:bg-surface-subtle/60", !unit.isActive && "bg-slate-50/70 opacity-85")}>
                    <td className="px-3 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <span className={cn("size-2 rounded-full", unit.isActive ? (unit.isOnline ? "bg-emerald-500" : "bg-slate-400") : "bg-slate-300")} />
                        <span className="font-mono text-xs font-semibold text-primary">{unit.code}</span>
                        {!unit.isActive && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                            Diarsipkan
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-medium text-foreground">{unit.name}</p>
                      {unit.description ? (
                        <p className="mt-0.5 max-w-md text-xs text-muted-foreground">{unit.description}</p>
                      ) : (
                        <p className="mt-0.5 text-[11px] italic text-muted-foreground/70">Belum ada spesifikasi unit</p>
                      )}
                    </td>
                    <td className="px-3 py-3 align-top text-xs text-muted-foreground">
                      {TRACKING_UNIT_TYPE_LABELS[unit.type]}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold", statusTone(unit.status, unit.isOnline && unit.isActive))}>
                        {unit.isActive ? (unit.isOnline ? TRACKING_UNIT_STATUS_LABELS[unit.status] : "Offline") : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <button
                        type="button"
                        onClick={() => onManageRoster(unit.id)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors hover:border-primary/40 hover:bg-surface-selected",
                          (unit.rosterCount ?? 0) === 0 && unit.isActive
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-border bg-background text-foreground"
                        )}
                      >
                        <Users className="size-3.5" aria-hidden="true" />
                        {unit.rosterCount ?? 0} personel
                      </button>
                    </td>
                    <td className="px-3 py-3 align-top text-xs text-muted-foreground">
                      {formatTime(unit.lastSeenAt)}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setModalState({ open: true, mode: "edit", unit })}
                          disabled={busy}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-surface-subtle disabled:opacity-50"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        {unit.isActive ? (
                          <button
                            type="button"
                            onClick={() => onRequestArchive(unit)}
                            disabled={busy}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                          >
                            <Archive className="size-3.5" aria-hidden="true" />
                            Arsipkan
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => void onReactivateUnit(unit)}
                              disabled={busy}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <ArchiveRestore className="size-3.5" aria-hidden="true" />
                              Aktifkan
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestPermanentDelete(unit)}
                              disabled={busy}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              Hapus Permanen
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalState.open && (
        <UnitFormModal
          key={`${modalState.mode}-${modalState.unit?.id || "new"}`}
          open={modalState.open}
          mode={modalState.mode}
          initialUnit={modalState.unit}
          busy={busy}
          onClose={() => setModalState({ open: false, mode: "create", unit: null })}
          onSubmit={handleFormSubmit}
        />
      )}
    </section>
  )
}
