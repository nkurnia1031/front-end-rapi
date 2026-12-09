"use client"

import { useEffect, useState, type FormEvent } from "react"
import { UserPlus, X } from "lucide-react"
import type { TrackingUnit } from "@/types/entities"
import { TRACKING_ASSIGNMENT_ROLE_PRESETS } from "@/types/entities"

export interface CreatePersonnelValues {
  name: string
  displayLabel: string
  email: string
  password: string
  role: "member" | "admin"
  assignUnitId: string
  assignmentRole: string
}

interface PersonnelCreateModalProps {
  open: boolean
  activeUnits: TrackingUnit[]
  defaultUnitId?: string
  busy?: boolean
  onClose: () => void
  onSubmit: (values: CreatePersonnelValues) => Promise<void>
}

export function PersonnelCreateModal({
  open,
  activeUnits,
  defaultUnitId = "",
  busy = false,
  onClose,
  onSubmit,
}: PersonnelCreateModalProps) {
  const [name, setName] = useState("")
  const [displayLabel, setDisplayLabel] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"member" | "admin">("member")
  const [assignUnitId, setAssignUnitId] = useState(defaultUnitId)
  const [rolePreset, setRolePreset] = useState<string>("Personel")
  const [customRole, setCustomRole] = useState("")

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [busy, onClose, open])

  if (!open) return null

  const resolvedAssignmentRole = rolePreset === "__custom__" ? customRole.trim() || "Personel" : rolePreset

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await onSubmit({
      name: name.trim(),
      displayLabel: displayLabel.trim() || name.trim(),
      email: email.trim(),
      password,
      role,
      assignUnitId,
      assignmentRole: resolvedAssignmentRole,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-personnel-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UserPlus className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h3 id="tracking-personnel-modal-title" className="text-base font-semibold text-foreground">
                Tambah Personel Baru
              </h3>
              <p className="text-xs text-muted-foreground">
                Buat akun personel lapangan baru dan opsional langsung plot ke unit aktif.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-md p-1 text-muted-foreground hover:bg-surface-subtle hover:text-foreground disabled:opacity-50"
            aria-label="Tutup modal personel"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="personnel-name" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Nama Lengkap *
              </label>
              <input
                id="personnel-name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Budi Santoso"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="personnel-callsign" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Label / Callsign RAPI
              </label>
              <input
                id="personnel-callsign"
                value={displayLabel}
                onChange={(event) => setDisplayLabel(event.target.value)}
                placeholder="JZ11ABC · Budi"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="personnel-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Email Login *
              </label>
              <input
                id="personnel-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="budi@rapi.or.id"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="personnel-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Password Awal *
              </label>
              <input
                id="personnel-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 6 karakter"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="personnel-role" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Hak Akses Sistem
            </label>
            <select
              id="personnel-role"
              value={role}
              onChange={(event) => setRole(event.target.value as "member" | "admin")}
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
            >
              <option value="member">Member (Personel Lapangan)</option>
              <option value="admin">Admin (Komandan / Operator Posko)</option>
            </select>
          </div>

          <div className="rounded-lg border border-border bg-surface-subtle p-3 space-y-3">
            <p className="text-xs font-semibold text-foreground">Penugasan Langsung ke Unit (Opsional)</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="personnel-unit" className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  Unit Tujuan
                </label>
                <select
                  id="personnel-unit"
                  value={assignUnitId}
                  onChange={(event) => setAssignUnitId(event.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                >
                  <option value="">Biarkan Standby (belum diplot)</option>
                  {activeUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.code} · {unit.name}
                    </option>
                  ))}
                </select>
              </div>

              {assignUnitId && (
                <div className="space-y-1">
                  <label htmlFor="personnel-assignment-role" className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    Peran di Unit
                  </label>
                  <select
                    id="personnel-assignment-role"
                    value={rolePreset}
                    onChange={(event) => setRolePreset(event.target.value)}
                    className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                  >
                    {TRACKING_ASSIGNMENT_ROLE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                    <option value="__custom__">Peran lain (isi manual)...</option>
                  </select>
                </div>
              )}
            </div>

            {assignUnitId && rolePreset === "__custom__" && (
              <input
                required
                maxLength={64}
                value={customRole}
                onChange={(event) => setCustomRole(event.target.value)}
                placeholder="Tulis peran lapangan khusus..."
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            )}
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
              {busy ? "Menyimpan..." : assignUnitId ? "Buat & Plot ke Unit" : "Simpan Personel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
