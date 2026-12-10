"use client"

import { useMemo, useState, type FormEvent } from "react"
import Link from "next/link"
import {
  ArrowRightLeft,
  Check,
  ExternalLink,
  Pencil,
  Search,
  UserMinus,
  UserPlus,
  UserRoundCheck,
  Users,
  X,
} from "lucide-react"
import type { TrackingUnit, TrackingUnitAssignment, User } from "@/types/entities"
import { TRACKING_ASSIGNMENT_ROLE_PRESETS } from "@/types/entities"
import { formatDateTime } from "./tracking-format"
import { PersonnelCreateModal, type CreatePersonnelValues } from "./personnel-create-modal"

interface RosterManagementTabProps {
  activeUnits: TrackingUnit[]
  assignments: TrackingUnitAssignment[]
  users: User[]
  unitFilter: string
  onUnitFilterChange: (unitId: string) => void
  busy: boolean
  onCreateAssignment: (input: { unitId: string; userId: string; assignmentRole: string }) => Promise<boolean>
  onUpdateAssignment: (id: string, input: { unitId?: string; assignmentRole?: string }) => Promise<boolean>
  onRequestRemoveAssignment: (assignment: TrackingUnitAssignment) => void
  onCreatePersonnel: (values: CreatePersonnelValues) => Promise<boolean>
}

const PRESET_VALUES = new Set<string>(TRACKING_ASSIGNMENT_ROLE_PRESETS.map((item) => item.value))

export function RosterManagementTab({
  activeUnits,
  assignments,
  users,
  unitFilter,
  onUnitFilterChange,
  busy,
  onCreateAssignment,
  onUpdateAssignment,
  onRequestRemoveAssignment,
  onCreatePersonnel,
}: RosterManagementTabProps) {
  const [rosterSearch, setRosterSearch] = useState("")
  const [standbySearch, setStandbySearch] = useState("")
  const [createPersonnelOpen, setCreatePersonnelOpen] = useState(false)

  // Quick-assign state for a standby user
  const [assigningUserId, setAssigningUserId] = useState<string | null>(null)
  const [assignUnitId, setAssignUnitId] = useState("")
  const [assignRolePreset, setAssignRolePreset] = useState<string>("Personel")
  const [assignCustomRole, setAssignCustomRole] = useState("")

  // Inline edit state for an active assignment (role + move unit)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editUnitId, setEditUnitId] = useState("")
  const [editRolePreset, setEditRolePreset] = useState<string>("Personel")
  const [editCustomRole, setEditCustomRole] = useState("")

  const unitById = useMemo(() => new Map(activeUnits.map((unit) => [unit.id, unit])), [activeUnits])
  const activeAssignments = useMemo(() => assignments.filter((item) => item.isActive), [assignments])
  const assignedUserIds = useMemo(() => new Set(activeAssignments.map((item) => item.userId)), [activeAssignments])

  const filteredRoster = useMemo(() => {
    const needle = rosterSearch.trim().toLowerCase()
    return activeAssignments.filter((item) => {
      if (unitFilter && unitFilter !== "all" && item.unitId !== unitFilter) return false
      if (!needle) return true
      const unit = unitById.get(item.unitId)
      const haystack = `${item.userLabel || ""} ${item.userEmail || ""} ${item.assignmentRole} ${item.unitCode || unit?.code || ""} ${item.unitName || unit?.name || ""}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [activeAssignments, rosterSearch, unitById, unitFilter])

  const standbyUsers = useMemo(() => {
    const needle = standbySearch.trim().toLowerCase()
    return users.filter((user) => {
      if (assignedUserIds.has(user.id)) return false
      if (!needle) return true
      const haystack = `${user.displayLabel || ""} ${user.name || ""} ${user.email || ""}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [assignedUserIds, standbySearch, users])

  const startEdit = (assignment: TrackingUnitAssignment) => {
    setEditingId(assignment.id)
    setEditUnitId(assignment.unitId)
    if (PRESET_VALUES.has(assignment.assignmentRole)) {
      setEditRolePreset(assignment.assignmentRole)
      setEditCustomRole("")
    } else {
      setEditRolePreset("__custom__")
      setEditCustomRole(assignment.assignmentRole)
    }
  }

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>, assignment: TrackingUnitAssignment) => {
    event.preventDefault()
    const nextRole = editRolePreset === "__custom__" ? editCustomRole.trim() || "Personel" : editRolePreset
    const payload: { unitId?: string; assignmentRole?: string } = {}
    if (nextRole !== assignment.assignmentRole) payload.assignmentRole = nextRole
    if (editUnitId && editUnitId !== assignment.unitId) payload.unitId = editUnitId
    if (Object.keys(payload).length > 0) {
      const ok = await onUpdateAssignment(assignment.id, payload)
      if (!ok) return
    }
    setEditingId(null)
  }

  const startQuickAssign = (userId: string) => {
    setAssigningUserId(userId)
    setAssignUnitId(unitFilter && unitFilter !== "all" ? unitFilter : activeUnits[0]?.id || "")
    setAssignRolePreset("Personel")
    setAssignCustomRole("")
  }

  const handleQuickAssign = async (event: FormEvent<HTMLFormElement>, userId: string) => {
    event.preventDefault()
    if (!assignUnitId) return
    const nextRole = assignRolePreset === "__custom__" ? assignCustomRole.trim() || "Personel" : assignRolePreset
    const ok = await onCreateAssignment({ unitId: assignUnitId, userId, assignmentRole: nextRole })
    if (ok) setAssigningUserId(null)
  }

  const handleCreatePersonnelSubmit = async (values: CreatePersonnelValues) => {
    const ok = await onCreatePersonnel(values)
    if (ok) setCreatePersonnelOpen(false)
  }

  return (
    <section aria-labelledby="tracking-roster-management-heading" className="mx-auto w-full max-w-[1500px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-operational">
        <div>
          <h2 id="tracking-roster-management-heading" className="text-lg font-semibold text-foreground">
            Roster & Manajemen Personel
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Atur penugasan personel ke unit lapangan, ubah peran, pindahkan regu, lepas tugas, atau tambah akun personel baru.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/anggota"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-surface-subtle"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Data Anggota Lengkap
          </Link>
          <button
            type="button"
            onClick={() => setCreatePersonnelOpen(true)}
            disabled={busy}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:bg-brand-hover disabled:opacity-50"
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Tambah Personel Baru
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Personel Terplot di Unit</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{activeAssignments.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Personel Standby (Belum Terplot)</p>
          <p className="mt-1 text-xl font-bold text-primary">{standbyUsers.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Total Akun Personel Aktif</p>
          <p className="mt-1 text-xl font-bold text-foreground">{users.length}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)]">
        {/* Left: Active Roster Assignments */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-operational">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-primary" aria-hidden="true" />
              <h3 className="font-semibold text-foreground">Penugasan Aktif ({filteredRoster.length})</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  value={rosterSearch}
                  onChange={(event) => setRosterSearch(event.target.value)}
                  placeholder="Cari nama / peran..."
                  aria-label="Cari roster aktif"
                  className="h-8 w-44 rounded-md border border-input bg-background pl-8 pr-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
                />
              </div>
              <select
                value={unitFilter}
                onChange={(event) => onUnitFilterChange(event.target.value)}
                aria-label="Filter roster berdasarkan unit"
                className="h-8 rounded-md border border-input bg-background px-2 text-xs font-medium"
              >
                <option value="all">Semua Unit Aktif</option>
                {activeUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.code} · {unit.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 space-y-2.5">
            {filteredRoster.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Belum ada personel terplot pada filter ini. Pilih personel dari daftar Standby di samping untuk menugaskan.
              </div>
            ) : (
              filteredRoster.map((assignment) => {
                const unit = unitById.get(assignment.unitId)
                const unitCode = assignment.unitCode || unit?.code || assignment.unitId
                const unitName = assignment.unitName || unit?.name || ""
                const isEditing = editingId === assignment.id

                return (
                  <div key={assignment.id} className="rounded-lg border border-border bg-background p-3">
                    {isEditing ? (
                      <form onSubmit={(event) => void handleSaveEdit(event, assignment)} className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-foreground">{assignment.userLabel || assignment.userId}</p>
                          <span className="text-[11px] text-muted-foreground">Ubah Peran / Pindah Unit</span>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <select
                            value={editUnitId}
                            onChange={(event) => setEditUnitId(event.target.value)}
                            aria-label="Unit tujuan pindah"
                            className="h-8 rounded-md border border-input bg-card px-2 text-xs"
                          >
                            {activeUnits.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.code} · {u.name}
                              </option>
                            ))}
                          </select>
                          <select
                            value={editRolePreset}
                            onChange={(event) => setEditRolePreset(event.target.value)}
                            aria-label="Peran lapangan baru"
                            className="h-8 rounded-md border border-input bg-card px-2 text-xs"
                          >
                            {TRACKING_ASSIGNMENT_ROLE_PRESETS.map((preset) => (
                              <option key={preset.value} value={preset.value}>
                                {preset.label}
                              </option>
                            ))}
                            <option value="__custom__">Peran lain (isi manual)...</option>
                          </select>
                        </div>
                        {editRolePreset === "__custom__" && (
                          <input
                            required
                            maxLength={64}
                            value={editCustomRole}
                            onChange={(event) => setEditCustomRole(event.target.value)}
                            placeholder="Tulis peran lapangan khusus..."
                            className="h-8 w-full rounded-md border border-input bg-card px-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
                          />
                        )}
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            disabled={busy}
                            className="inline-flex h-7 items-center gap-1 rounded border border-border px-2.5 text-xs hover:bg-surface-subtle"
                          >
                            <X className="size-3" />
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={busy}
                            className="inline-flex h-7 items-center gap-1 rounded bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-brand-hover disabled:opacity-50"
                          >
                            <Check className="size-3" />
                            Simpan
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-foreground">{assignment.userLabel || assignment.userId}</span>
                            <span className="rounded-full border border-primary/25 bg-surface-selected px-2 py-0.5 text-[11px] font-semibold text-primary">
                              {assignment.assignmentRole}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            <span className="font-mono font-semibold text-foreground">{unitCode}</span>
                            {unitName ? ` · ${unitName}` : ""} · Mulai {formatDateTime(assignment.startsAt)}
                          </p>
                          {assignment.userEmail && (
                            <p className="mt-0.5 text-[11px] text-muted-foreground/80">{assignment.userEmail}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(assignment)}
                            disabled={busy}
                            title="Ubah peran atau pindahkan unit"
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-surface-subtle disabled:opacity-50"
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            <ArrowRightLeft className="size-3 text-muted-foreground" aria-hidden="true" />
                            Ubah / Pindah
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestRemoveAssignment(assignment)}
                            disabled={busy}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <UserMinus className="size-3.5" aria-hidden="true" />
                            Lepas
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right: Standby / Unassigned Personnel */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-operational">
          <div className="border-b border-border pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserRoundCheck className="size-4 text-emerald-700" aria-hidden="true" />
                <h3 className="font-semibold text-foreground">Personel Standby ({standbyUsers.length})</h3>
              </div>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Personel aktif yang belum ditugaskan ke unit mana pun. Klik <strong>Plot ke Unit</strong> untuk menugaskan.
            </p>
            <div className="relative mt-2.5">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                value={standbySearch}
                onChange={(event) => setStandbySearch(event.target.value)}
                placeholder="Cari personel standby..."
                aria-label="Cari personel standby"
                className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>
          </div>

          <div className="mt-3 max-h-[520px] space-y-2 overflow-y-auto pr-0.5">
            {standbyUsers.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                Semua personel aktif sudah terplot ke unit, atau tidak ada hasil yang cocok.
              </div>
            ) : (
              standbyUsers.map((user) => {
                const isAssigning = assigningUserId === user.id
                return (
                  <div key={user.id} className="rounded-lg border border-border bg-background p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {user.displayLabel || user.name || user.email}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {user.email} · {user.role === "admin" ? "Admin" : "Member"}
                        </p>
                      </div>
                      {!isAssigning && (
                        <button
                          type="button"
                          onClick={() => startQuickAssign(user.id)}
                          disabled={busy || activeUnits.length === 0}
                          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-brand-hover disabled:opacity-50"
                        >
                          <UserPlus className="size-3.5" aria-hidden="true" />
                          Plot ke Unit
                        </button>
                      )}
                    </div>

                    {isAssigning && (
                      <form onSubmit={(event) => void handleQuickAssign(event, user.id)} className="mt-2.5 space-y-2 border-t border-border pt-2.5">
                        <select
                          required
                          value={assignUnitId}
                          onChange={(event) => setAssignUnitId(event.target.value)}
                          aria-label="Pilih unit untuk plot personel"
                          className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs"
                        >
                          <option value="">Pilih unit aktif...</option>
                          {activeUnits.map((unit) => (
                            <option key={unit.id} value={unit.id}>
                              {unit.code} · {unit.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={assignRolePreset}
                          onChange={(event) => setAssignRolePreset(event.target.value)}
                          aria-label="Pilih peran lapangan"
                          className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs"
                        >
                          {TRACKING_ASSIGNMENT_ROLE_PRESETS.map((preset) => (
                            <option key={preset.value} value={preset.value}>
                              {preset.label}
                            </option>
                          ))}
                          <option value="__custom__">Peran lain (isi manual)...</option>
                        </select>
                        {assignRolePreset === "__custom__" && (
                          <input
                            required
                            maxLength={64}
                            value={assignCustomRole}
                            onChange={(event) => setAssignCustomRole(event.target.value)}
                            placeholder="Tulis peran lapangan khusus..."
                            className="h-8 w-full rounded-md border border-input bg-card px-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
                          />
                        )}
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAssigningUserId(null)}
                            disabled={busy}
                            className="inline-flex h-7 items-center rounded border border-border px-2.5 text-xs hover:bg-surface-subtle"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={busy || !assignUnitId}
                            className="inline-flex h-7 items-center gap-1 rounded bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-brand-hover disabled:opacity-50"
                          >
                            <Check className="size-3" />
                            Tugaskan
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {createPersonnelOpen && (
        <PersonnelCreateModal
          open={createPersonnelOpen}
          activeUnits={activeUnits}
          defaultUnitId={unitFilter && unitFilter !== "all" ? unitFilter : ""}
          busy={busy}
          onClose={() => setCreatePersonnelOpen(false)}
          onSubmit={handleCreatePersonnelSubmit}
        />
      )}
    </section>
  )
}
