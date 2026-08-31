"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import type { EvacuationPoint, EvacuationPointType, EvacuationPointStatus } from "@/types/entities"
import {
  EVACUATION_POINT_TYPE_LABELS,
  EVACUATION_POINT_STATUS_LABELS,
  EVACUATION_POINT_TYPES,
  EVACUATION_POINT_STATUSES,
} from "@/types/entities"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { SearchableMemberSelect } from "@/components/searchable-member-select"
import { useModalA11y } from "@/hooks/use-modal-a11y"
import { X, Save, Trash2, Plus } from "lucide-react"

function asBoolean(value: unknown) {
  if (typeof value === "string") {
    return ["true", "1", "yes", "on"].includes(value.trim().toLowerCase())
  }

  return value === true || (typeof value === "number" && value !== 0)
}

interface EvacuationPointFormProps {
  point?: EvacuationPoint | null
  onSubmit: (data: Partial<EvacuationPoint>) => Promise<void> | void
  onDelete?: (id: string) => Promise<void> | void
  onClose: () => void
  initialCoords?: { lat: number; lng: number } | null
}

export function EvacuationPointForm({ point, onSubmit, onDelete, onClose, initialCoords }: EvacuationPointFormProps) {
  const isEditing = !!point

  const [name, setName] = useState(point?.name || "")
  const [type, setType] = useState<EvacuationPointType>(point?.type || "permanent")
  const [status, setStatus] = useState<EvacuationPointStatus>(point?.status || "operational")
  const [description, setDescription] = useState(point?.description || "")
  const [fullAddress, setFullAddress] = useState(point?.location?.fullAddress || "")
  const [district, setDistrict] = useState(point?.location?.district || "")
  const [latitude, setLatitude] = useState(point?.location?.latitude || initialCoords?.lat || 1.6667)
  const [longitude, setLongitude] = useState(point?.location?.longitude || initialCoords?.lng || 101.45)
  const [estimatedCapacity, setEstimatedCapacity] = useState(point?.capacity?.estimatedCapacity || 0)
  const [currentOccupancy, setCurrentOccupancy] = useState(point?.capacity?.currentOccupancy || 0)
  const [assembly, setAssembly] = useState(asBoolean(point?.assembly))
  const [coordinatorMemberId, setCoordinatorMemberId] = useState(point?.coordinatorMemberId || "")
  const [contactPerson, setContactPerson] = useState(point?.contactPerson || "")
  const [contactCallsign, setContactCallsign] = useState(point?.contactCallsign || "")
  const [contactPhone, setContactPhone] = useState(point?.contactPhone || "")
  const [notes, setNotes] = useState(point?.notes || "")
  const [facilityInput, setFacilityInput] = useState("")
  const [facilitiesList, setFacilitiesList] = useState<string[]>(point?.facilities || [])

  const [accessibility, setAccessibility] = useState({
    vehicleAccess: asBoolean(point?.accessibility?.vehicleAccess),
    wheelchairAccessible: asBoolean(point?.accessibility?.wheelchairAccessible),
    floodProof: asBoolean(point?.accessibility?.floodProof),
    earthquakeResistant: asBoolean(point?.accessibility?.earthquakeResistant),
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [initialFormSnapshot] = useState(() => JSON.stringify({
    name: point?.name || "",
    type: point?.type || "permanent",
    status: point?.status || "operational",
    description: point?.description || "",
    fullAddress: point?.location?.fullAddress || "",
    district: point?.location?.district || "",
    latitude: point?.location?.latitude ?? initialCoords?.lat ?? 1.6667,
    longitude: point?.location?.longitude ?? initialCoords?.lng ?? 101.45,
    estimatedCapacity: point?.capacity?.estimatedCapacity ?? 0,
    currentOccupancy: point?.capacity?.currentOccupancy ?? 0,
    assembly: asBoolean(point?.assembly),
    coordinatorMemberId: point?.coordinatorMemberId || "",
    contactPerson: point?.contactPerson || "",
    contactCallsign: point?.contactCallsign || "",
    contactPhone: point?.contactPhone || "",
    taggedMemberIds: point?.taggedMemberIds || [],
    notes: point?.notes || "",
    facilities: point?.facilities || [],
    accessibility: {
      vehicleAccess: asBoolean(point?.accessibility?.vehicleAccess),
      wheelchairAccessible: asBoolean(point?.accessibility?.wheelchairAccessible),
      floodProof: asBoolean(point?.accessibility?.floodProof),
      earthquakeResistant: asBoolean(point?.accessibility?.earthquakeResistant),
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
    estimatedCapacity,
    currentOccupancy,
    assembly,
    coordinatorMemberId,
    contactPerson,
    contactCallsign,
    contactPhone,
    taggedMemberIds: point?.taggedMemberIds || [],
    notes,
    facilities: facilitiesList,
    accessibility,
  })
  const isDirty = formSnapshot !== initialFormSnapshot

  useEffect(() => {
    if (!initialCoords || point) return

    const timer = window.setTimeout(() => {
      setLatitude(initialCoords.lat)
      setLongitude(initialCoords.lng)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [initialCoords, point])

  const handleAddFacility = () => {
    const trimmed = facilityInput.trim()
    if (trimmed && !facilitiesList.includes(trimmed)) {
      setFacilitiesList((prev) => [...prev, trimmed])
      setFacilityInput("")
    }
  }

  const handleRemoveFacility = (index: number) => {
    setFacilitiesList((prev) => prev.filter((_, i) => i !== index))
  }

  const requestClose = useCallback(() => {
    if (isSubmitting || isDeleting) return
    if (isDirty && !window.confirm("Perubahan belum disimpan. Tutup form dan buang perubahan?")) return
    onClose()
  }, [isDeleting, isDirty, isSubmitting, onClose])

  const validateForm = () => {
    const errors: string[] = []
    if (!name.trim()) errors.push("Nama Titik Evakuasi wajib diisi.")
    if (!fullAddress.trim()) errors.push("Alamat Lengkap wajib diisi.")
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) errors.push("Latitude harus berada di antara -90 dan 90.")
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) errors.push("Longitude harus berada di antara -180 dan 180.")
    if (estimatedCapacity < 0) errors.push("Estimasi Kapasitas tidak boleh negatif.")
    if (currentOccupancy < 0 || currentOccupancy > estimatedCapacity) errors.push("Penghuni Saat Ini harus berada di antara 0 dan Estimasi Kapasitas.")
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
    try {
      await onSubmit({
        ...(point ? { id: point.id, createdAt: point.createdAt } : {}),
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
        capacity: { estimatedCapacity, currentOccupancy },
        accessibility,
        assembly,
        facilities: facilitiesList,
        coordinatorMemberId: coordinatorMemberId || undefined,
        contactPerson,
        contactCallsign,
        contactPhone,
        taggedMemberIds: point?.taggedMemberIds || [],
        notes,
      })
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : "Gagal menyimpan Titik Evakuasi.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const requestDelete = () => {
    if (onDelete && point && !isSubmitting && !isDeleting) setDeleteConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!onDelete || !point || isDeleting) return

    setFormError(null)
    setIsDeleting(true)
    try {
      await onDelete(point.id)
      setDeleteConfirmOpen(false)
    } catch (deleteError) {
      setFormError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus Titik Evakuasi.")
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

  const accessibilityItems = [
    { key: "vehicleAccess" as const, label: "Akses Kendaraan" },
    { key: "wheelchairAccessible" as const, label: "Akses Kursi Roda" },
    { key: "floodProof" as const, label: "Tahan Banjir" },
    { key: "earthquakeResistant" as const, label: "Tahan Gempa" },
  ]

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/50 p-4" role="presentation">
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-xl bg-card shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="evacuation-form-title">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 id="evacuation-form-title" className="text-lg font-bold text-foreground">
            {isEditing ? "Edit Titik Evakuasi" : "Tambah Titik Evakuasi Baru"}
          </h2>
          <button type="button" onClick={requestClose} disabled={isSubmitting || isDeleting} className="rounded-md p-1 hover:bg-muted disabled:opacity-50" aria-label="Tutup form">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 px-6 py-4 overflow-y-scroll">
          <form ref={formRef} id="evacuation-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {formError && (
              <div role="alert" aria-live="assertive" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {formError}
              </div>
            )}
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="evac-name">Nama Titik Evakuasi *</Label>
              <Input id="evac-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nama titik evakuasi" />
            </div>

            {/* Type and Status */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Tipe</Label>
                <Select value={type} onValueChange={(v) => setType(v as EvacuationPointType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EVACUATION_POINT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{EVACUATION_POINT_TYPE_LABELS[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as EvacuationPointStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EVACUATION_POINT_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{EVACUATION_POINT_STATUS_LABELS[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label>Deskripsi</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Deskripsi titik evakuasi" />
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
              <Label>Alamat Lengkap *</Label>
              <Input value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} required placeholder="Alamat lengkap" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Kecamatan</Label>
              <Input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Kecamatan" />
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
                <Label>Estimasi Kapasitas</Label>
                <Input type="number" min={0} value={estimatedCapacity} onChange={(e) => setEstimatedCapacity(parseInt(e.target.value) || 0)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Penghuni Saat Ini</Label>
                <Input type="number" min={0} value={currentOccupancy} onChange={(e) => setCurrentOccupancy(parseInt(e.target.value) || 0)} />
              </div>
            </div>

            {/* Assembly point */}
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={assembly} onCheckedChange={(checked) => setAssembly(!!checked)} />
              Titik Kumpul (Assembly Point)
            </label>

            {/* Accessibility */}
            <div className="flex flex-col gap-2">
              <Label>Aksesibilitas</Label>
              <div className="grid grid-cols-2 gap-2">
                {accessibilityItems.map((item) => (
                  <label key={item.key} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={accessibility[item.key]}
                      onCheckedChange={(checked) => setAccessibility((prev) => ({ ...prev, [item.key]: !!checked }))}
                    />
                    {item.label}
                  </label>
                ))}
              </div>
            </div>

            {/* Facilities */}
            <div className="flex flex-col gap-2">
              <Label>Fasilitas</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={facilityInput}
                  onChange={(e) => setFacilityInput(e.target.value)}
                  placeholder="Tambah fasilitas..."
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddFacility() } }}
                />
                <Button type="button" variant="outline" size="icon" onClick={handleAddFacility}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {facilitiesList.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {facilitiesList.map((f, i) => (
                    <span key={i} className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-foreground">
                      {f}
                      <button type="button" onClick={() => handleRemoveFacility(i)} className="rounded-full p-0.5 hover:bg-accent" aria-label={`Hapus fasilitas ${f}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Contact */}
            <div className="flex flex-col gap-1.5">
              <Label>Relasi Koordinator Anggota</Label>
              <SearchableMemberSelect
                value={coordinatorMemberId}
                selected={coordinatorMemberId ? { id: coordinatorMemberId, label: contactPerson || `Member ${coordinatorMemberId}`, name: contactPerson, code: contactCallsign, phone: contactPhone } : null}
                placeholder="Cari anggota koordinator..."
                onChange={(option) => {
                  setCoordinatorMemberId(option?.id || "")
                  if (option?.name && !contactPerson) setContactPerson(option.name)
                  if (option?.code && !contactCallsign) setContactCallsign(option.code)
                  if (option?.phone && !contactPhone) setContactPhone(option.phone)
                }}
              />
              <p className="text-xs text-muted-foreground">Opsional. Relasi anggota dan kontak manual disimpan terpisah.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Kontak Person</Label>
                <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Nama kontak" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Callsign</Label>
                <Input value={contactCallsign} onChange={(e) => setContactCallsign(e.target.value)} placeholder="RAPI-DM-XX" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>No. Telp</Label>
                <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="08xx" />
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
            <Button type="submit" form="evacuation-form" size="sm" disabled={isSubmitting || isDeleting}>
              <Save className="mr-1 h-4 w-4" /> {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan" : "Tambah"}
            </Button>
          </div>
        </div>
      </div>
      {deleteConfirmOpen && point && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-foreground/50 p-4" role="presentation">
          <div ref={deleteDialogRef} role="alertdialog" aria-modal="true" aria-labelledby="evacuation-delete-title" aria-describedby="evacuation-delete-description" className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl">
            <h2 id="evacuation-delete-title" className="text-base font-bold text-foreground">Hapus Titik Evakuasi?</h2>
            <p id="evacuation-delete-description" className="mt-2 text-sm text-muted-foreground"><span className="font-semibold text-foreground">{point.name}</span> akan dihapus dan tidak dapat dipulihkan.</p>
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
