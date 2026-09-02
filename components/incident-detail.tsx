"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Image from "next/image"
import {
  X,
  MapPin,
  Clock,
  Users,
  Phone,
  Package,
  ChevronRight,
  Droplets,
  Flame,
  Globe,
  Mountain,
  Siren,
  Heart,
  Shield,
  AlertTriangle,
  History,
  Eye,
  ArrowRight,
  Camera,
  Image as ImageIcon,
  FileText,
  RefreshCw,
  Plus,
  Send,
  Loader2,
  ChevronDown,
  Edit3,
} from "lucide-react"
import type {
  Incident,
  Victim,
  Need,
  NeedDistributionHistory,
  IncidentPhoto,
  ActivityLog,
  AuthSession,
  IncidentCategory,
  IncidentStatus,
  SeverityLevel,
  ConditionStatus,
  NeedPriority,
  NeedCategory,
  ActivityLogType,
  Gender,
} from "@/types/entities"
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LABELS,
  CONDITION_STATUS_LABELS,
  GENDER_LABELS,
  NEED_CATEGORY_LABELS,
  NEED_PRIORITY_LABELS,
  ACTIVITY_LOG_TYPE_LABELS,
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  SEVERITY_LEVELS,
  GENDERS,
  CONDITION_STATUSES,
  NEED_CATEGORIES,
  NEED_PRIORITIES,
  UNIT_OPTIONS,
} from "@/types/entities"
import { getVictimService } from "@/api/VictimApi"
import { getNeedService } from "@/api/NeedApi"
import { getPhotoService } from "@/api/PhotoApi"
import { getActivityLogService } from "@/api/ActivityLogApi"
import { getIncidentService } from "@/api/IncidentApi"
import { updateIncidentStatus } from "@/api/IncidentStatusApi"
import { createSubmissionId } from "@/api/IncidentReportApi"
import { EntityFactory } from "@/api/EntityFactory"
import { IncidentImpactSummary } from "@/components/incident-impact-summary"
import { cn } from "@/lib/utils"
import { useModalA11y } from "@/hooks/use-modal-a11y"
import { ProtectedIncidentVideo } from "@/components/protected-incident-video"

// =============================================
// HELPERS
// =============================================
function formatCoordinate(value: unknown): string {
  const normalized = typeof value === "string" && value.trim() === "" ? Number.NaN : Number(value)
  return Number.isFinite(normalized) ? normalized.toFixed(4) : "-"
}

function getSeverityStyle(severity: SeverityLevel) {
  switch (severity) {
    case "high":
      return { bg: "bg-red-500", text: "text-red-600", light: "bg-red-50" }
    case "medium":
      return { bg: "bg-amber-500", text: "text-amber-600", light: "bg-amber-50" }
    case "low":
      return { bg: "bg-emerald-500", text: "text-emerald-600", light: "bg-emerald-50" }
  }
}

function getStatusStyle(status: string) {
  switch (status) {
    case "urgent": return "bg-red-100 text-red-700"
    case "reported": return "bg-red-100 text-red-700"
    case "verified": return "bg-blue-100 text-blue-700"
    case "on_progress": return "bg-amber-100 text-amber-700"
    case "completed": return "bg-emerald-100 text-emerald-700"
    default: return "bg-muted text-muted-foreground"
  }
}

function getTypeIcon(type: IncidentCategory) {
  const iconClass = "h-5 w-5"
  switch (type) {
    case "flood": return <Droplets className={cn(iconClass, "text-blue-500")} />
    case "fire": return <Flame className={cn(iconClass, "text-red-500")} />
    case "earthquake": return <Globe className={cn(iconClass, "text-orange-500")} />
    case "landslide": return <Mountain className={cn(iconClass, "text-amber-700")} />
    case "accident": return <Siren className={cn(iconClass, "text-red-600")} />
    case "medical": return <Heart className={cn(iconClass, "text-pink-500")} />
    default: return <AlertTriangle className={cn(iconClass, "text-muted-foreground")} />
  }
}

function conditionColor(s: ConditionStatus) {
  switch (s) {
    case "deceased": return "bg-red-100 text-red-700"
    case "injured": return "bg-amber-100 text-amber-700"
    case "missing": return "bg-blue-100 text-blue-700"
    case "safe": return "bg-emerald-100 text-emerald-700"
  }
}

function priorityColor(p: NeedPriority) {
  switch (p) {
    case "high": return "bg-red-100 text-red-700"
    case "medium": return "bg-amber-100 text-amber-700"
    case "low": return "bg-emerald-100 text-emerald-700"
  }
}

function needCategoryColor(c: NeedCategory) {
  switch (c) {
    case "food": return "bg-orange-100 text-orange-700"
    case "water": return "bg-blue-100 text-blue-700"
    case "medical": return "bg-pink-100 text-pink-700"
    case "shelter": return "bg-green-100 text-green-700"
    case "logistics": return "bg-indigo-100 text-indigo-700"
    default: return "bg-muted text-muted-foreground"
  }
}

function activityTypeIcon(type: ActivityLogType) {
  const cls = "h-3.5 w-3.5"
  switch (type) {
    case "status_change": return <RefreshCw className={cn(cls, "text-blue-500")} />
    case "incident_update": return <FileText className={cn(cls, "text-cyan-500")} />
    case "victim_update": return <Users className={cn(cls, "text-amber-500")} />
    case "distribution": return <Package className={cn(cls, "text-emerald-500")} />
    case "reception": return <ArrowRight className={cn(cls, "text-indigo-500")} />
    case "note": return <FileText className={cn(cls, "text-muted-foreground")} />
    case "photo_added": return <Camera className={cn(cls, "text-pink-500")} />
  }
}

function activityTypeDotColor(type: ActivityLogType) {
  switch (type) {
    case "status_change": return "border-blue-500"
    case "incident_update": return "border-cyan-500"
    case "victim_update": return "border-amber-500"
    case "distribution": return "border-emerald-500"
    case "reception": return "border-indigo-500"
    case "note": return "border-muted-foreground"
    case "photo_added": return "border-pink-500"
  }
}

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
}

// =============================================
// NEED HISTORY MODAL
// =============================================
function NeedHistoryModal({ need, history, onClose }: { need: Need; history: NeedDistributionHistory[]; onClose: () => void }) {
  const sorted = [...history].sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())
  const dialogRef = useModalA11y<HTMLDivElement>(onClose)
  return (
    <div ref={dialogRef} className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Riwayat ${need.itemName}`}>
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-card shadow-2xl">
        <div className="flex items-center justify-between bg-primary px-4 py-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary-foreground"><History className="h-4 w-4" />Riwayat: {need.itemName}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-primary-foreground/70 hover:text-primary-foreground" aria-label="Tutup"><X className="h-4 w-4" /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {sorted.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Belum ada riwayat perubahan</p>
          ) : (
            <div className="relative ml-3 border-l-2 border-border pl-4">
              {sorted.map((h) => (
                <div key={h.id} className="relative mb-4 last:mb-0">
                  <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-card" />
                  <p className="text-[10px] font-medium text-muted-foreground">{formatShortDate(h.changedAt)}</p>
                  <p className="text-xs font-semibold text-foreground">{h.updatedBy}</p>
                  <div className="mt-1 rounded-lg bg-muted/50 p-2">
                    {h.previousQuantityRequired !== h.newQuantityRequired && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span>Kebutuhan:</span>
                        <span className="font-medium text-foreground">{h.previousQuantityRequired}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span className="font-medium text-foreground">{h.newQuantityRequired}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>Terpenuhi:</span>
                      <span className="font-medium text-foreground">{h.previousQuantityFulfilled}</span>
                      <ArrowRight className="h-3 w-3" />
                      <span className="font-medium text-emerald-600">{h.newQuantityFulfilled}</span>
                    </div>
                    {h.notes && <p className="mt-1 text-[11px] text-muted-foreground">{h.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// =============================================
// PHOTO LIGHTBOX
// =============================================
export function SafeIncidentImage({ photo, alt, sizes, className }: { photo: IncidentPhoto; alt: string; sizes: string; className: string }) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className={cn("flex h-full w-full flex-col items-center justify-center gap-1 bg-muted px-4 text-center text-muted-foreground", className)} role="status">
        <ImageIcon className="h-7 w-7 opacity-50" aria-hidden="true" />
        <span className="text-xs">Foto tidak dapat dimuat.</span>
      </div>
    )
  }

  return (
    <Image
      src={photo.url}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      crossOrigin="anonymous"
      unoptimized
      loader={({ src }) => src}
      onError={() => setHasError(true)}
    />
  )
}

export function PhotoLightbox({ photo, onClose }: { photo: IncidentPhoto; onClose: () => void }) {
  const dialogRef = useModalA11y<HTMLDivElement>(onClose)
  return (
    <div ref={dialogRef} className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Pratinjau media kejadian" onClick={onClose}>
      <div className="relative max-h-[85vh] max-w-2xl overflow-hidden rounded-xl bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-foreground/50 text-card transition-colors hover:bg-foreground/70" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        <div className="relative aspect-video w-[90vw] max-w-2xl">
          {photo.mediaType === "video" ? (
            <ProtectedIncidentVideo photo={photo} className="h-full w-full object-contain" autoPlay />
          ) : (
            <SafeIncidentImage photo={photo} alt={photo.caption || "Foto kejadian"} sizes="90vw" className="object-contain" />
          )}
        </div>
        {(photo.caption || photo.uploadedBy) && (
          <div className="border-t border-border p-3">
            {photo.caption && <p className="text-sm text-foreground">{photo.caption}</p>}
            <p className="text-[11px] text-muted-foreground">
              {photo.uploadedBy} &middot; {formatShortDate(photo.uploadedAt)}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// =============================================
// UPDATE STATUS MODAL
// =============================================
type UpdateType =
  | "status_change"
  | "incident_update"
  | "victim_add"
  | "victim_update"
  | "distribution"
  | "reception"
  | "photo_added"
  | "note"

function UpdateStatusModal({
  incident,
  victims,
  needs,
  onClose,
  onAction,
}: {
  incident: Incident
  victims: Victim[]
  needs: Need[]
  onClose: () => void
  onAction: () => void
}) {
  const [updateType, setUpdateType] = useState<UpdateType>("status_change")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Status change fields
  const [newStatus, setNewStatus] = useState<IncidentStatus>(incident.status)
  const [statusNotes, setStatusNotes] = useState("")
  const [updatedBy, setUpdatedBy] = useState("")

  // Incident information fields
  const [incidentTitle, setIncidentTitle] = useState(incident.title)
  const [incidentCategory, setIncidentCategory] = useState<IncidentCategory>(incident.category)
  const [incidentSeverity, setIncidentSeverity] = useState<SeverityLevel>(incident.severityLevel)
  const [incidentDate, setIncidentDate] = useState(incident.dateOccurred.slice(0, 16))
  const [incidentDescription, setIncidentDescription] = useState(incident.description)
  const [incidentDistrict, setIncidentDistrict] = useState(incident.location.district)
  const [incidentAddress, setIncidentAddress] = useState(incident.location.fullAddress)
  const [incidentLatitude, setIncidentLatitude] = useState(String(incident.location.latitude))
  const [incidentLongitude, setIncidentLongitude] = useState(String(incident.location.longitude))
  const [totalAffected, setTotalAffected] = useState(String(incident.victimsSummary.totalAffected))
  const [totalEvacuated, setTotalEvacuated] = useState(String(incident.victimsSummary.totalEvacuated))
  const [totalInjured, setTotalInjured] = useState(String(incident.victimsSummary.totalInjured))
  const [totalDeceased, setTotalDeceased] = useState(String(incident.victimsSummary.totalDeceased))
  const [incidentUpdateBy, setIncidentUpdateBy] = useState("")
  const [incidentUpdateNotes, setIncidentUpdateNotes] = useState("")

  // Victim add fields
  const [vFullName, setVFullName] = useState("")
  const [vAgeRange, setVAgeRange] = useState("")
  const [vGender, setVGender] = useState<Gender>("male")
  const [vCondition, setVCondition] = useState<ConditionStatus>("safe")
  const [vEvacLoc, setVEvacLoc] = useState("")
  const [vNotes, setVNotes] = useState("")

  // Victim update fields
  const [selectedVictimId, setSelectedVictimId] = useState(victims[0]?.id || "")
  const [vuNewCondition, setVuNewCondition] = useState<ConditionStatus>("safe")
  const [vuEvacLoc, setVuEvacLoc] = useState("")
  const [vuNotes, setVuNotes] = useState("")
  const [vuUpdatedBy, setVuUpdatedBy] = useState("")

  // Distribution fields
  const [distNeedId, setDistNeedId] = useState(needs[0]?.id || "")
  const [distQty, setDistQty] = useState(0)
  const [distLocation, setDistLocation] = useState("")
  const [distRecipientType, setDistRecipientType] = useState("evacuees")
  const [distHandledBy, setDistHandledBy] = useState("")
  const [distNotes, setDistNotes] = useState("")

  // Reception fields
  const [recNeedId, setRecNeedId] = useState(needs[0]?.id || "")
  const [recQty, setRecQty] = useState(0)
  const [recSource, setRecSource] = useState("")
  const [recReceivedBy, setRecReceivedBy] = useState("")
  const [recNotes, setRecNotes] = useState("")

  // Field note fields
  const [noteTitle, setNoteTitle] = useState("")
  const [noteDesc, setNoteDesc] = useState("")
  const [noteBy, setNoteBy] = useState("")

  // Photo upload fields
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoCaption, setPhotoCaption] = useState("")
  const [photoUploadedBy, setPhotoUploadedBy] = useState("")
  const dialogRef = useModalA11y<HTMLDivElement>(onClose)

  const selectedDistNeed = needs.find((n) => n.id === distNeedId)
  const maxDistQty = selectedDistNeed ? selectedDistNeed.quantityRequired - selectedDistNeed.quantityFulfilled : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      if (updateType === "status_change") {
        await updateIncidentStatus(incident.id, newStatus, statusNotes)
        await getActivityLogService().create(EntityFactory.createActivityLog({
          incidentId: incident.id,
          type: "status_change",
            title: `Status Diubah: ${INCIDENT_STATUS_LABELS[newStatus]}`,
          description: statusNotes || `Status diubah dari ${INCIDENT_STATUS_LABELS[incident.status]} ke ${INCIDENT_STATUS_LABELS[newStatus]}.`,
          createdBy: incident.createdBy || "system",
        }))
      } else if (updateType === "incident_update") {
        const updatedIncident: Partial<Incident> = {
          title: incidentTitle,
          category: incidentCategory,
          severityLevel: incidentSeverity,
          dateOccurred: incidentDate ? new Date(incidentDate).toISOString() : incident.dateOccurred,
          description: incidentDescription,
          location: {
            ...incident.location,
            district: incidentDistrict,
            fullAddress: incidentAddress,
            latitude: parseFloat(incidentLatitude) || incident.location.latitude,
            longitude: parseFloat(incidentLongitude) || incident.location.longitude,
          },
          victimsSummary: {
            totalAffected: parseInt(totalAffected) || 0,
            totalEvacuated: parseInt(totalEvacuated) || 0,
            totalInjured: parseInt(totalInjured) || 0,
            totalDeceased: parseInt(totalDeceased) || 0,
          },
        }
        await getIncidentService().update(incident.id, updatedIncident)
        await getActivityLogService().create(EntityFactory.createActivityLog({
          incidentId: incident.id,
          type: "incident_update",
          title: "Informasi Kejadian Diperbarui",
          description: incidentUpdateNotes || `${incident.title} diperbarui menjadi ${incidentTitle}.`,
          createdBy: incidentUpdateBy || updatedBy || "Admin",
        }))
      } else if (updateType === "victim_add") {
        const newVictim = EntityFactory.createVictim({
          incidentId: incident.id,
          fullName: vFullName,
          ageRange: vAgeRange,
          gender: vGender,
          conditionStatus: vCondition,
          evacuationLocation: vEvacLoc,
          notes: vNotes,
        })
        await getVictimService().create(newVictim)
        await getActivityLogService().create(EntityFactory.createActivityLog({
          incidentId: incident.id,
          type: "victim_update",
          referenceId: newVictim.id,
          title: "Korban Baru Ditambahkan",
          description: `${vFullName} ditambahkan dengan kondisi ${CONDITION_STATUS_LABELS[vCondition]}.`,
          createdBy: updatedBy || "Admin",
        }))
      } else if (updateType === "victim_update") {
        const victim = victims.find((v) => v.id === selectedVictimId)
        if (victim) {
          await getVictimService().update(selectedVictimId, { conditionStatus: vuNewCondition, evacuationLocation: vuEvacLoc || victim.evacuationLocation, notes: vuNotes || victim.notes })
          await getActivityLogService().create(EntityFactory.createActivityLog({
            incidentId: incident.id,
            type: "victim_update",
            referenceId: selectedVictimId,
            title: "Kondisi Korban Diperbarui",
            description: `${victim.fullName}: ${CONDITION_STATUS_LABELS[victim.conditionStatus]} -> ${CONDITION_STATUS_LABELS[vuNewCondition]}. ${vuNotes}`,
            createdBy: vuUpdatedBy || "Admin",
          }))
        }
      } else if (updateType === "distribution") {
        if (selectedDistNeed && distQty > 0 && distQty <= maxDistQty) {
          await getNeedService().updateWithHistory(
            distNeedId,
            { quantityFulfilled: selectedDistNeed.quantityFulfilled + distQty },
            distHandledBy || "Admin",
            distNotes || `Distribusi ${distQty} ${selectedDistNeed.unit} ke ${distLocation}`
          )
          await getActivityLogService().create(EntityFactory.createActivityLog({
            incidentId: incident.id,
            type: "distribution",
            referenceId: distNeedId,
            title: "Distribusi Bantuan",
            description: `${distQty} ${selectedDistNeed.unit} ${selectedDistNeed.itemName} didistribusikan ke ${distLocation}. Penerima: ${distRecipientType}. ${distNotes}`,
            createdBy: distHandledBy || "Admin",
          }))
        }
      } else if (updateType === "reception") {
        const recNeed = needs.find((n) => n.id === recNeedId)
        if (recNeed && recQty > 0) {
          await getNeedService().updateWithHistory(
            recNeedId,
            { quantityRequired: recNeed.quantityRequired + recQty },
            recReceivedBy || "Admin",
            recNotes || `Diterima ${recQty} ${recNeed.unit} dari ${recSource}`
          )
          await getActivityLogService().create(EntityFactory.createActivityLog({
            incidentId: incident.id,
            type: "reception",
            referenceId: recNeedId,
            title: "Penerimaan Bantuan",
            description: `${recQty} ${recNeed.unit} ${recNeed.itemName} diterima dari ${recSource}. ${recNotes}`,
            createdBy: recReceivedBy || "Admin",
          }))
        }
      } else if (updateType === "photo_added") {
        if (photoFile) {
          const now = new Date().toISOString()
          const photoInput = {
            id: createSubmissionId("PHT"),
            incidentId: incident.id,
            caption: photoCaption,
            uploadedAt: now,
            uploadedBy: photoUploadedBy || updatedBy || "Admin",
            createdAt: now,
            updatedAt: now,
          }
          const photo = await getPhotoService().createWithFile(photoInput, photoFile)
          await getActivityLogService().create(EntityFactory.createActivityLog({
            incidentId: incident.id,
            type: "photo_added",
            referenceId: photo.id,
            title: "Foto Ditambahkan",
            description: photoCaption || `Foto ${photoFile.name} diunggah.`,
            createdBy: photoUploadedBy || updatedBy || "Admin",
          }))
        }
      } else if (updateType === "note") {
        await getActivityLogService().create(EntityFactory.createActivityLog({
          incidentId: incident.id,
          type: "note",
          title: noteTitle,
          description: noteDesc,
          createdBy: noteBy || "Admin",
        }))
      }
      onAction()
      onClose()
    } catch {
      // silently handle
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateOptions: { value: UpdateType; label: string }[] = [
    { value: "status_change", label: "Ubah Status Kejadian" },
    { value: "incident_update", label: "Update Informasi Kejadian" },
    { value: "victim_add", label: "Tambah Korban Baru" },
    { value: "victim_update", label: "Update Kondisi Korban" },
    { value: "distribution", label: "Distribusi Bantuan" },
    { value: "reception", label: "Penerimaan Bantuan" },
    { value: "photo_added", label: "Upload Foto Kejadian" },
    { value: "note", label: "Catatan Lapangan" },
  ]

  return (
    <div ref={dialogRef} className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="incident-update-title">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-card shadow-2xl">
        <div className="flex items-center justify-between bg-primary px-4 py-3">
          <h3 id="incident-update-title" className="flex items-center gap-2 text-sm font-bold text-primary-foreground">
            <RefreshCw className="h-4 w-4" />
            Update Penanganan
          </h3>
          <button onClick={onClose} className="rounded-md p-1 text-primary-foreground/70 hover:text-primary-foreground" aria-label="Tutup"><X className="h-4 w-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4">
            {/* Update type selector */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">Jenis Update</label>
              <select value={updateType} onChange={(e) => setUpdateType(e.target.value as UpdateType)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                {updateOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {/* CHANGE STATUS */}
            {updateType === "status_change" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Status Baru</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as IncidentStatus)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                    {INCIDENT_STATUSES.map((s) => <option key={s} value={s}>{INCIDENT_STATUS_LABELS[s]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Catatan / Alasan</label>
                  <textarea value={statusNotes} onChange={(e) => setStatusNotes(e.target.value)} rows={2} placeholder="Jelaskan alasan perubahan status..." className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <p className="rounded-md bg-muted/50 px-2 py-1.5 text-[11px] text-muted-foreground">Aktor update diambil dari session aktif dan dicatat oleh server.</p>
              </>
            )}

            {/* UPDATE INCIDENT INFO */}
            {updateType === "incident_update" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Judul Kejadian</label>
                  <input required value={incidentTitle} onChange={(e) => setIncidentTitle(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Jenis</label>
                    <select value={incidentCategory} onChange={(e) => setIncidentCategory(e.target.value as IncidentCategory)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                      {INCIDENT_CATEGORIES.map((category) => <option key={category} value={category}>{INCIDENT_CATEGORY_LABELS[category]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Keparahan</label>
                    <select value={incidentSeverity} onChange={(e) => setIncidentSeverity(e.target.value as SeverityLevel)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                      {SEVERITY_LEVELS.map((severity) => <option key={severity} value={severity}>{SEVERITY_LABELS[severity]}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Tanggal Kejadian</label>
                  <input type="datetime-local" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Deskripsi</label>
                  <textarea required value={incidentDescription} onChange={(e) => setIncidentDescription(e.target.value)} rows={3} className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm leading-relaxed text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Kecamatan</label>
                    <input value={incidentDistrict} onChange={(e) => setIncidentDistrict(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Alamat</label>
                    <input value={incidentAddress} onChange={(e) => setIncidentAddress(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Latitude</label>
                    <input type="number" step="0.000001" value={incidentLatitude} onChange={(e) => setIncidentLatitude(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Longitude</label>
                    <input type="number" step="0.000001" value={incidentLongitude} onChange={(e) => setIncidentLongitude(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Terdampak</label>
                    <input type="number" min={0} value={totalAffected} onChange={(e) => setTotalAffected(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Dievakuasi</label>
                    <input type="number" min={0} value={totalEvacuated} onChange={(e) => setTotalEvacuated(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Luka</label>
                    <input type="number" min={0} value={totalInjured} onChange={(e) => setTotalInjured(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">Meninggal</label>
                    <input type="number" min={0} value={totalDeceased} onChange={(e) => setTotalDeceased(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Catatan Perubahan</label>
                  <input value={incidentUpdateNotes} onChange={(e) => setIncidentUpdateNotes(e.target.value)} placeholder="Catatan perubahan informasi kejadian" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Diperbarui Oleh</label>
                  <input value={incidentUpdateBy} onChange={(e) => setIncidentUpdateBy(e.target.value)} placeholder="Nama petugas" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              </>
            )}

            {/* ADD VICTIM */}
            {updateType === "victim_add" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Nama Lengkap</label>
                  <input required value={vFullName} onChange={(e) => setVFullName(e.target.value)} placeholder="Nama korban" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-semibold text-foreground">Usia</label>
                    <input value={vAgeRange} onChange={(e) => setVAgeRange(e.target.value)} placeholder="cth: 20-30" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-semibold text-foreground">Gender</label>
                    <select value={vGender} onChange={(e) => setVGender(e.target.value as Gender)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                      {GENDERS.map((g) => <option key={g} value={g}>{GENDER_LABELS[g]}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Kondisi</label>
                  <select value={vCondition} onChange={(e) => setVCondition(e.target.value as ConditionStatus)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                    {CONDITION_STATUSES.map((c) => <option key={c} value={c}>{CONDITION_STATUS_LABELS[c]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Lokasi Evakuasi</label>
                  <input value={vEvacLoc} onChange={(e) => setVEvacLoc(e.target.value)} placeholder="cth: Posko Dumai Kota" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Catatan</label>
                  <input value={vNotes} onChange={(e) => setVNotes(e.target.value)} placeholder="Catatan tambahan" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              </>
            )}

            {/* UPDATE VICTIM */}
            {updateType === "victim_update" && (
              <>
                {victims.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada data korban untuk diperbarui.</p>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Pilih Korban</label>
                      <select value={selectedVictimId} onChange={(e) => setSelectedVictimId(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                        {victims.map((v) => <option key={v.id} value={v.id}>{v.fullName} ({CONDITION_STATUS_LABELS[v.conditionStatus]})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Kondisi Baru</label>
                      <select value={vuNewCondition} onChange={(e) => setVuNewCondition(e.target.value as ConditionStatus)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                        {CONDITION_STATUSES.map((c) => <option key={c} value={c}>{CONDITION_STATUS_LABELS[c]}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Lokasi Evakuasi (opsional)</label>
                      <input value={vuEvacLoc} onChange={(e) => setVuEvacLoc(e.target.value)} placeholder="Lokasi evakuasi baru" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Catatan</label>
                      <input value={vuNotes} onChange={(e) => setVuNotes(e.target.value)} placeholder="Catatan" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Diperbarui Oleh</label>
                      <input value={vuUpdatedBy} onChange={(e) => setVuUpdatedBy(e.target.value)} placeholder="Nama petugas" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                  </>
                )}
              </>
            )}

            {/* DISTRIBUTION */}
            {updateType === "distribution" && (
              <>
                {needs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada data kebutuhan.</p>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Pilih Kebutuhan</label>
                      <select value={distNeedId} onChange={(e) => setDistNeedId(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                        {needs.map((n) => <option key={n.id} value={n.id}>{n.itemName} ({n.quantityFulfilled}/{n.quantityRequired} {n.unit})</option>)}
                      </select>
                    </div>
                    {selectedDistNeed && (
                      <div className="rounded-lg bg-muted/50 p-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Sisa yang belum terpenuhi:</span>
                          <span className="font-bold text-foreground">{maxDistQty} {selectedDistNeed.unit}</span>
                        </div>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="mb-1 block text-xs font-semibold text-foreground">Jumlah Distribusi</label>
                        <input type="number" min={1} max={maxDistQty} value={distQty || ""} onChange={(e) => setDistQty(Math.min(parseInt(e.target.value) || 0, maxDistQty))} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                      </div>
                      <div className="flex-1">
                        <label className="mb-1 block text-xs font-semibold text-foreground">Satuan</label>
                        <input readOnly value={selectedDistNeed?.unit || ""} className="h-9 w-full rounded-lg border border-input bg-muted px-3 text-sm text-muted-foreground" />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Lokasi Distribusi</label>
                      <input value={distLocation} onChange={(e) => setDistLocation(e.target.value)} placeholder="cth: Posko Dumai Kota" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Tipe Penerima</label>
                      <select value={distRecipientType} onChange={(e) => setDistRecipientType(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                        <option value="evacuees">Pengungsi</option>
                        <option value="local_residents">Warga Lokal</option>
                        <option value="shelter_post">Posko Bantuan</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Ditangani Oleh</label>
                      <input value={distHandledBy} onChange={(e) => setDistHandledBy(e.target.value)} placeholder="Nama petugas" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Catatan</label>
                      <input value={distNotes} onChange={(e) => setDistNotes(e.target.value)} placeholder="Catatan distribusi" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                  </>
                )}
              </>
            )}

            {/* RECEPTION */}
            {updateType === "reception" && (
              <>
                {needs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada data kebutuhan.</p>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Pilih Kebutuhan</label>
                      <select value={recNeedId} onChange={(e) => setRecNeedId(e.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring">
                        {needs.map((n) => <option key={n.id} value={n.id}>{n.itemName} ({n.quantityRequired} {n.unit})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Jumlah Diterima</label>
                      <input type="number" min={1} value={recQty || ""} onChange={(e) => setRecQty(parseInt(e.target.value) || 0)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Sumber (Donor/Organisasi)</label>
                      <input value={recSource} onChange={(e) => setRecSource(e.target.value)} placeholder="cth: PMI Dumai" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Diterima Oleh</label>
                      <input value={recReceivedBy} onChange={(e) => setRecReceivedBy(e.target.value)} placeholder="Nama penerima" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-foreground">Catatan</label>
                      <input value={recNotes} onChange={(e) => setRecNotes(e.target.value)} placeholder="Catatan penerimaan" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                  </>
                )}
              </>
            )}

            {/* PHOTO UPLOAD */}
            {updateType === "photo_added" && (
              <>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground">File Foto/Video</label>
                  <input
                    required
                    type="file"
                    accept="image/*,video/mp4,video/webm"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary-foreground"
                  />
                </div>
                {photoFile && (
                  <div className="rounded-lg bg-muted/50 p-2 text-xs text-muted-foreground">
                    {photoFile.name} / {(photoFile.size / 1024).toFixed(1)} KB
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Caption</label>
                  <input value={photoCaption} onChange={(e) => setPhotoCaption(e.target.value)} placeholder="Keterangan foto" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Diunggah Oleh</label>
                  <input value={photoUploadedBy} onChange={(e) => setPhotoUploadedBy(e.target.value)} placeholder="Nama petugas" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              </>
            )}

            {/* FIELD NOTE */}
            {updateType === "note" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Judul Catatan</label>
                  <input required value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="cth: Kondisi Lapangan Terkini" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Deskripsi</label>
                  <textarea required value={noteDesc} onChange={(e) => setNoteDesc(e.target.value)} rows={3} placeholder="Deskripsi lengkap catatan lapangan..." className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground">Dicatat Oleh</label>
                  <input value={noteBy} onChange={(e) => setNoteBy(e.target.value)} placeholder="Nama petugas" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              </>
            )}
          </div>

          {/* Submit */}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={onClose} className="flex h-9 flex-1 items-center justify-center rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted">Batal</button>
            <button type="submit" disabled={isSubmitting} className="flex h-9 flex-[2] items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// =============================================
// TABS
// =============================================
type TabId = "overview" | "victims" | "needs" | "photos" | "activity"

// =============================================
// MAIN COMPONENT
// =============================================
interface IncidentDetailProps {
  incident: Incident
  onClose: () => void
  onIncidentUpdate?: () => void
  onEdit?: () => void
  session?: AuthSession | null
}

export default function IncidentDetail({ incident, onClose, onIncidentUpdate, onEdit, session }: IncidentDetailProps) {
  // Permission: admin, creator, or tagged member can edit
  const canEdit = (() => {
    if (!session) return false
    if (session.user.role === "admin") return true
    if (session.user.role === "viewer") return false
    if (incident.createdBy === session.user.id) return true
    if (incident.taggedMemberIds?.includes(session.member?.id || "")) return true
    return false
  })()
  const severity = getSeverityStyle(incident.severityLevel)
  const [activeTab, setActiveTab] = useState<TabId>("overview")
  const [victims, setVictims] = useState<Victim[]>([])
  const [needs, setNeeds] = useState<Need[]>([])
  const [photos, setPhotos] = useState<IncidentPhoto[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [selectedNeedHistory, setSelectedNeedHistory] = useState<{ need: Need; history: NeedDistributionHistory[] } | null>(null)
  const [selectedPhoto, setSelectedPhoto] = useState<IncidentPhoto | null>(null)
  const [fulfillmentPct, setFulfillmentPct] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [showUpdateModal, setShowUpdateModal] = useState(false)

  const loadData = useCallback(async (isActive: () => boolean = () => true) => {
    if (!isActive()) return

    setIsLoading(true)
    try {
      const [v, n, f, p, a] = await Promise.all([
        getVictimService().getByIncidentId(incident.id),
        getNeedService().getByIncidentId(incident.id),
        getNeedService().getFulfillmentByIncident(incident.id),
        getPhotoService().getByIncidentId(incident.id),
        getActivityLogService().getByIncidentId(incident.id),
      ])
      if (!isActive()) return

      setVictims(v)
      setNeeds(n)
      setFulfillmentPct(f.percentage)
      setPhotos(p)
      setActivityLogs(a)
    } catch {
      // silently handle
    } finally {
      if (isActive()) setIsLoading(false)
    }
  }, [incident.id])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadData(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadData])

  const handleViewHistory = async (need: Need) => {
    const history = await getNeedService().getHistoryByNeedId(need.id)
    setSelectedNeedHistory({ need, history })
  }

  const handleUpdateAction = () => {
    loadData()
    onIncidentUpdate?.()
  }

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "overview", label: "Ringkasan" },
    { id: "victims", label: "Korban", count: victims.length },
    { id: "needs", label: "Kebutuhan", count: needs.length },
    { id: "photos", label: "Media", count: photos.length },
    { id: "activity", label: "Aktivitas", count: activityLogs.length },
  ]

  return (
    <>
      <div className="flex h-full min-w-0 w-full flex-col overflow-hidden rounded-none bg-card shadow-lg md:w-[400px] md:rounded-xl" role="dialog" aria-modal="false" aria-labelledby="incident-detail-title">
        {/* Header */}
        <div className={cn("relative px-5 py-4", severity.bg)}>
          <button onClick={onClose} className="absolute right-3 top-3 rounded-lg bg-card/10 p-1.5 text-card transition-colors hover:bg-card/20" aria-label="Tutup detail">
            <X className="h-4 w-4" />
          </button>
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card/15">{getTypeIcon(incident.category)}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-card/80">{incident.id}</p>
              <h2 id="incident-detail-title" className="break-words text-sm font-bold leading-tight text-card">{incident.title}</h2>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", getStatusStyle(incident.status))}>{INCIDENT_STATUS_LABELS[incident.status]}</span>
            <span className="rounded-full bg-card/20 px-2.5 py-0.5 text-[11px] font-semibold text-card">{INCIDENT_CATEGORY_LABELS[incident.category]}</span>
            <span className="rounded-full bg-card/20 px-2.5 py-0.5 text-[11px] font-semibold text-card">{SEVERITY_LABELS[incident.severityLevel]}</span>
          </div>
        </div>

        {/* Summary cards */}
        <div className="flex min-w-0 border-b border-border">
            <div className="flex min-w-0 flex-1 items-center gap-2 border-r border-border p-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100"><Users className="h-3.5 w-3.5 text-blue-600" /></div>
            <div><p className="text-sm font-bold leading-none text-foreground">{victims.length}</p><p className="text-[10px] text-muted-foreground">Korban</p></div>
          </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 border-r border-border p-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100"><Package className="h-3.5 w-3.5 text-amber-600" /></div>
            <div><p className="text-sm font-bold leading-none text-foreground">{needs.length}</p><p className="text-[10px] text-muted-foreground">Kebutuhan</p></div>
          </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 border-r border-border p-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-100"><Camera className="h-3.5 w-3.5 text-pink-600" /></div>
            <div><p className="text-sm font-bold leading-none text-foreground">{photos.length}</p><p className="text-[10px] text-muted-foreground">Media</p></div>
          </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 p-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100"><ChevronRight className="h-3.5 w-3.5 text-emerald-600" /></div>
            <div><p className="text-sm font-bold leading-none text-emerald-600">{fulfillmentPct}%</p><p className="text-[10px] text-muted-foreground">Terpenuhi</p></div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex min-w-0 overflow-x-auto border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "min-w-0 flex-1 px-1 py-2.5 text-[11px] font-medium transition-colors",
                activeTab === tab.id ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px]">{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex h-32 items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === "overview" && (
                <div className="flex flex-col gap-4 p-4">
                  <div>
                    <h3 className="mb-1 text-xs font-semibold text-foreground">Deskripsi</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{incident.description}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="mb-1 flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary" /><span className="text-xs font-semibold text-foreground">Lokasi</span></div>
                    <p className="text-sm text-muted-foreground">{incident.location.fullAddress}</p>
                    <p className="text-[10px] text-muted-foreground/70">{incident.location.district}, {incident.location.city}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">{formatCoordinate(incident.location?.latitude)}, {formatCoordinate(incident.location?.longitude)}</p>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="rounded-lg bg-blue-50 p-2 text-center"><p className="text-lg font-bold text-blue-600">{incident.victimsSummary.totalAffected}</p><p className="text-[10px] text-blue-600/70">Terdampak</p></div>
                    <div className="rounded-lg bg-amber-50 p-2 text-center"><p className="text-lg font-bold text-amber-600">{incident.victimsSummary.totalEvacuated}</p><p className="text-[10px] text-amber-600/70">Mengungsi</p></div>
                    <div className="rounded-lg bg-orange-50 p-2 text-center"><p className="text-lg font-bold text-orange-600">{incident.victimsSummary.totalInjured}</p><p className="text-[10px] text-orange-600/70">Luka</p></div>
                    <div className="rounded-lg bg-red-50 p-2 text-center"><p className="text-lg font-bold text-red-600">{incident.victimsSummary.totalDeceased}</p><p className="text-[10px] text-red-600/70">Meninggal</p></div>
                  </div>
                  <IncidentImpactSummary incident={incident} compact />
                  {/* Fulfillment progress */}
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">Pemenuhan Kebutuhan</span>
                      <span className="font-bold text-emerald-600">{fulfillmentPct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${fulfillmentPct}%` }} />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1 rounded-lg bg-muted/50 p-3">
                      <div className="mb-1 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /><span className="text-xs font-semibold text-foreground">Dilaporkan</span></div>
                      <p className="text-xs text-muted-foreground">{formatDateTime(incident.createdAt)}</p>
                    </div>
                    <div className="flex-1 rounded-lg bg-muted/50 p-3">
                      <div className="mb-1 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-amber-500" /><span className="text-xs font-semibold text-foreground">Diperbarui</span></div>
                      <p className="text-xs text-muted-foreground">{formatDateTime(incident.updatedAt)}</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="mb-1 flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-primary" /><span className="text-xs font-semibold text-foreground">Pelapor</span></div>
                    <div className="flex items-center justify-between">
                      <div><p className="text-sm font-medium text-foreground">{incident.reporterName}</p><p className="font-mono text-xs text-muted-foreground">{incident.reporterCallsign}</p><p className="text-xs text-foreground">{incident.reporterManualPhone || "Telepon belum tercatat"}</p></div>
                      {incident.reporterManualPhone ? <a href={`tel:${incident.reporterManualPhone}`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors hover:bg-primary/20" aria-label="Hubungi pelapor"><Phone className="h-4 w-4" /></a> : <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Phone className="h-4 w-4" /></span>}
                    </div>
                  </div>
                </div>
              )}

              {/* VICTIMS TAB */}
              {activeTab === "victims" && (
                <div className="p-4">
                  {victims.length === 0 ? (
                    <div className="flex flex-col items-center py-10 text-center"><Users className="mb-2 h-8 w-8 text-muted-foreground/40" /><p className="text-sm text-muted-foreground">Belum ada data korban</p></div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {victims.map((v) => (
                        <div key={v.id} className="rounded-lg border border-border p-3">
                          <div className="mb-1.5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", conditionColor(v.conditionStatus))}>{CONDITION_STATUS_LABELS[v.conditionStatus]}</span>
                              <span className="text-xs font-semibold text-foreground">{v.fullName}</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">{v.id}</span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-muted-foreground">
                            <span>{GENDER_LABELS[v.gender]}</span>
                            {v.ageRange && <span>Usia: {v.ageRange}</span>}
                            {v.evacuationLocation && <span>Evak: {v.evacuationLocation}</span>}
                          </div>
                          {v.notes && <p className="mt-1 text-[11px] text-muted-foreground/80">{v.notes}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* NEEDS TAB */}
              {activeTab === "needs" && (
                <div className="p-4">
                  <div className="mb-3 rounded-lg bg-muted/50 p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">Pemenuhan Kebutuhan</span>
                      <span className="font-bold text-emerald-600">{fulfillmentPct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${fulfillmentPct}%` }} />
                    </div>
                  </div>
                  {needs.length === 0 ? (
                    <div className="flex flex-col items-center py-10 text-center"><Package className="mb-2 h-8 w-8 text-muted-foreground/40" /><p className="text-sm text-muted-foreground">Belum ada data kebutuhan</p></div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {needs.map((n) => {
                        const pct = n.quantityRequired > 0 ? Math.round((n.quantityFulfilled / n.quantityRequired) * 100) : 0
                        return (
                          <div key={n.id} className="rounded-lg border border-border p-3">
                            <div className="mb-1.5 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", priorityColor(n.priorityLevel))}>{NEED_PRIORITY_LABELS[n.priorityLevel]}</span>
                                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", needCategoryColor(n.category))}>{NEED_CATEGORY_LABELS[n.category]}</span>
                              </div>
                              <button onClick={() => handleViewHistory(n)} className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10">
                                <Eye className="h-3 w-3" />Riwayat
                              </button>
                            </div>
                            <p className="text-xs font-semibold text-foreground">{n.itemName}</p>
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                <div className={cn("h-full rounded-full transition-all", pct >= 100 ? "bg-emerald-500" : pct > 50 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${Math.min(pct, 100)}%` }} />
                              </div>
                              <span className="text-[11px] font-medium text-foreground">{n.quantityFulfilled}/{n.quantityRequired} {n.unit}</span>
                            </div>
                            {n.notes && <p className="mt-1 text-[10px] text-muted-foreground">{n.notes}</p>}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PHOTOS TAB */}
              {activeTab === "photos" && (
                <div className="p-4">
                  {photos.length === 0 ? (
                    <div className="flex flex-col items-center py-10 text-center"><ImageIcon className="mb-2 h-8 w-8 text-muted-foreground/40" /><p className="text-sm text-muted-foreground">Belum ada foto atau video</p></div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {photos.map((photo) => {
                        const mediaLabel = photo.mediaType === "video" ? "Video kejadian" : "Foto kejadian"

                        return (
                        <div
                          key={photo.id}
                          className="group relative overflow-hidden rounded-lg border border-border transition-shadow hover:shadow-md"
                        >
                          <div className="relative h-28 w-full">
                            {photo.mediaType === "video" ? (
                              <ProtectedIncidentVideo photo={photo} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedPhoto(photo)}
                                className="block h-full w-full cursor-zoom-in text-left"
                                aria-label={`Buka ${photo.caption || mediaLabel} dalam pratinjau`}
                              >
                                <SafeIncidentImage photo={photo} alt={photo.caption || mediaLabel} sizes="(max-width: 640px) 50vw, 200px" className="object-cover transition-transform group-hover:scale-105" />
                              </button>
                            )}
                          </div>
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-2">
                            <p className="text-[10px] font-medium leading-tight text-card">{photo.caption || mediaLabel}</p>
                            <p className="text-[9px] text-card/70">{formatShortDate(photo.uploadedAt)}</p>
                          </div>
                        </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ACTIVITY LOG TAB */}
              {activeTab === "activity" && (
                <div className="p-4">
                  {activityLogs.length === 0 ? (
                    <div className="flex flex-col items-center py-10 text-center"><FileText className="mb-2 h-8 w-8 text-muted-foreground/40" /><p className="text-sm text-muted-foreground">Belum ada aktivitas</p></div>
                  ) : (
                    <div className="relative ml-3 border-l-2 border-border pl-4">
                      {activityLogs.map((log) => (
                        <div key={log.id} className="relative mb-4 last:mb-0">
                          <div className={cn("absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 bg-card", activityTypeDotColor(log.type))} />
                          <div className="mb-0.5 flex items-center gap-1.5">
                            {activityTypeIcon(log.type)}
                            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">{ACTIVITY_LOG_TYPE_LABELS[log.type]}</span>
                          </div>
                          <p className="text-[10px] font-medium text-muted-foreground">{formatShortDate(log.createdAt)}</p>
                          <p className="text-xs font-semibold text-foreground">{log.title}</p>
                          <p className="text-[11px] leading-relaxed text-muted-foreground">{log.description}</p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground/70">oleh {log.createdBy}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-border bg-muted/30 p-3">
          {canEdit ? (
            <div className="flex gap-2">
              {onEdit && <button onClick={onEdit} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-muted"><Edit3 className="h-4 w-4" />Edit Laporan</button>}
              <button onClick={() => setShowUpdateModal(true)} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"><RefreshCw className="h-4 w-4" />Update Penanganan</button>
            </div>
          ) : session ? (
            <p className="text-center text-xs text-muted-foreground">Anda tidak memiliki izin untuk memperbarui kejadian ini.</p>
          ) : (
            <p className="text-center text-xs text-muted-foreground">Silakan login untuk memperbarui laporan.</p>
          )}
        </div>
      </div>

      {/* Modals */}
      {selectedNeedHistory && (
        <NeedHistoryModal need={selectedNeedHistory.need} history={selectedNeedHistory.history} onClose={() => setSelectedNeedHistory(null)} />
      )}
      {selectedPhoto && (
        <PhotoLightbox photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
      )}
      {showUpdateModal && (
        <UpdateStatusModal
          incident={incident}
          victims={victims}
          needs={needs}
          onClose={() => setShowUpdateModal(false)}
          onAction={handleUpdateAction}
        />
      )}
    </>
  )
}
