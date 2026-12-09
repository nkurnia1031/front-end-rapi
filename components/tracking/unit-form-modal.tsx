"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Radio, X } from "lucide-react"
import type { TrackingUnit, TrackingUnitStatus, TrackingUnitType } from "@/types/entities"
import {
  TRACKING_UNIT_STATUSES,
  TRACKING_UNIT_STATUS_LABELS,
  TRACKING_UNIT_TYPES,
  TRACKING_UNIT_TYPE_LABELS,
} from "@/types/entities"

export interface UnitFormValues {
  code: string
  name: string
  type: TrackingUnitType
  status: TrackingUnitStatus
  description: string
}

interface UnitFormModalProps {
  open: boolean
  mode: "create" | "edit"
  initialUnit?: TrackingUnit | null
  busy?: boolean
  onClose: () => void
  onSubmit: (values: UnitFormValues) => Promise<void>
}

export function UnitFormModal({
  open,
  mode,
  initialUnit,
  busy = false,
  onClose,
  onSubmit,
}: UnitFormModalProps) {
  const [form, setForm] = useState<UnitFormValues>(() =>
    mode === "edit" && initialUnit
      ? {
          code: initialUnit.code,
          name: initialUnit.name,
          type: initialUnit.type,
          status: initialUnit.configuredStatus || initialUnit.status || "available",
          description: initialUnit.description || "",
        }
      : {
          code: "",
          name: "",
          type: "fire_truck",
          status: "available",
          description: "",
        }
  )

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [busy, onClose, open])

  if (!open) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await onSubmit({
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-unit-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Radio className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h3 id="tracking-unit-modal-title" className="text-base font-semibold text-foreground">
                {mode === "edit" ? "Edit Unit Lapangan" : "Tambah Unit Lapangan"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {mode === "edit"
                  ? "Perbarui kode, nama, tipe, status operasional, atau spesifikasi unit."
                  : "Daftarkan armada atau regu baru agar dapat dipantau di peta live dan ditugaskan."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-md p-1 text-muted-foreground hover:bg-surface-subtle hover:text-foreground disabled:opacity-50"
            aria-label="Tutup modal unit"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="unit-form-code" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Kode Unit *
              </label>
              <input
                id="unit-form-code"
                required
                maxLength={80}
                value={form.code}
                onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))}
                placeholder="PMK-01 / SAR-02"
                className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="unit-form-type" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Tipe Unit *
              </label>
              <select
                id="unit-form-type"
                value={form.type}
                onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as TrackingUnitType }))}
                className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              >
                {TRACKING_UNIT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TRACKING_UNIT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="unit-form-name" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Nama Unit *
            </label>
            <input
              id="unit-form-name"
              required
              maxLength={191}
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Mobil Pemadam 01 / Regu Evakuasi Barat"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="unit-form-status" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Status Operasional
            </label>
            <select
              id="unit-form-status"
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as TrackingUnitStatus }))}
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
            >
              {TRACKING_UNIT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {TRACKING_UNIT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="unit-form-description" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Deskripsi / Spesifikasi Unit
            </label>
            <textarea
              id="unit-form-description"
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="Contoh: Tangki 4000L, Plat AB 1234 XY, Frekuensi VHF 142.500 MHz, perlengkapan pompa apung."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-3.5 text-sm font-medium text-foreground hover:bg-surface-subtle disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-hover disabled:opacity-50"
            >
              {busy ? "Menyimpan..." : mode === "edit" ? "Simpan Perubahan" : "Simpan Unit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
