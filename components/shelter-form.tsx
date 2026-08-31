"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import type { Shelter, ShelterType, ShelterStatus } from "@/types/entities"
import { SHELTER_TYPE_LABELS, SHELTER_STATUS_LABELS, SHELTER_TYPES, SHELTER_STATUSES } from "@/types/entities"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { SearchableMemberSelect } from "@/components/searchable-member-select"
import { useModalA11y } from "@/hooks/use-modal-a11y"
import { X, Save, Trash2 } from "lucide-react"

function asBoolean(value: unknown) {
  if (typeof value === "string") {
    return ["true", "1", "yes", "on"].includes(value.trim().toLowerCase())
  }

  return value === true || (typeof value === "number" && value !== 0)
}

interface ShelterFormProps {
  shelter?: Shelter | null
  onSubmit: (data: Partial<Shelter>) => Promise<void> | void
  onDelete?: (id: string) => Promise<void> | void
  onClose: () => void
  initialCoords?: { lat: number; lng: number } | null
}

export function ShelterForm({ shelter, onSubmit, onDelete, onClose, initialCoords }: ShelterFormProps) {
  const isEditing = !!shelter

  const [name, setName] = useState(shelter?.name || "")
  const [type, setType] = useState<ShelterType>(shelter?.type || "primary")
  const [status, setStatus] = useState<ShelterStatus>(shelter?.status || "active")
  const [description, setDescription] = useState(shelter?.description || "")
  const [fullAddress, setFullAddress] = useState(shelter?.location?.fullAddress || "")
  const [district, setDistrict] = useState(shelter?.location?.district || "")
  const [latitude, setLatitude] = useState(shelter?.location?.latitude || initialCoords?.lat || 1.6667)
  const [longitude, setLongitude] = useState(shelter?.location?.longitude || initialCoords?.lng || 101.45)
  const [capacityTotal, setCapacityTotal] = useState(shelter?.capacity?.total || 0)
  const [capacityOccupied, setCapacityOccupied] = useState(shelter?.capacity?.occupied || 0)
  const [coordinatorMemberId, setCoordinatorMemberId] = useState(shelter?.coordinatorMemberId || "")
  const [coordinatorName, setCoordinatorName] = useState(shelter?.contact?.coordinatorName || "")
  const [coordinatorCallsign, setCoordinatorCallsign] = useState(shelter?.contact?.coordinatorCallsign || "")
  const [phone, setPhone] = useState(shelter?.contact?.phone || "")
  const [alternatePhone, setAlternatePhone] = useState(shelter?.contact?.alternatePhone || "")
  const [activeSince, setActiveSince] = useState(shelter?.activeSince ? shelter.activeSince.slice(0, 16) : "")
  const [closedAt, setClosedAt] = useState(shelter?.closedAt ? shelter.closedAt.slice(0, 16) : "")
  const [notes, setNotes] = useState(shelter?.notes || "")

  const [facilities, setFacilities] = useState({
    hasWater: asBoolean(shelter?.facilities?.hasWater),
    hasElectricity: asBoolean(shelter?.facilities?.hasElectricity),
    hasMedical: asBoolean(shelter?.facilities?.hasMedical),
    hasKitchen: asBoolean(shelter?.facilities?.hasKitchen),
    hasToilet: asBoolean(shelter?.facilities?.hasToilet),
    hasGenerator: asBoolean(shelter?.facilities?.hasGenerator),
    hasRadio: asBoolean(shelter?.facilities?.hasRadio),
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [initialFormSnapshot] = useState(() => JSON.stringify({
    name: shelter?.name || "",
    type: shelter?.type || "primary",
    status: shelter?.status || "active",
    description: shelter?.description || "",
    fullAddress: shelter?.location?.fullAddress || "",
    district: shelter?.location?.district || "",
    latitude: shelter?.location?.latitude ?? initialCoords?.lat ?? 1.6667,
    longitude: shelter?.location?.longitude ?? initialCoords?.lng ?? 101.45,
    capacityTotal: shelter?.capacity?.total ?? 0,
    capacityOccupied: shelter?.capacity?.occupied ?? 0,
    coordinatorMemberId: shelter?.coordinatorMemberId || "",
    coordinatorName: shelter?.contact?.coordinatorName || "",
    coordinatorCallsign: shelter?.contact?.coordinatorCallsign || "",
    phone: shelter?.contact?.phone || "",
    alternatePhone: shelter?.contact?.alternatePhone || "",
    activeSince: shelter?.activeSince ? shelter.activeSince.slice(0, 16) : "",
    closedAt: shelter?.closedAt ? shelter.closedAt.slice(0, 16) : "",
    taggedMemberIds: shelter?.taggedMemberIds || [],
    notes: shelter?.notes || "",
    facilities: {
      hasWater: asBoolean(shelter?.facilities?.hasWater),
      hasElectricity: asBoolean(shelter?.facilities?.hasElectricity),
      hasMedical: asBoolean(shelter?.facilities?.hasMedical),
      hasKitchen: asBoolean(shelter?.facilities?.hasKitchen),
      hasToilet: asBoolean(shelter?.facilities?.hasToilet),
      hasGenerator: asBoolean(shelter?.facilities?.hasGenerator),
      hasRadio: asBoolean(shelter?.facilities?.hasRadio),
    },
  }))
  const formSnapshot = JSON.stringify({
    name,
    type,
    status,
    description,
    fullAddress,
    district,
    latitude,
    longitude,
    capacityTotal,
    capacityOccupied,
    coordinatorMemberId,
    coordinatorName,
    coordinatorCallsign,
    phone,
    alternatePhone,
    activeSince,
    closedAt,
    taggedMemberIds: shelter?.taggedMemberIds || [],
    notes,
    facilities,
  })
  const isDirty = formSnapshot !== initialFormSnapshot

  useEffect(() => {
    if (!initialCoords || shelter) return

    const timer = window.setTimeout(() => {
      setLatitude(initialCoords.lat)
      setLongitude(initialCoords.lng)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [initialCoords, shelter])

  const requestClose = useCallback(() => {
    if (isSubmitting || isDeleting) return
    if (isDirty && !window.confirm("Perubahan belum disimpan. Tutup form dan buang perubahan?")) return
    onClose()
  }, [isDeleting, isDirty, isSubmitting, onClose])

  const validateForm = () => {
    const errors: string[] = []
    if (!name.trim()) errors.push("Nama Posko wajib diisi.")
    if (!fullAddress.trim()) errors.push("Alamat Lengkap wajib diisi.")
    if (!coordinatorName.trim()) errors.push("Nama Koordinator wajib diisi.")
    if (!phone.trim()) errors.push("No. Telp wajib diisi.")
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) errors.push("Latitude harus berada di antara -90 dan 90.")
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) errors.push("Longitude harus berada di antara -180 dan 180.")
    if (capacityTotal < 0) errors.push("Kapasitas Total tidak boleh negatif.")
    if (capacityOccupied < 0 || capacityOccupied > capacityTotal) errors.push("Terisi harus berada di antara 0 dan Kapasitas Total.")
    if (activeSince && closedAt && new Date(closedAt) < new Date(activeSince)) errors.push("Ditutup Pada tidak boleh lebih awal dari Aktif Sejak.")
    return errors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    const errors = validateForm()
    if (errors.length > 0) {
      setFormError(errors.join(" "))
      return
    }

    setFormError(null)
    setIsSubmitting(true)
    const available = Math.max(0, capacityTotal - capacityOccupied)
    try {
      await onSubmit({
        ...(shelter ? { id: shelter.id, createdAt: shelter.createdAt } : {}),
        name,
        type,
        status,
        description,
        location: {
          province: "Riau",
          city: "Dumai",
          district,
          fullAddress,
          latitude,
          longitude,
        },
        capacity: { total: capacityTotal, occupied: capacityOccupied, available },
        facilities,
        coordinatorMemberId: coordinatorMemberId || undefined,
        contact: { coordinatorName, coordinatorCallsign, phone, alternatePhone },
        activeSince: activeSince ? new Date(activeSince).toISOString() : undefined,
        closedAt: closedAt ? new Date(closedAt).toISOString() : undefined,
        taggedMemberIds: shelter?.taggedMemberIds || [],
        notes,
      })
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : "Gagal menyimpan Posko.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const requestDelete = () => {
    if (onDelete && shelter && !isSubmitting && !isDeleting) setDeleteConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!onDelete || !shelter || isDeleting) return

    setFormError(null)
    setIsDeleting(true)
    try {
      await onDelete(shelter.id)
      setDeleteConfirmOpen(false)
    } catch (deleteError) {
      setFormError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus Posko.")
    } finally {
      setIsDeleting(false)
    }
  }

  const deleteDialogRef = useModalA11y<HTMLDivElement>(
    () => setDeleteConfirmOpen(false),
    { enabled: deleteConfirmOpen },
  )

  useEffect(() => {
    const focusFirst = window.setTimeout(() => {
      formRef.current?.querySelector<HTMLElement>("input, select, textarea, button:not([disabled])")?.focus()
    }, 0)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        requestClose()
        return
      }

      if (event.key !== "Tab" || !formRef.current) return
      const focusable = Array.from(formRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])"))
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

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      window.clearTimeout(focusFirst)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [requestClose])

  const facilityItems = [
    { key: "hasWater" as const, label: "Air Bersih" },
    { key: "hasElectricity" as const, label: "Listrik" },
    { key: "hasMedical" as const, label: "Pos Medis" },
    { key: "hasKitchen" as const, label: "Dapur" },
    { key: "hasToilet" as const, label: "MCK" },
    { key: "hasGenerator" as const, label: "Generator" },
    { key: "hasRadio" as const, label: "Radio" },
  ]

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/50 p-4" role="presentation">
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-xl bg-card shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="shelter-form-title">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 id="shelter-form-title" className="text-lg font-bold text-foreground">
            {isEditing ? "Edit Posko" : "Tambah Posko Baru"}
          </h2>
          <button type="button" onClick={requestClose} disabled={isSubmitting || isDeleting} className="rounded-md p-1 hover:bg-muted disabled:opacity-50" aria-label="Tutup form">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 px-6 py-4 overflow-y-scroll">
          <form ref={formRef} id="shelter-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {formError && (
              <div role="alert" aria-live="assertive" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {formError}
              </div>
            )}
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelter-name">Nama Posko *</Label>
              <Input id="shelter-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nama posko" />
            </div>

            {/* Type and Status */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Tipe</Label>
                <Select value={type} onValueChange={(v) => setType(v as ShelterType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SHELTER_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{SHELTER_TYPE_LABELS[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as ShelterStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SHELTER_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{SHELTER_STATUS_LABELS[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelter-desc">Deskripsi</Label>
              <Textarea id="shelter-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Deskripsi posko" />
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelter-address">Alamat Lengkap *</Label>
              <Input id="shelter-address" value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} required placeholder="Alamat lengkap" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelter-district">Kecamatan</Label>
              <Input id="shelter-district" value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Kecamatan" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Latitude</Label>
                <Input type="number" step="any" value={latitude} onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Longitude</Label>
                <Input type="number" step="any" value={longitude} onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)} />
              </div>
            </div>

            {/* Capacity */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Kapasitas Total</Label>
                <Input type="number" min={0} value={capacityTotal} onChange={(e) => setCapacityTotal(parseInt(e.target.value) || 0)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Terisi</Label>
                <Input type="number" min={0} value={capacityOccupied} onChange={(e) => setCapacityOccupied(parseInt(e.target.value) || 0)} />
              </div>
            </div>

            {/* Facilities */}
            <div className="flex flex-col gap-2">
              <Label>Fasilitas</Label>
              <div className="grid grid-cols-2 gap-2">
                {facilityItems.map((item) => (
                  <label key={item.key} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={facilities[item.key]}
                      onCheckedChange={(checked) => setFacilities((prev) => ({ ...prev, [item.key]: !!checked }))}
                    />
                    {item.label}
                  </label>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="flex flex-col gap-1.5">
              <Label>Relasi Koordinator Anggota</Label>
              <SearchableMemberSelect
                value={coordinatorMemberId}
                selected={coordinatorMemberId ? { id: coordinatorMemberId, label: coordinatorName || `Member ${coordinatorMemberId}`, name: coordinatorName, code: coordinatorCallsign, phone } : null}
                placeholder="Cari anggota koordinator..."
                onChange={(option) => {
                  setCoordinatorMemberId(option?.id || "")
                  if (option?.name && !coordinatorName) setCoordinatorName(option.name)
                  if (option?.code && !coordinatorCallsign) setCoordinatorCallsign(option.code)
                  if (option?.phone && !phone) setPhone(option.phone)
                }}
              />
              <p className="text-xs text-muted-foreground">Opsional. Relasi anggota dan kontak manual disimpan terpisah.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Nama Koordinator *</Label>
              <Input value={coordinatorName} onChange={(e) => setCoordinatorName(e.target.value)} required placeholder="Nama koordinator" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Callsign</Label>
                <Input value={coordinatorCallsign} onChange={(e) => setCoordinatorCallsign(e.target.value)} placeholder="RAPI-DM-XX" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>No. Telp *</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="08xx" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>No. Telp Alternatif</Label>
              <Input value={alternatePhone} onChange={(e) => setAlternatePhone(e.target.value)} placeholder="08xx" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Aktif Sejak</Label>
                <Input type="datetime-local" value={activeSince} onChange={(e) => setActiveSince(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Ditutup Pada</Label>
                <Input type="datetime-local" value={closedAt} onChange={(e) => setClosedAt(e.target.value)} />
              </div>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1.5">
              <Label>Catatan</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Catatan tambahan" />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border px-6 py-4">
          <div>
            {isEditing && onDelete && (
              <Button type="button" variant="destructive" size="sm" onClick={requestDelete} disabled={isSubmitting || isDeleting}>
                {isDeleting ? "Menghapus..." : <><Trash2 className="mr-1 h-4 w-4" /> Hapus</>}
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={requestClose} disabled={isSubmitting || isDeleting}>Batal</Button>
            <Button type="submit" form="shelter-form" size="sm" disabled={isSubmitting || isDeleting}>
              <Save className="mr-1 h-4 w-4" /> {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan" : "Tambah"}
            </Button>
          </div>
        </div>
      </div>
      {deleteConfirmOpen && shelter && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-foreground/50 p-4" role="presentation">
          <div ref={deleteDialogRef} role="alertdialog" aria-modal="true" aria-labelledby="shelter-delete-title" aria-describedby="shelter-delete-description" className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl">
            <h2 id="shelter-delete-title" className="text-base font-bold text-foreground">Hapus Posko?</h2>
            <p id="shelter-delete-description" className="mt-2 text-sm text-muted-foreground"><span className="font-semibold text-foreground">{shelter.name}</span> akan dihapus dan tidak dapat dipulihkan.</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteConfirmOpen(false)} disabled={isDeleting}>Batal</Button>
              <Button type="button" variant="destructive" onClick={() => void confirmDelete()} disabled={isDeleting}>{isDeleting ? "Menghapus..." : "Hapus"}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
