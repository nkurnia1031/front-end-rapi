"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import {
  X,
  MapPin,
  Camera,
  Send,
  Loader2,
  AlertTriangle,
  Navigation,
  Plus,
  Trash2,
  Users,
  Package,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Pencil,
  History,
  UserPlus,
  Check,
  CircleAlert,
  CircleCheck,
  RotateCcw,
} from "lucide-react"
import {
  INCIDENT_CATEGORIES,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LEVELS,
  SEVERITY_LABELS,
  GENDERS,
  GENDER_LABELS,
  CONDITION_STATUSES,
  CONDITION_STATUS_LABELS,
  NEED_CATEGORIES,
  NEED_CATEGORY_LABELS,
  NEED_PRIORITIES,
  NEED_PRIORITY_LABELS,
  UNIT_OPTIONS,
  FACILITY_CATEGORIES,
  FACILITY_CATEGORY_LABELS,
  FACILITY_DAMAGE_LEVELS,
  FACILITY_DAMAGE_LEVEL_LABELS,
  FACILITY_OPERATIONAL_STATUSES,
  FACILITY_OPERATIONAL_STATUS_LABELS,
  LIVELIHOOD_CATEGORIES,
  LIVELIHOOD_CATEGORY_LABELS,
  LIVELIHOOD_IMPACT_LEVELS,
  LIVELIHOOD_IMPACT_LEVEL_LABELS,
  IMPACT_RECOVERY_STATUSES,
  IMPACT_RECOVERY_STATUS_LABELS,
} from "@/types/entities"
import type {
  Incident,
  IncidentPhoto,
  ConditionUpdate,
  Victim,
  Need,
  IncidentCategory,
  IncidentStatus,
  SeverityLevel,
  Gender,
  ConditionStatus,
  NeedCategory,
  NeedPriority,
  DamagedFacility,
  ImpactedLivelihood,
  FacilityCategory,
  FacilityDamageLevel,
  FacilityOperationalStatus,
  LivelihoodCategory,
  LivelihoodImpactLevel,
  ImpactRecoveryStatus,
} from "@/types/entities"
import type { AuthSession, Member, UserRole } from "@/types/entities"
import { getAuthService } from "@/api/AuthService"
import { getNeedService } from "@/api/NeedApi"
import { getPhotoService } from "@/api/PhotoApi"
import { getVictimService } from "@/api/VictimApi"
import { incidentLocationFromInput, incidentVictimsSummaryFromInput } from "@/lib/incident-contract"
import { cn } from "@/lib/utils"
import { ProtectedIncidentVideo } from "@/components/protected-incident-video"

// =============================================
// EXPORTED FORM DATA TYPE
// =============================================
export interface PhotoInput {
  file: File
  caption: string
  previewUrl: string
  mediaType?: "photo" | "video"
  durationSeconds?: number
}

export type VictimDraft = Omit<Victim, "id" | "incidentId" | "createdAt" | "updatedAt"> & {
  id?: string
  incidentId?: string
  createdAt?: string
  updatedAt?: string
}

export type NeedDraft = Omit<Need, "id" | "incidentId" | "createdAt" | "updatedAt"> & {
  id?: string
  incidentId?: string
  createdAt?: string
  updatedAt?: string
}

export interface IncidentFormRelatedIds {
  victims: string[]
  needs: string[]
  photos: string[]
}

export interface ReportFormData {
  incident: Omit<Incident, "id" | "createdAt" | "updatedAt"> & { id?: string }
  victims: VictimDraft[]
  needs: NeedDraft[]
  photos: PhotoInput[]
  existingPhotos: IncidentPhoto[]
  originalRelatedIds: IncidentFormRelatedIds
  createdBy: string
  createdRole: UserRole
  taggedMemberIds: string[]
}

interface ReportFormProps {
  onClose: () => void
  onSubmit: (data: ReportFormData) => Promise<void> | void
  initialLat?: number
  initialLng?: number
  session: AuthSession
  initialIncident?: Incident | null
}

type ReportField = "title" | "description" | "district" | "fullAddress" | "coordinates"
type ReportFieldErrors = Partial<Record<ReportField, string>>
type ReportSectionId = "incident" | "location" | "victims" | "needs" | "impact" | "condition" | "media" | "reporter"

const REPORT_SECTIONS: Array<{ id: ReportSectionId; label: string }> = [
  { id: "incident", label: "Kejadian" },
  { id: "location", label: "Lokasi" },
  { id: "victims", label: "Korban" },
  { id: "needs", label: "Kebutuhan" },
  { id: "impact", label: "Dampak" },
  { id: "condition", label: "Kondisi" },
  { id: "media", label: "Media" },
  { id: "reporter", label: "Pelapor" },
]

function RequiredMark() {
  return <span aria-hidden="true" className="text-destructive"> *</span>
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getReportSubmitErrorMessage(error: unknown): string {
  const status =
    typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
      ? error.status
      : undefined

  if (status === 401 || status === 403) {
    return "Sesi atau izin Anda tidak mencukupi untuk mengirim laporan. Silakan login kembali."
  }

  if (status === 413) {
    return "Ukuran lampiran terlalu besar untuk dikirim. Kurangi ukuran foto lalu coba lagi."
  }

  if (status === 422) {
    return "Data laporan ditolak server. Periksa kembali isian laporan lalu coba lagi."
  }

  return "Laporan belum tersimpan. Periksa koneksi lalu coba lagi. Data yang sudah diisi tetap dipertahankan."
}

function useReportSubmodalA11y(onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!dialog) return

    const focusableSelector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    const getFocusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => element.offsetParent !== null)
    const initialTarget = dialog.querySelector<HTMLElement>('input:not([disabled]), select:not([disabled]), textarea:not([disabled])') || getFocusable()[0]
    initialTarget?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== "Tab") return

      const focusable = getFocusable()
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    dialog.addEventListener("keydown", handleKeyDown)
    return () => {
      dialog.removeEventListener("keydown", handleKeyDown)
      previousFocus?.focus()
    }
  }, [])

  return dialogRef
}

// =============================================
// VICTIM FORM MODAL
// =============================================
function AddVictimModal({
  onSave,
  onClose,
  initial,
}: {
  onSave: (v: VictimDraft) => void
  onClose: () => void
  initial?: VictimDraft
}) {
  const [fullName, setFullName] = useState(initial?.fullName || "")
  const [ageRange, setAgeRange] = useState(initial?.ageRange || "")
  const [gender, setGender] = useState<Gender>(initial?.gender || "male")
  const [conditionStatus, setConditionStatus] = useState<ConditionStatus>(initial?.conditionStatus || "safe")
  const [evacuationLocation, setEvacuationLocation] = useState(initial?.evacuationLocation || "")
  const [notes, setNotes] = useState(initial?.notes || "")
  const dialogRef = useReportSubmodalA11y(onClose)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ ...initial, fullName, ageRange, gender, conditionStatus, evacuationLocation, notes })
  }

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="report-victim-modal-title" className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-card shadow-2xl">
        <div className="flex items-center justify-between bg-primary px-4 py-3">
          <h3 id="report-victim-modal-title" className="flex items-center gap-2 text-sm font-bold text-primary-foreground">
            <Users className="h-4 w-4" />
            {initial ? "Edit Data Korban" : "Tambah Data Korban"}
          </h3>
          <button onClick={onClose} className="rounded-md p-1 text-primary-foreground/70 hover:text-primary-foreground" aria-label="Tutup">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">Nama Lengkap<RequiredMark /></label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama korban" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-foreground">Rentang Usia</label>
              <input value={ageRange} onChange={(e) => setAgeRange(e.target.value)} placeholder="cth: 20-30" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-foreground">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                {GENDERS.map((g) => <option key={g} value={g}>{GENDER_LABELS[g]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">Kondisi</label>
            <select value={conditionStatus} onChange={(e) => setConditionStatus(e.target.value as ConditionStatus)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
              {CONDITION_STATUSES.map((s) => <option key={s} value={s}>{CONDITION_STATUS_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">Lokasi Evakuasi</label>
            <input value={evacuationLocation} onChange={(e) => setEvacuationLocation(e.target.value)} placeholder="cth: Posko Dumai Kota" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">Catatan</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan tambahan" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex h-9 flex-1 items-center justify-center rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted">Batal</button>
            <button type="submit" className="flex h-9 flex-[2] items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              {initial ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}{initial ? "Simpan Perubahan" : "Tambah Korban"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// =============================================
// NEED FORM MODAL
// =============================================
function AddNeedModal({
  onSave,
  onClose,
  initial,
}: {
  onSave: (n: NeedDraft) => void
  onClose: () => void
  initial?: NeedDraft
}) {
  const [category, setCategory] = useState<NeedCategory>(initial?.category || "food")
  const [itemName, setItemName] = useState(initial?.itemName || "")
  const [quantityRequired, setQuantityRequired] = useState(initial?.quantityRequired || 0)
  const [unit, setUnit] = useState(initial?.unit || "pcs")
  const [priorityLevel, setPriorityLevel] = useState<NeedPriority>(initial?.priorityLevel || "medium")
  const [notes, setNotes] = useState(initial?.notes || "")
  const dialogRef = useReportSubmodalA11y(onClose)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ ...initial, category, itemName, quantityRequired, unit, quantityFulfilled: initial?.quantityFulfilled || 0, priorityLevel, notes })
  }

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="report-need-modal-title" className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-card shadow-2xl">
        <div className="flex items-center justify-between bg-amber-600 px-4 py-3">
          <h3 id="report-need-modal-title" className="flex items-center gap-2 text-sm font-bold text-card">
            <Package className="h-4 w-4" />
            {initial ? "Edit Kebutuhan" : "Tambah Kebutuhan"}
          </h3>
          <button onClick={onClose} className="rounded-md p-1 text-card/70 hover:text-card" aria-label="Tutup">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-foreground">Kategori</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as NeedCategory)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                {NEED_CATEGORIES.map((c) => <option key={c} value={c}>{NEED_CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-foreground">Prioritas</label>
              <select value={priorityLevel} onChange={(e) => setPriorityLevel(e.target.value as NeedPriority)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                {NEED_PRIORITIES.map((p) => <option key={p} value={p}>{NEED_PRIORITY_LABELS[p]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">Nama Barang<RequiredMark /></label>
            <input required value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="cth: Nasi Kotak" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-foreground">Jumlah<RequiredMark /></label>
              <input required type="number" min={1} value={quantityRequired || ""} onChange={(e) => setQuantityRequired(parseInt(e.target.value) || 0)} placeholder="0" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-foreground">Satuan</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                {UNIT_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground">Catatan</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan tambahan" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex h-9 flex-1 items-center justify-center rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted">Batal</button>
            <button type="submit" className="flex h-9 flex-[2] items-center justify-center gap-2 rounded-lg bg-amber-600 text-sm font-semibold text-card hover:bg-amber-700">
              {initial ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}{initial ? "Simpan Perubahan" : "Tambah Kebutuhan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AddFacilityModal({
  onSave,
  onClose,
  initial,
}: {
  onSave: (facility: Omit<DamagedFacility, "createdAt" | "createdBy">) => void
  onClose: () => void
  initial?: Omit<DamagedFacility, "createdAt" | "createdBy">
}) {
  const [category, setCategory] = useState<FacilityCategory>((initial?.category as FacilityCategory) || "road")
  const [name, setName] = useState(initial?.name || "")
  const [damageLevel, setDamageLevel] = useState<FacilityDamageLevel>((initial?.damageLevel as FacilityDamageLevel) || "medium")
  const [quantity, setQuantity] = useState(initial?.quantity || 1)
  const [operationalStatus, setOperationalStatus] = useState<FacilityOperationalStatus>((initial?.operationalStatus as FacilityOperationalStatus) || "not_operational")
  const [recoveryStatus, setRecoveryStatus] = useState<ImpactRecoveryStatus>((initial?.recoveryStatus as ImpactRecoveryStatus) || "not_started")
  const [notes, setNotes] = useState(initial?.notes || "")
  const dialogRef = useReportSubmodalA11y(onClose)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSave({ ...initial, category, name, damageLevel, quantity, operationalStatus, recoveryStatus, notes })
  }

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="report-facility-modal-title" className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-card shadow-2xl">
        <div className="flex items-center justify-between bg-primary px-4 py-3">
          <h3 id="report-facility-modal-title" className="text-sm font-bold text-primary-foreground">{initial ? "Edit Fasilitas Rusak" : "Tambah Fasilitas Rusak"}</h3>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-primary-foreground/70 hover:text-primary-foreground" aria-label="Tutup"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold">Kategori<select value={category} onChange={(e) => setCategory(e.target.value as FacilityCategory)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{FACILITY_CATEGORIES.map((item) => <option key={item} value={item}>{FACILITY_CATEGORY_LABELS[item]}</option>)}</select></label>
            <label className="text-xs font-semibold">Nama fasilitas<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Jembatan Sungai" className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold">Tingkat kerusakan<select value={damageLevel} onChange={(e) => setDamageLevel(e.target.value as FacilityDamageLevel)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{FACILITY_DAMAGE_LEVELS.map((item) => <option key={item} value={item}>{FACILITY_DAMAGE_LEVEL_LABELS[item]}</option>)}</select></label>
            <label className="text-xs font-semibold">Jumlah<input required min={0} type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold">Status operasional<select value={operationalStatus} onChange={(e) => setOperationalStatus(e.target.value as FacilityOperationalStatus)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{FACILITY_OPERATIONAL_STATUSES.map((item) => <option key={item} value={item}>{FACILITY_OPERATIONAL_STATUS_LABELS[item]}</option>)}</select></label>
            <label className="text-xs font-semibold">Status pemulihan<select value={recoveryStatus} onChange={(e) => setRecoveryStatus(e.target.value as ImpactRecoveryStatus)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{IMPACT_RECOVERY_STATUSES.map((item) => <option key={item} value={item}>{IMPACT_RECOVERY_STATUS_LABELS[item]}</option>)}</select></label>
          </div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan tambahan (opsional)" className="h-9 rounded-lg border border-input bg-background px-3 text-xs" />
          <div className="flex gap-2"><button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border py-2 text-xs">Batal</button><button type="submit" className="flex-[2] rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground">{initial ? "Simpan perubahan" : "Tambah fasilitas"}</button></div>
        </form>
      </div>
    </div>
  )
}

function AddLivelihoodModal({
  onSave,
  onClose,
  initial,
}: {
  onSave: (livelihood: Omit<ImpactedLivelihood, "createdAt" | "createdBy">) => void
  onClose: () => void
  initial?: Omit<ImpactedLivelihood, "createdAt" | "createdBy">
}) {
  const [category, setCategory] = useState<LivelihoodCategory>((initial?.category as LivelihoodCategory) || "trade")
  const [name, setName] = useState(initial?.name || "")
  const [impactLevel, setImpactLevel] = useState<LivelihoodImpactLevel>((initial?.impactLevel as LivelihoodImpactLevel) || "medium")
  const [affectedPeople, setAffectedPeople] = useState(initial?.affectedPeople || 0)
  const [recoveryStatus, setRecoveryStatus] = useState<ImpactRecoveryStatus>((initial?.recoveryStatus as ImpactRecoveryStatus) || "not_started")
  const [notes, setNotes] = useState(initial?.notes || "")
  const dialogRef = useReportSubmodalA11y(onClose)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSave({ ...initial, category, name, impactLevel, affectedPeople, recoveryStatus, notes })
  }

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="report-livelihood-modal-title" className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-card shadow-2xl">
        <div className="flex items-center justify-between bg-amber-600 px-4 py-3"><h3 id="report-livelihood-modal-title" className="text-sm font-bold text-card">{initial ? "Edit Mata Pencaharian Terdampak" : "Tambah Mata Pencaharian Terdampak"}</h3><button type="button" onClick={onClose} className="rounded-md p-1 text-card/70 hover:text-card" aria-label="Tutup"><X className="h-4 w-4" /></button></div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold">Kategori<select value={category} onChange={(e) => setCategory(e.target.value as LivelihoodCategory)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{LIVELIHOOD_CATEGORIES.map((item) => <option key={item} value={item}>{LIVELIHOOD_CATEGORY_LABELS[item]}</option>)}</select></label>
            <label className="text-xs font-semibold">Nama/kelompok<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Pedagang pasar" className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold">Tingkat dampak<select value={impactLevel} onChange={(e) => setImpactLevel(e.target.value as LivelihoodImpactLevel)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{LIVELIHOOD_IMPACT_LEVELS.map((item) => <option key={item} value={item}>{LIVELIHOOD_IMPACT_LEVEL_LABELS[item]}</option>)}</select></label>
            <label className="text-xs font-semibold">Orang terdampak<input required min={0} type="number" value={affectedPeople} onChange={(e) => setAffectedPeople(Number(e.target.value) || 0)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal" /></label>
          </div>
          <label className="text-xs font-semibold">Status pemulihan<select value={recoveryStatus} onChange={(e) => setRecoveryStatus(e.target.value as ImpactRecoveryStatus)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-normal">{IMPACT_RECOVERY_STATUSES.map((item) => <option key={item} value={item}>{IMPACT_RECOVERY_STATUS_LABELS[item]}</option>)}</select></label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan tambahan (opsional)" className="h-9 rounded-lg border border-input bg-background px-3 text-xs" />
          <div className="flex gap-2"><button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border py-2 text-xs">Batal</button><button type="submit" className="flex-[2] rounded-lg bg-amber-600 py-2 text-xs font-semibold text-card">{initial ? "Simpan perubahan" : "Tambah dampak"}</button></div>
        </form>
      </div>
    </div>
  )
}

// =============================================
// MAIN REPORT FORM
// =============================================
export default function ReportForm({
  onClose,
  onSubmit,
  initialLat,
  initialLng,
  session,
  initialIncident,
}: ReportFormProps) {
  const isEdit = Boolean(initialIncident?.id)
  const [isDetecting, setIsDetecting] = useState(false)
  const [showVictimModal, setShowVictimModal] = useState(false)
  const [showNeedModal, setShowNeedModal] = useState(false)
  const [showFacilityModal, setShowFacilityModal] = useState(false)
  const [showLivelihoodModal, setShowLivelihoodModal] = useState(false)
  const [expandVictims, setExpandVictims] = useState(true)
  const [expandNeeds, setExpandNeeds] = useState(true)
  const [fieldErrors, setFieldErrors] = useState<ReportFieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const submitErrorRef = useRef<HTMLDivElement>(null)
  const fieldRefs = useRef<Partial<Record<ReportField, HTMLInputElement | HTMLTextAreaElement>>>({})

  // Tagged members
  const [approvedMembers, setApprovedMembers] = useState<Member[]>([])
  const [taggedMemberIds, setTaggedMemberIds] = useState<string[]>([])
  const [showMemberDropdown, setShowMemberDropdown] = useState(false)
  const [memberSearch, setMemberSearch] = useState("")
  const memberDropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void getAuthService()
      .getAllMembers()
      .then(setApprovedMembers)
      .catch(() => setApprovedMembers([]))
  }, [])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (memberDropdownRef.current && !memberDropdownRef.current.contains(e.target as Node)) {
        setShowMemberDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Incident fields
  const [title, setTitle] = useState(initialIncident?.title || "")
  const [category, setCategory] = useState<IncidentCategory>(initialIncident?.category || "flood")
  const [description, setDescription] = useState(initialIncident?.description || "")
  const [province] = useState("Riau")
  const [city] = useState("Dumai")
  const [district, setDistrict] = useState(initialIncident?.location?.district || "")
  const [fullAddress, setFullAddress] = useState(initialIncident?.location?.fullAddress || "")
  const [latitude, setLatitude] = useState(initialIncident?.location?.latitude ?? initialLat ?? 0)
  const [longitude, setLongitude] = useState(initialIncident?.location?.longitude ?? initialLng ?? 0)
  const [dateOccurred, setDateOccurred] = useState(() => {
    if (!initialIncident?.dateOccurred) return new Date().toISOString().slice(0, 16)
    const date = new Date(initialIncident.dateOccurred)
    const offset = date.getTimezoneOffset() * 60000
    return Number.isNaN(date.getTime()) ? initialIncident.dateOccurred.slice(0, 16) : new Date(date.getTime() - offset).toISOString().slice(0, 16)
  })
  const [status, setStatus] = useState<IncidentStatus>(initialIncident?.status || "reported")
  const [severityLevel, setSeverityLevel] = useState<SeverityLevel>(initialIncident?.severityLevel || "medium")
  const [totalAffected, setTotalAffected] = useState(initialIncident?.victimsSummary?.totalAffected || 0)
  const [totalEvacuated, setTotalEvacuated] = useState(initialIncident?.victimsSummary?.totalEvacuated || 0)
  const [totalInjured, setTotalInjured] = useState(initialIncident?.victimsSummary?.totalInjured || 0)
  const [totalDeceased, setTotalDeceased] = useState(initialIncident?.victimsSummary?.totalDeceased || 0)
  const [reporterMemberId] = useState(initialIncident?.reporterMemberId || session.user.memberId || session.member?.id || "")
  const [reporterManualCallsign, setReporterManualCallsign] = useState(initialIncident?.reporterManualCallsign || initialIncident?.reporterCallsign || session.member?.membership.callsign || "")
  const [reporterManualName, setReporterManualName] = useState(initialIncident?.reporterManualName || initialIncident?.reporterName || session.member?.fullName || session.user.email)
  const [reporterManualPhone, setReporterManualPhone] = useState(initialIncident?.reporterManualPhone || session.member?.contact.phone || session.member?.contact.whatsapp || "")

  // Sub-entities
  const [victims, setVictims] = useState<VictimDraft[]>([])
  const [needs, setNeeds] = useState<NeedDraft[]>([])
  const [damagedFacilities, setDamagedFacilities] = useState<Omit<DamagedFacility, "createdAt" | "createdBy">[]>(initialIncident?.damagedFacilities || [])
  const [impactedLivelihoods, setImpactedLivelihoods] = useState<Omit<ImpactedLivelihood, "createdAt" | "createdBy">[]>(initialIncident?.impactedLivelihoods || [])
  const [conditionUpdates, setConditionUpdates] = useState<ConditionUpdate[]>(initialIncident?.conditionUpdates || [])
  const [conditionUpdateStatus, setConditionUpdateStatus] = useState<IncidentStatus>(initialIncident?.status || "reported")
  const [conditionUpdateNotes, setConditionUpdateNotes] = useState("")
  const [conditionUpdateOccurredAt, setConditionUpdateOccurredAt] = useState(() => new Date().toISOString().slice(0, 16))
  const [photos, setPhotos] = useState<PhotoInput[]>([])
  const [existingPhotos, setExistingPhotos] = useState<IncidentPhoto[]>([])
  const originalRelatedIds = useRef<IncidentFormRelatedIds>({ victims: [], needs: [], photos: [] })
  const [isLoadingRelated, setIsLoadingRelated] = useState(isEdit)
  const [relatedLoadError, setRelatedLoadError] = useState<string | null>(null)
  const [relatedLoadVersion, setRelatedLoadVersion] = useState(0)

  useEffect(() => {
    if (!initialIncident?.id) return
    let active = true
    const timer = window.setTimeout(() => {
      setIsLoadingRelated(true)
      setRelatedLoadError(null)
      Promise.allSettled([
        getVictimService().getByIncidentId(initialIncident.id),
        getNeedService().getByIncidentId(initialIncident.id),
        getPhotoService().getByIncidentId(initialIncident.id),
      ]).then((results) => {
        if (!active) return
        const loadedVictims = results[0].status === "fulfilled" ? results[0].value : []
        const loadedNeeds = results[1].status === "fulfilled" ? results[1].value : []
        const loadedPhotos = results[2].status === "fulfilled" ? results[2].value : []
        const failedGroups = [
          results[0].status === "rejected" ? "korban" : "",
          results[1].status === "rejected" ? "kebutuhan" : "",
          results[2].status === "rejected" ? "media" : "",
        ].filter(Boolean)
        setVictims(loadedVictims)
        setNeeds(loadedNeeds)
        setExistingPhotos(loadedPhotos)
        originalRelatedIds.current = {
          victims: loadedVictims.map((item) => item.id),
          needs: loadedNeeds.map((item) => item.id),
          photos: loadedPhotos.map((item) => item.id),
        }
        if (failedGroups.length > 0) {
          setRelatedLoadError(`Data ${failedGroups.join(", ")} belum berhasil dimuat. Jangan simpan perubahan sebelum data terkait berhasil dimuat ulang.`)
        }
        setIsLoadingRelated(false)
      })
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [initialIncident?.id, isEdit, relatedLoadVersion])

  const [editingVictimIndex, setEditingVictimIndex] = useState<number | null>(null)
  const [editingNeedIndex, setEditingNeedIndex] = useState<number | null>(null)
  const [editingFacilityIndex, setEditingFacilityIndex] = useState<number | null>(null)
  const [editingLivelihoodIndex, setEditingLivelihoodIndex] = useState<number | null>(null)

  const detectLocation = () => {
    setIsDetecting(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(parseFloat(pos.coords.latitude.toFixed(6)))
          setLongitude(parseFloat(pos.coords.longitude.toFixed(6)))
          setIsDetecting(false)
        },
        () => {
          setIsDetecting(false)
          alert("Gagal mendeteksi lokasi. Pastikan GPS aktif.")
        }
      )
    } else {
      setIsDetecting(false)
      alert("Browser tidak mendukung geolokasi.")
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    setIsDirty(true)
    void (async () => {
      const newPhotos: PhotoInput[] = []
      const rejectedFiles: string[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const isImage = file.type.startsWith("image/")
        const isVideo = file.type === "video/mp4" || file.type === "video/webm"
        const maxBytes = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024
        if ((!isImage && !isVideo) || file.size <= 0 || file.size > maxBytes) {
          rejectedFiles.push(`${file.name} (format/ukuran tidak sesuai)`)
          continue
        }

        const previewUrl = URL.createObjectURL(file)
        let durationSeconds: number | undefined
        if (isVideo) {
          const metadataUrl = URL.createObjectURL(file)
          durationSeconds = await new Promise<number | undefined>((resolve) => {
            const video = document.createElement("video")
            video.preload = "metadata"
            video.onloadedmetadata = () => {
              URL.revokeObjectURL(metadataUrl)
              resolve(Number.isFinite(video.duration) ? Math.ceil(video.duration) : undefined)
            }
            video.onerror = () => {
              URL.revokeObjectURL(metadataUrl)
              resolve(undefined)
            }
            video.src = metadataUrl
          })
          if (durationSeconds === undefined || durationSeconds > 120) {
            URL.revokeObjectURL(previewUrl)
            rejectedFiles.push(`${file.name} (video maksimal 120 detik)`)
            continue
          }
        }
        newPhotos.push({ file, caption: "", previewUrl, mediaType: isVideo ? "video" : "photo", durationSeconds })
      }
      setPhotos((prev) => [...prev, ...newPhotos])
      setMediaError(rejectedFiles.length > 0 ? `File ditolak: ${rejectedFiles.join(", ")}` : null)
    })()
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const removePhoto = (index: number) => {
    setIsDirty(true)
    setPhotos((prev) => {
      const updated = [...prev]
      URL.revokeObjectURL(updated[index].previewUrl)
      updated.splice(index, 1)
      return updated
    })
  }

  const removeExistingPhoto = (index: number) => {
    setIsDirty(true)
    setExistingPhotos((previous) => previous.filter((_, itemIndex) => itemIndex !== index))
  }

  const updateExistingPhotoCaption = (index: number, caption: string) => {
    setIsDirty(true)
    setExistingPhotos((previous) => previous.map((photo, itemIndex) => itemIndex === index ? { ...photo, caption } : photo))
  }

  const addConditionUpdate = () => {
    const occurredAt = new Date(conditionUpdateOccurredAt)
    if (Number.isNaN(occurredAt.getTime())) {
      setSubmitError("Waktu update kondisi belum valid.")
      return
    }
    setConditionUpdates((previous) => [
      ...previous,
      {
        status: conditionUpdateStatus,
        occurredAt: occurredAt.toISOString(),
        notes: conditionUpdateNotes.trim() || undefined,
      },
    ])
    setConditionUpdateNotes("")
    setConditionUpdateOccurredAt(new Date().toISOString().slice(0, 16))
    setIsDirty(true)
  }

  const updatePhotoCaption = (index: number, caption: string) => {
    setIsDirty(true)
    setPhotos((prev) => {
      const updated = [...prev]
      updated[index] = { ...updated[index], caption }
      return updated
    })
  }

  const focusField = (field: ReportField) => {
    const element = fieldRefs.current[field]
    if (!element) return
    element.focus({ preventScroll: true })
    element.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const focusFirstError = (errors: ReportFieldErrors) => {
    const firstField = Object.keys(errors)[0] as ReportField | undefined
    if (!firstField) return
    requestAnimationFrame(() => focusField(firstField))
  }

  const scrollToSection = (section: ReportSectionId) => {
    document.getElementById(`report-section-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const handleRequestClose = () => {
    if (isSubmitting) return
    if (isDirty) {
      setShowCloseConfirm(true)
      return
    }
    onClose()
  }

  const removeRepeatableItem = (label: string, remove: () => void) => {
    if (!window.confirm(`Hapus ${label} yang sudah diisi?`)) return
    remove()
    setIsDirty(true)
  }

  const clearFieldError = (field: ReportField) => {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setSubmitError(null)
  }

  const validateForm = (): ReportFieldErrors => {
    const errors: ReportFieldErrors = {}
    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    if (!trimmedTitle) {
      errors.title = "Judul kejadian wajib diisi."
    } else if (trimmedTitle.length < 3) {
      errors.title = "Judul kejadian minimal 3 karakter."
    }

    if (!trimmedDescription) {
      errors.description = "Deskripsi kejadian wajib diisi."
    }

    if (!district.trim()) {
      errors.district = "Kecamatan wajib diisi agar lokasi dapat ditelusuri."
    }

    if (!fullAddress.trim()) {
      errors.fullAddress = "Alamat lengkap wajib diisi."
    }

    const coordinatesAreValid =
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180 &&
      (latitude !== 0 || longitude !== 0)

    if (!coordinatesAreValid) {
      errors.coordinates = "Koordinat GPS wajib diisi dan harus berada dalam rentang yang valid."
    }

    return errors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    if (isLoadingRelated) {
      setSubmitError("Tunggu sampai data terkait selesai dimuat sebelum menyimpan.")
      return
    }

    if (relatedLoadError) {
      setSubmitError(relatedLoadError)
      return
    }

    const incompleteVictim = victims.find((victim) => !victim.fullName?.trim())
    const incompleteNeed = needs.find((need) => !need.itemName?.trim() || Number(need.quantityRequired || 0) < 1)
    const incompleteFacility = damagedFacilities.find((facility) => !facility.name?.trim())
    const incompleteLivelihood = impactedLivelihoods.find((livelihood) => !livelihood.name?.trim())
    if (incompleteVictim || incompleteNeed || incompleteFacility || incompleteLivelihood) {
      const missing = incompleteVictim ? "nama korban" : incompleteNeed ? "nama dan jumlah kebutuhan" : incompleteFacility ? "nama fasilitas" : "nama mata pencaharian"
      setSubmitError(`Lengkapi ${missing} pada data terkait sebelum menyimpan.`)
      return
    }

    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitError("Periksa isian yang ditandai sebelum mengirim laporan.")
      focusFirstError(errors)
      return
    }

    setFieldErrors({})
    setSubmitError(null)
    setIsSubmitting(true)

    const data: ReportFormData = {
      incident: {
        id: initialIncident?.id,
        title,
        category,
        description,
        location: incidentLocationFromInput(
          { province, city, district, fullAddress, latitude, longitude },
          { latitude: initialLat || 0, longitude: initialLng || 0 },
        ),
        dateOccurred: new Date(dateOccurred).toISOString(),
        status,
        severityLevel,
        victimsSummary: incidentVictimsSummaryFromInput({ totalAffected, totalEvacuated, totalInjured, totalDeceased }),
        reporterMemberId,
        reporterManualCallsign,
        reporterManualName,
        reporterManualPhone,
        reporterCallsign: reporterManualCallsign,
        reporterName: reporterManualName,
        photoUrl: initialIncident?.photoUrl || "",
        damagedFacilities,
        impactedLivelihoods,
        conditionUpdates,
        createdBy: session.user.id,
        createdRole: session.user.role,
        taggedMemberIds,
      },
      victims,
      needs,
      photos,
      existingPhotos,
      originalRelatedIds: originalRelatedIds.current,
      createdBy: session.user.id,
      createdRole: session.user.role,
      taggedMemberIds,
    }

    try {
      await onSubmit(data)
    } catch (error) {
      setSubmitError(getReportSubmitErrorMessage(error))
      requestAnimationFrame(() => submitErrorRef.current?.focus())
    } finally {
      setIsSubmitting(false)
    }
  }

  const sectionStatus = (section: ReportSectionId): "Perlu diisi" | "Diisi" | "Opsional" => {
    if (section === "incident") {
      return title.trim() && description.trim() ? "Diisi" : "Perlu diisi"
    }
    if (section === "location") {
      const coordinatesAreValid = latitude !== 0 || longitude !== 0
      return district.trim() && fullAddress.trim() && coordinatesAreValid ? "Diisi" : "Perlu diisi"
    }
    if (section === "victims") return victims.length > 0 ? "Diisi" : "Opsional"
    if (section === "needs") return needs.length > 0 ? "Diisi" : "Opsional"
    if (section === "impact") return damagedFacilities.length > 0 || impactedLivelihoods.length > 0 ? "Diisi" : "Opsional"
    if (section === "condition") return conditionUpdates.length > 0 ? "Diisi" : "Opsional"
    if (section === "media") return existingPhotos.length > 0 || photos.length > 0 ? "Diisi" : "Opsional"
    return reporterManualName.trim() || reporterManualPhone.trim() ? "Diisi" : "Opsional"
  }

  const conditionColor = (s: ConditionStatus) => {
    switch (s) {
      case "deceased": return "bg-red-100 text-red-700"
      case "injured": return "bg-amber-100 text-amber-700"
      case "missing": return "bg-blue-100 text-blue-700"
      case "safe": return "bg-emerald-100 text-emerald-700"
    }
  }

  const priorityColor = (p: NeedPriority) => {
    switch (p) {
      case "high": return "bg-red-100 text-red-700"
      case "medium": return "bg-amber-100 text-amber-700"
      case "low": return "bg-emerald-100 text-emerald-700"
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-foreground/50 p-0 backdrop-blur-sm sm:p-4">
        <div className="flex min-h-[100dvh] max-h-[100dvh] w-full max-w-xl flex-col overflow-hidden rounded-none bg-card shadow-2xl sm:min-h-0 sm:max-h-[90vh] sm:rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-primary px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-foreground/10">
                <AlertTriangle className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-base font-bold text-primary-foreground">{isEdit ? "Edit Laporan Kejadian" : "Lapor Kejadian"}</h2>
                <p className="text-xs text-primary-foreground/70">{isEdit ? "Perbarui data tanpa menghapus related yang tidak diubah" : "RAPI Kota Dumai"}</p>
              </div>
            </div>
            <button type="button" onClick={handleRequestClose} disabled={isSubmitting} className="rounded-lg p-1.5 text-primary-foreground/70 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground disabled:opacity-50" aria-label="Tutup form">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form body */}
          <form onSubmit={handleSubmit} onChange={() => setIsDirty(true)} noValidate className="flex-1 overflow-y-auto overscroll-contain scroll-pb-28">
            <div className="flex flex-col gap-4 p-5">
              {submitError && (
                <div
                  ref={submitErrorRef}
                  role="alert"
                  tabIndex={-1}
                  className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive outline-none focus:ring-2 focus:ring-destructive/40"
                >
                  <p className="font-semibold">Laporan belum dapat dikirim</p>
                  <p className="mt-1">{submitError}</p>
                  {Object.entries(fieldErrors).length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                      {Object.entries(fieldErrors).map(([field, message]) => (
                        <li key={field}>
                          <a
                            href={`#incident-${field === "fullAddress" ? "address" : field}`}
                            className="underline underline-offset-2 hover:no-underline"
                            onClick={(event) => {
                              event.preventDefault()
                              focusField(field as ReportField)
                            }}
                          >
                            {message}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <nav aria-label="Bagian formulir laporan" className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Progress laporan</p>
                    <p className="text-[11px] text-muted-foreground">Bagian opsional boleh dilewati dan tidak menghapus isian.</p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-muted-foreground">{REPORT_SECTIONS.filter((section) => sectionStatus(section.id) === "Diisi").length}/{REPORT_SECTIONS.length} diisi</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1" role="list">
                  {REPORT_SECTIONS.map((section) => {
                    const statusLabel = sectionStatus(section.id)
                    const isComplete = statusLabel === "Diisi"
                    const isRequired = statusLabel === "Perlu diisi"
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => scrollToSection(section.id)}
                        className={cn(
                          "flex min-w-[104px] shrink-0 flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-ring",
                          isRequired ? "border-amber-300 bg-amber-50/70" : isComplete ? "border-primary/30 bg-primary/5" : "border-border bg-background"
                        )}
                        role="listitem"
                      >
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                          {isRequired ? <CircleAlert className="h-3.5 w-3.5 text-amber-600" /> : isComplete ? <CircleCheck className="h-3.5 w-3.5 text-primary" /> : <span className="h-3.5 w-3.5 rounded-full border border-muted-foreground/40" aria-hidden="true" />}
                          {section.label}
                        </span>
                        <span className="mt-0.5 pl-5 text-[10px] text-muted-foreground">{statusLabel}</span>
                      </button>
                    )
                  })}
                </div>
              </nav>

              {/* Title + Category */}
              <div id="report-section-incident" className="scroll-mt-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-foreground">Informasi kejadian</h3>
                  <span className="text-[10px] text-muted-foreground">* wajib diisi</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
                <div className="flex-[2]">
                  <label htmlFor="incident-title" className="mb-1.5 block text-xs font-semibold text-foreground">Judul Kejadian<RequiredMark /></label>
                  <input
                    id="incident-title"
                    ref={(element) => { if (element) fieldRefs.current.title = element }}
                    required
                    aria-invalid={Boolean(fieldErrors.title)}
                    aria-describedby={fieldErrors.title ? "incident-title-error" : undefined}
                    value={title}
                    onChange={(e) => { setTitle(e.target.value); clearFieldError("title") }}
                    placeholder="cth: Banjir di Jl. Merdeka"
                    className={cn("h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1", fieldErrors.title ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring")}
                  />
                  {fieldErrors.title && <p id="incident-title-error" className="mt-1 text-[11px] text-destructive">{fieldErrors.title}</p>}
                </div>
                <div className="flex-1">
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Kategori</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as IncidentCategory)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                    {INCIDENT_CATEGORIES.map((c) => <option key={c} value={c}>{INCIDENT_CATEGORY_LABELS[c]}</option>)}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="incident-description" className="mb-1.5 block text-xs font-semibold text-foreground">Deskripsi<RequiredMark /></label>
                <textarea
                  id="incident-description"
                  ref={(element) => { if (element) fieldRefs.current.description = element }}
                  required
                  aria-invalid={Boolean(fieldErrors.description)}
                  aria-describedby={fieldErrors.description ? "incident-description-error" : undefined}
                  placeholder="Jelaskan kondisi kejadian secara singkat dan jelas..."
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); clearFieldError("description") }}
                  rows={3}
                  className={cn("w-full resize-none rounded-lg border bg-background px-3 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1", fieldErrors.description ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring")}
                />
                {fieldErrors.description && <p id="incident-description-error" className="mt-1 text-[11px] text-destructive">{fieldErrors.description}</p>}
              </div>
              </div>

              {/* GPS + Location */}
              <div id="report-section-location" className="scroll-mt-4 rounded-lg border border-border bg-muted/30 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    Lokasi<RequiredMark />
                  </label>
                  <button type="button" onClick={detectLocation} disabled={isDetecting} className="flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
                    {isDetecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Navigation className="h-3.5 w-3.5" />}
                    GPS
                  </button>
                </div>
                <div className="mb-2 grid gap-2 sm:grid-cols-[1fr_2fr]">
                  <input
                    required
                    id="incident-district"
                    ref={(element) => { if (element) fieldRefs.current.district = element }}
                    aria-invalid={Boolean(fieldErrors.district)}
                    aria-describedby={fieldErrors.district ? "incident-district-error" : undefined}
                    value={district}
                    onChange={(e) => { setDistrict(e.target.value); clearFieldError("district") }}
                    placeholder="Kecamatan"
                    aria-label="Kecamatan"
                    className={cn("h-9 flex-1 rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1", fieldErrors.district ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring")}
                  />
                  <input
                    required
                    id="incident-address"
                    ref={(element) => { if (element) fieldRefs.current.fullAddress = element }}
                    aria-invalid={Boolean(fieldErrors.fullAddress)}
                    aria-describedby={fieldErrors.fullAddress ? "incident-address-error" : undefined}
                    value={fullAddress}
                    onChange={(e) => { setFullAddress(e.target.value); clearFieldError("fullAddress") }}
                    placeholder="Alamat Lengkap"
                    aria-label="Alamat lengkap"
                    className={cn("h-9 flex-[2] rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1", fieldErrors.fullAddress ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring")}
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="text-[11px] font-medium text-muted-foreground">Latitude<RequiredMark /><input id="incident-coordinates" type="number" min="-90" max="90" step="any" placeholder="-1.6" value={latitude || ""} aria-invalid={Boolean(fieldErrors.coordinates)} aria-describedby={fieldErrors.coordinates ? "incident-coordinates-error" : undefined} onChange={(e) => { setLatitude(parseFloat(e.target.value) || 0); clearFieldError("coordinates") }} ref={(element) => { if (element) fieldRefs.current.coordinates = element }} className={cn("mt-1 h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1", fieldErrors.coordinates ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring")} /></label>
                  <label className="text-[11px] font-medium text-muted-foreground">Longitude<RequiredMark /><input type="number" min="-180" max="180" step="any" placeholder="101.4" value={longitude || ""} aria-invalid={Boolean(fieldErrors.coordinates)} aria-describedby={fieldErrors.coordinates ? "incident-coordinates-error" : undefined} onChange={(e) => { setLongitude(parseFloat(e.target.value) || 0); clearFieldError("coordinates") }} className={cn("mt-1 h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1", fieldErrors.coordinates ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring")} /></label>
                </div>
                {fieldErrors.district && <p id="incident-district-error" className="text-[11px] text-destructive">{fieldErrors.district}</p>}
                {fieldErrors.fullAddress && <p id="incident-address-error" className="text-[11px] text-destructive">{fieldErrors.fullAddress}</p>}
                {fieldErrors.coordinates && <p id="incident-coordinates-error" className="text-[11px] text-destructive">{fieldErrors.coordinates}</p>}
                <p className="mt-1.5 text-[10px] text-muted-foreground">Klik GPS untuk auto-detect atau klik lokasi di peta</p>
              </div>

              {/* Severity + Status + Date */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex-1">
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Tingkat Keparahan</label>
                  <select value={severityLevel} onChange={(e) => setSeverityLevel(e.target.value as SeverityLevel)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                    {SEVERITY_LEVELS.map((l) => <option key={l} value={l}>{SEVERITY_LABELS[l]}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as IncidentStatus)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                    {INCIDENT_STATUSES.map((s) => <option key={s} value={s}>{INCIDENT_STATUS_LABELS[s]}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Waktu Kejadian</label>
                  <input type="datetime-local" value={dateOccurred} onChange={(e) => setDateOccurred(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              </div>

              {/* Victims Summary */}
              <div id="report-section-victims" className="scroll-mt-4 rounded-lg border border-red-200 bg-red-50/50 p-3">
                <label className="mb-2 block text-xs font-semibold text-red-700">Ringkasan Korban</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div>
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Terdampak</label>
                    <input type="number" min={0} value={totalAffected} onChange={(e) => setTotalAffected(parseInt(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-red-200 bg-background px-2 text-sm text-foreground focus:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-300" />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Mengungsi</label>
                    <input type="number" min={0} value={totalEvacuated} onChange={(e) => setTotalEvacuated(parseInt(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-red-200 bg-background px-2 text-sm text-foreground focus:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-300" />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Luka-luka</label>
                    <input type="number" min={0} value={totalInjured} onChange={(e) => setTotalInjured(parseInt(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-amber-200 bg-background px-2 text-sm text-foreground focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-300" />
                  </div>
                  <div>
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Meninggal</label>
                    <input type="number" min={0} value={totalDeceased} onChange={(e) => setTotalDeceased(parseInt(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-red-300 bg-background px-2 text-sm text-foreground focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-400" />
                  </div>
                </div>
              </div>

              {/* Victims List (collapsible) */}
              <div className="rounded-lg border border-border">
                <button type="button" onClick={() => setExpandVictims(!expandVictims)} className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted/50">
                  <span className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    Data Korban ({victims.length})
                  </span>
                  {expandVictims ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                </button>
                {expandVictims && (
                <div className="border-t border-border px-3 pb-3 pt-2">
                    {isLoadingRelated && <p className="mb-2 text-[11px] text-muted-foreground" role="status">Memuat data korban, kebutuhan, dan media yang sudah tersimpan...</p>}
                    {relatedLoadError && (
                      <div className="mb-2 flex items-center justify-between gap-2 rounded-md bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700" role="alert">
                        <span>{relatedLoadError}</span>
                        <button type="button" onClick={() => setRelatedLoadVersion((version) => version + 1)} className="shrink-0 rounded-md border border-amber-300 px-2 py-1 font-semibold hover:bg-amber-100">Muat ulang</button>
                      </div>
                    )}
                    {victims.length > 0 && (
                      <div className="mb-2 flex flex-col gap-1.5">
                        {victims.map((v, i) => (
                          <div key={i} className="flex items-center justify-between rounded-lg border border-border p-2">
                            <div className="flex items-center gap-2">
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", conditionColor(v.conditionStatus))}>
                                {CONDITION_STATUS_LABELS[v.conditionStatus]}
                              </span>
                              <span className="text-xs text-foreground">{v.fullName}</span>
                              {v.ageRange && <span className="text-[10px] text-muted-foreground">({v.ageRange})</span>}
                            </div>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setEditingVictimIndex(i)} className="rounded-md p-2 text-muted-foreground hover:text-primary" aria-label={`Edit korban ${v.fullName}`}><Pencil className="h-3.5 w-3.5" /></button>
                              <button type="button" onClick={() => removeRepeatableItem(`data korban ${v.fullName}`, () => setVictims(victims.filter((_, idx) => idx !== i)))} className="rounded-md p-2 text-muted-foreground hover:text-red-500" aria-label={`Hapus korban ${v.fullName}`}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <button type="button" onClick={() => setShowVictimModal(true)} className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary">
                      <Plus className="h-3.5 w-3.5" />Tambah Korban
                    </button>
                  </div>
                )}
              </div>

              {/* Needs List (collapsible) */}
              <div id="report-section-needs" className="scroll-mt-4 rounded-lg border border-border">
                <button type="button" onClick={() => setExpandNeeds(!expandNeeds)} className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted/50">
                  <span className="flex items-center gap-2">
                    <Package className="h-3.5 w-3.5 text-amber-600" />
                    Kebutuhan ({needs.length})
                  </span>
                  {expandNeeds ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                </button>
                {expandNeeds && (
                  <div className="border-t border-border px-3 pb-3 pt-2">
                    {needs.length > 0 && (
                      <div className="mb-2 flex flex-col gap-1.5">
                        {needs.map((n, i) => (
                          <div key={i} className="flex items-center justify-between rounded-lg border border-border p-2">
                            <div className="flex items-center gap-2">
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", priorityColor(n.priorityLevel))}>
                                {NEED_PRIORITY_LABELS[n.priorityLevel]}
                              </span>
                              <span className="text-xs text-foreground">{n.itemName}</span>
                              <span className="text-[10px] text-muted-foreground">{n.quantityRequired} {n.unit}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setEditingNeedIndex(i)} className="rounded-md p-2 text-muted-foreground hover:text-primary" aria-label={`Edit kebutuhan ${n.itemName}`}><Pencil className="h-3.5 w-3.5" /></button>
                              <button type="button" onClick={() => removeRepeatableItem(`kebutuhan ${n.itemName}`, () => setNeeds(needs.filter((_, idx) => idx !== i)))} className="rounded-md p-2 text-muted-foreground hover:text-red-500" aria-label={`Hapus kebutuhan ${n.itemName}`}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <button type="button" onClick={() => setShowNeedModal(true)} className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground hover:border-amber-500 hover:text-amber-600">
                      <Plus className="h-3.5 w-3.5" />Tambah Kebutuhan
                    </button>
                  </div>
                )}
              </div>

              {/* Multi Photo Upload */}
              <div id="report-section-impact" className="scroll-mt-4 rounded-lg border border-border">
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-xs font-semibold text-foreground">Fasilitas Rusak ({damagedFacilities.length})</span>
                  <button type="button" onClick={() => setShowFacilityModal(true)} className="flex items-center gap-1 rounded-md border border-dashed border-border px-2 py-1 text-[11px] font-medium text-muted-foreground hover:border-primary hover:text-primary"><Plus className="h-3 w-3" />Tambah</button>
                </div>
                {damagedFacilities.length > 0 && <div className="border-t border-border px-3 pb-2 pt-2">{damagedFacilities.map((item, index) => <div key={index} className="mb-1 flex items-center justify-between gap-2 rounded-md border border-border px-2 py-1.5 text-[11px]"><span><strong>{item.name}</strong> · {FACILITY_CATEGORY_LABELS[item.category as FacilityCategory] || item.category} · {item.quantity} unit · {FACILITY_DAMAGE_LEVEL_LABELS[item.damageLevel as FacilityDamageLevel] || item.damageLevel}</span><span className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => setEditingFacilityIndex(index)} className="rounded-md p-2 text-muted-foreground hover:text-primary" aria-label={`Edit fasilitas ${item.name}`}><Pencil className="h-3.5 w-3.5" /></button><button type="button" onClick={() => removeRepeatableItem(`fasilitas ${item.name}`, () => setDamagedFacilities((previous) => previous.filter((_, itemIndex) => itemIndex !== index)))} className="rounded-md p-2" aria-label={`Hapus fasilitas ${item.name}`}><Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" /></button></span></div>)}</div>}
              </div>

              <div className="rounded-lg border border-border">
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-xs font-semibold text-foreground">Mata Pencaharian Terdampak ({impactedLivelihoods.length})</span>
                  <button type="button" onClick={() => setShowLivelihoodModal(true)} className="flex items-center gap-1 rounded-md border border-dashed border-border px-2 py-1 text-[11px] font-medium text-muted-foreground hover:border-amber-500 hover:text-amber-600"><Plus className="h-3 w-3" />Tambah</button>
                </div>
                {impactedLivelihoods.length > 0 && <div className="border-t border-border px-3 pb-2 pt-2">{impactedLivelihoods.map((item, index) => <div key={index} className="mb-1 flex items-center justify-between gap-2 rounded-md border border-border px-2 py-1.5 text-[11px]"><span><strong>{item.name}</strong> · {LIVELIHOOD_CATEGORY_LABELS[item.category as LivelihoodCategory] || item.category} · {item.affectedPeople} orang · {LIVELIHOOD_IMPACT_LEVEL_LABELS[item.impactLevel as LivelihoodImpactLevel] || item.impactLevel}</span><span className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => setEditingLivelihoodIndex(index)} className="rounded-md p-2 text-muted-foreground hover:text-primary" aria-label={`Edit mata pencaharian ${item.name}`}><Pencil className="h-3.5 w-3.5" /></button><button type="button" onClick={() => removeRepeatableItem(`mata pencaharian ${item.name}`, () => setImpactedLivelihoods((previous) => previous.filter((_, itemIndex) => itemIndex !== index)))} className="rounded-md p-2" aria-label={`Hapus mata pencaharian ${item.name}`}><Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" /></button></span></div>)}</div>}
              </div>

              <div className="rounded-lg border border-border p-3" id="report-section-condition">
                <div className="mb-2 flex items-center gap-2">
                  <History className="h-3.5 w-3.5 text-primary" />
                  <div>
                    <h3 className="text-xs font-semibold text-foreground">Update kondisi/status</h3>
                    <p className="text-[10px] text-muted-foreground">Riwayat lama tidak dapat dihapus; update baru akan dicatat oleh server dari sesi aktif.</p>
                  </div>
                </div>
                {conditionUpdates.length > 0 ? (
                  <div className="mb-3 space-y-1.5">
                    {conditionUpdates.map((update, index) => (
                      <div key={update.id || `condition-${index}`} className="flex items-start justify-between gap-2 rounded-md border border-border bg-muted/30 px-2 py-1.5 text-[11px]">
                        <span><strong>{INCIDENT_STATUS_LABELS[update.status] || update.status}</strong> · {new Date(update.occurredAt).toLocaleString("id-ID")} {update.actor?.label ? `· ${update.actor.label}` : ""}{update.notes ? ` · ${update.notes}` : ""}</span>
                        {!update.id && <button type="button" onClick={() => removeRepeatableItem("update kondisi", () => setConditionUpdates((previous) => previous.filter((_, itemIndex) => itemIndex !== index)))} className="rounded-md p-1 text-muted-foreground hover:text-red-500" aria-label={`Hapus update kondisi ${index + 1}`}><Trash2 className="h-3.5 w-3.5" /></button>}
                      </div>
                    ))}
                  </div>
                ) : <p className="mb-3 text-[11px] text-muted-foreground">Belum ada update kondisi.</p>}
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr]">
                  <label className="text-[11px] font-medium text-muted-foreground">Status<select value={conditionUpdateStatus} onChange={(e) => setConditionUpdateStatus(e.target.value as IncidentStatus)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs text-foreground">{INCIDENT_STATUSES.map((item) => <option key={item} value={item}>{INCIDENT_STATUS_LABELS[item]}</option>)}</select></label>
                  <label className="text-[11px] font-medium text-muted-foreground">Waktu update<input type="datetime-local" value={conditionUpdateOccurredAt} onChange={(e) => setConditionUpdateOccurredAt(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs text-foreground" /></label>
                </div>
                <textarea value={conditionUpdateNotes} onChange={(e) => setConditionUpdateNotes(e.target.value)} placeholder="Catatan perkembangan (opsional)" rows={2} className="mt-2 w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground" />
                <button type="button" onClick={addConditionUpdate} className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary"><Plus className="h-3.5 w-3.5" />Tambah update kondisi</button>
              </div>

              {/* Multi Photo/Video Upload */}
              <div id="report-section-media" className="scroll-mt-4 rounded-lg border border-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <Camera className="h-3.5 w-3.5 text-primary" />
                    Foto/Video Kejadian ({existingPhotos.length + photos.length})
                  </label>
                </div>
                {mediaError && <p role="alert" className="mb-2 rounded-md bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700">{mediaError}</p>}
                {submitError && photos.length > 0 && <p role="status" className="mb-2 rounded-md bg-muted px-2 py-1.5 text-[11px] text-muted-foreground">Lampiran tetap tersimpan di form. Anda dapat mencoba mengirim ulang tanpa memilih file lagi.</p>}

                {existingPhotos.length > 0 && (
                  <div className="mb-3 grid grid-cols-3 gap-2" aria-label="Media yang sudah tersimpan">
                    {existingPhotos.map((photo, i) => (
                      <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-border">
                        <div className="relative h-24 w-full bg-muted sm:h-28">
                          {photo.mediaType === "video" ? <ProtectedIncidentVideo photo={photo} className="h-full w-full object-cover" /> : <Image src={photo.url} alt={photo.caption || `Foto tersimpan ${i + 1}`} fill sizes="(max-width: 640px) 33vw, 150px" className="object-cover" crossOrigin="anonymous" unoptimized loader={({ src }) => src} />}
                        </div>
                        <button type="button" onClick={() => removeExistingPhoto(i)} className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-card" aria-label={`Hapus media tersimpan ${i + 1}`}><X className="h-3 w-3" /></button>
                        <input type="text" placeholder="Keterangan..." value={photo.caption || ""} onChange={(e) => updateExistingPhotoCaption(i, e.target.value)} className="w-full border-t border-border bg-background px-2 py-1 text-[10px] text-foreground placeholder:text-muted-foreground focus:outline-none" />
                        <div className="px-2 py-1 text-[10px] text-muted-foreground">Tersimpan · {photo.mediaType === "video" ? "Video" : "Foto"}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* New thumbnails grid */}
                {photos.length > 0 && (
                  <div className="mb-3 grid grid-cols-3 gap-2">
                    {photos.map((photo, i) => (
                      <div key={i} className="group relative overflow-hidden rounded-lg border border-border">
                        <div className="relative h-24 w-full bg-muted sm:h-28">
                          {photo.mediaType === "video" ? <video src={photo.previewUrl} className="h-full w-full object-cover" muted preload="metadata" controls aria-label={photo.caption || `Video ${i + 1}`} /> : <Image src={photo.previewUrl} alt={photo.caption || `Foto ${i + 1}`} fill sizes="(max-width: 640px) 33vw, 150px" className="object-cover" crossOrigin="anonymous" unoptimized loader={({ src }) => src} />}
                        </div>
                        <button
                          type="button"
                          onClick={() => removePhoto(i)}
                          className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-card opacity-100 transition-opacity sm:h-6 sm:w-6 sm:opacity-0 sm:group-hover:opacity-100"
                          aria-label={`Hapus ${photo.mediaType === "video" ? "video" : "foto"} ${i + 1}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <input
                          type="text"
                          placeholder="Keterangan..."
                          value={photo.caption}
                          onChange={(e) => updatePhotoCaption(i, e.target.value)}
                          className="w-full border-t border-border bg-background px-2 py-1 text-[10px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-1 px-2 py-1 text-[10px] text-muted-foreground" role="status">
                          <span>{photo.mediaType === "video" ? "Video" : "Foto"} · {formatFileSize(photo.file.size)}</span>
                          {photo.durationSeconds !== undefined && <span>{photo.durationSeconds} detik</span>}
                        </div>
                        {isSubmitting && <div className="px-2 pb-1 text-[10px] text-primary">Mengirim lampiran...</div>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload button */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-16 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 transition-colors hover:border-primary/40 hover:bg-muted/50"
                >
                  <div className="flex flex-col items-center gap-1 text-muted-foreground">
                    <ImageIcon className="h-5 w-5" />
                    <span className="text-xs">Klik untuk upload foto/video (bisa pilih banyak)</span>
                    <span className="text-[10px]">JPG/PNG atau MP4/WebM, video maksimal 50 MB dan 120 detik</span>
                  </div>
                </button>
              </div>

              {/* Reporter */}
              <div id="report-section-reporter" className="scroll-mt-4 rounded-lg border border-border bg-muted/30 p-3">
                <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Users className="h-3.5 w-3.5 text-primary" />
                  Pelapor
                </label>
                <div className="mb-2 rounded-lg bg-background px-3 py-2 text-[11px] text-muted-foreground">
                  Relasi anggota: <span className="font-mono text-foreground">{reporterMemberId || "Tidak ada relasi anggota"}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex-1">
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Nama Manual</label>
                    <input value={reporterManualName} onChange={(e) => setReporterManualName(e.target.value)} placeholder="Nama lengkap" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div className="flex-1">
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Callsign Manual</label>
                    <input value={reporterManualCallsign} onChange={(e) => setReporterManualCallsign(e.target.value)} placeholder="cth: RAPI-DM-01" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div className="flex-1">
                    <label className="mb-0.5 block text-[10px] text-muted-foreground">Telepon Manual</label>
                    <input value={reporterManualPhone} onChange={(e) => setReporterManualPhone(e.target.value)} placeholder="08xx" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                </div>
                <p className="mt-1.5 text-[10px] text-muted-foreground">Relasi anggota dan input manual disimpan terpisah agar laporan tetap valid saat pelapor bukan anggota.</p>
              </div>

              {/* Tagged Members (multi-select) */}
              <div className="rounded-lg border border-border p-3" ref={memberDropdownRef}>
                <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-foreground">
                  <UserPlus className="h-3.5 w-3.5 text-primary" />
                  Tag Anggota ({taggedMemberIds.length})
                </label>

                {/* Selected tags */}
                {taggedMemberIds.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {taggedMemberIds.map((id) => {
                      const m = approvedMembers.find((mb) => mb.id === id)
                      return (
                        <span key={id} className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                          {m?.fullName || id}
                          <button
                            type="button"
                            onClick={() => setTaggedMemberIds((prev) => prev.filter((mid) => mid !== id))}
                            className="ml-0.5 rounded-full p-0.5 hover:bg-primary/20"
                            aria-label={`Hapus ${m?.fullName}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      )
                    })}
                  </div>
                )}

                {/* Search + Dropdown */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Cari anggota untuk di-tag..."
                    value={memberSearch}
                    onChange={(e) => { setMemberSearch(e.target.value); setShowMemberDropdown(true) }}
                    onFocus={() => setShowMemberDropdown(true)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  {showMemberDropdown && (
                    <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
                      {approvedMembers
                        .filter((m) => m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) || m.membership.callsign.toLowerCase().includes(memberSearch.toLowerCase()))
                        .map((m) => {
                          const isTagged = taggedMemberIds.includes(m.id)
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                if (isTagged) {
                                  setTaggedMemberIds((prev) => prev.filter((id) => id !== m.id))
                                } else {
                                  setTaggedMemberIds((prev) => [...prev, m.id])
                                }
                              }}
                              className={cn(
                                "flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-muted",
                                isTagged && "bg-primary/5"
                              )}
                            >
                              <div>
                                <p className="font-medium text-foreground">{m.fullName}</p>
                                <p className="text-[10px] text-muted-foreground">{m.membership.callsign}</p>
                              </div>
                              {isTagged && <Check className="h-3.5 w-3.5 text-primary" />}
                            </button>
                          )
                        })}
                      {approvedMembers.filter((m) => m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) || m.membership.callsign.toLowerCase().includes(memberSearch.toLowerCase())).length === 0 && (
                        <p className="px-3 py-2 text-xs text-muted-foreground">Tidak ada anggota ditemukan</p>
                      )}
                    </div>
                  )}
                </div>
                <p className="mt-1.5 text-[10px] text-muted-foreground">Anggota yang di-tag dapat memperbarui laporan ini</p>
              </div>
            </div>

            {/* Submit */}
            <div className="sticky bottom-0 z-10 border-t border-border bg-muted/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur supports-[backdrop-filter]:bg-muted/85">
              <div className="flex gap-3">
                <button type="button" onClick={handleRequestClose} disabled={isSubmitting} className="flex h-11 flex-1 items-center justify-center rounded-lg border border-border bg-card text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">Batal</button>
                <button type="submit" disabled={isSubmitting} className="flex h-11 flex-[2] items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : submitError ? <RotateCcw className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                  {isSubmitting ? (isEdit ? "Menyimpan perubahan..." : "Mengirim laporan...") : submitError ? "Coba kirim lagi" : (isEdit ? "Simpan Perubahan" : "Kirim Laporan")}
                </button>
              </div>
              <p className="mt-1.5 text-center text-[10px] text-muted-foreground" role="status" aria-live="polite">
                {isSubmitting ? "Menyiapkan data dan lampiran, mohon tunggu." : submitError ? "Data tetap tersimpan di form dan siap dikirim ulang." : "Periksa bagian wajib sebelum mengirim."}
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Sub-modals */}
      {(showVictimModal || editingVictimIndex !== null) && (
        <AddVictimModal
          initial={editingVictimIndex !== null ? victims[editingVictimIndex] : undefined}
          onSave={(v) => { setVictims((previous) => editingVictimIndex === null ? [...previous, v] : previous.map((item, index) => index === editingVictimIndex ? v : item)); setIsDirty(true); setShowVictimModal(false); setEditingVictimIndex(null) }}
          onClose={() => { setShowVictimModal(false); setEditingVictimIndex(null) }}
        />
      )}
      {(showNeedModal || editingNeedIndex !== null) && (
        <AddNeedModal
          initial={editingNeedIndex !== null ? needs[editingNeedIndex] : undefined}
          onSave={(n) => { setNeeds((previous) => editingNeedIndex === null ? [...previous, n] : previous.map((item, index) => index === editingNeedIndex ? n : item)); setIsDirty(true); setShowNeedModal(false); setEditingNeedIndex(null) }}
          onClose={() => { setShowNeedModal(false); setEditingNeedIndex(null) }}
        />
      )}
      {(showFacilityModal || editingFacilityIndex !== null) && <AddFacilityModal initial={editingFacilityIndex !== null ? damagedFacilities[editingFacilityIndex] : undefined} onSave={(item) => { setDamagedFacilities((previous) => editingFacilityIndex === null ? [...previous, item] : previous.map((row, index) => index === editingFacilityIndex ? item : row)); setIsDirty(true); setShowFacilityModal(false); setEditingFacilityIndex(null) }} onClose={() => { setShowFacilityModal(false); setEditingFacilityIndex(null) }} />}
      {(showLivelihoodModal || editingLivelihoodIndex !== null) && <AddLivelihoodModal initial={editingLivelihoodIndex !== null ? impactedLivelihoods[editingLivelihoodIndex] : undefined} onSave={(item) => { setImpactedLivelihoods((previous) => editingLivelihoodIndex === null ? [...previous, item] : previous.map((row, index) => index === editingLivelihoodIndex ? item : row)); setIsDirty(true); setShowLivelihoodModal(false); setEditingLivelihoodIndex(null) }} onClose={() => { setShowLivelihoodModal(false); setEditingLivelihoodIndex(null) }} />}
      {showCloseConfirm && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-foreground/50 p-4" role="dialog" aria-modal="true" aria-labelledby="report-close-title">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-2xl">
            <h3 id="report-close-title" className="text-sm font-bold text-foreground">Buang perubahan laporan?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Isian dan lampiran yang belum dikirim akan hilang jika form ditutup.</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setShowCloseConfirm(false)} className="flex-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-muted">Tetap di sini</button>
              <button type="button" onClick={onClose} className="flex-1 rounded-lg bg-destructive px-3 py-2 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90">Buang perubahan</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
