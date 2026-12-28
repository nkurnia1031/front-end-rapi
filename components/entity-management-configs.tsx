"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowUpRight, Home, MapPin, Navigation2, Shield } from "lucide-react"
import type {
  ActivityLog,
  EvacuationPoint,
  EvacuationPointStatus,
  EvacuationPointType,
  Incident,
  IncidentCategory,
  IncidentStatus,
  IncidentPhoto,
  Need,
  NeedCategory,
  NeedDistributionHistory,
  NeedPriority,
  Shelter,
  ShelterStatus,
  ShelterType,
  SeverityLevel,
  SystemLog,
  Victim,
} from "@/types/entities"
import {
  ACTIVITY_LOG_TYPE_LABELS,
  ACTIVITY_LOG_TYPES,
  CONDITION_STATUS_LABELS,
  CONDITION_STATUSES,
  EVACUATION_POINT_STATUS_LABELS,
  EVACUATION_POINT_STATUSES,
  EVACUATION_POINT_TYPE_LABELS,
  EVACUATION_POINT_TYPES,
  GENDER_LABELS,
  GENDERS,
  INCIDENT_CATEGORIES,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_LABELS,
  NEED_CATEGORIES,
  NEED_CATEGORY_LABELS,
  NEED_PRIORITIES,
  NEED_PRIORITY_LABELS,
  SEVERITY_LABELS,
  SEVERITY_LEVELS,
  SHELTER_STATUS_LABELS,
  SHELTER_STATUSES,
  SHELTER_TYPE_LABELS,
  SHELTER_TYPES,
  UNIT_OPTIONS,
} from "@/types/entities"
import { getActivityLogService } from "@/api/ActivityLogApi"
import { getEvacuationPointService } from "@/api/EvacuationPointApi"
import { EntityFactory } from "@/api/EntityFactory"
import { getIncidentService } from "@/api/IncidentApi"
import { bulkUpdateIncidentStatus } from "@/api/IncidentStatusApi"
import { getLogService } from "@/api/LogApi"
import { getNeedDistributionHistoryService, getNeedService } from "@/api/NeedApi"
import { getPhotoService } from "@/api/PhotoApi"
import { getShelterService } from "@/api/ShelterApi"
import { getVictimService } from "@/api/VictimApi"
import { moveMapMarkersToTrash } from "@/api/MapMarkersTrashApi"
import { createSubmissionId } from "@/api/IncidentReportApi"
import { EntityManagementPage, type EntityFilterConfig, type EntityFormField, type EntityFormState, type EntityMobileRowActions } from "@/components/entity-management-page"
import { IncidentDetailView } from "@/components/incident-detail-view"
import ReportForm from "@/components/report-form"
import { saveIncidentReportForm } from "@/lib/incident-report-form-mutations"
import { incidentLocationFromInput, incidentVictimsSummaryFromInput } from "@/lib/incident-contract"
import { cn } from "@/lib/utils"

const DUMAI_DISTRICTS = [
  "Bukit Kapur",
  "Dumai Barat",
  "Dumai Kota",
  "Dumai Selatan",
  "Dumai Timur",
  "Dumai Utara",
  "Medang Kampai",
  "Sungai Sembilan",
]

function optionsFromRecord<T extends string>(keys: readonly T[], labels: Record<T, string>) {
  return keys.map((value) => ({ value, label: labels[value] }))
}

function asNumber(value: unknown, fallback = 0) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : fallback
}

function asString(value: unknown) {
  return value === null || value === undefined ? "" : String(value)
}

function asBoolean(value: unknown) {
  if (typeof value === "string") {
    return ["true", "1", "yes", "on"].includes(value.trim().toLowerCase())
  }

  return value === true || (typeof value === "number" && value !== 0)
}

function commaText(values?: string[]) {
  return Array.isArray(values) ? values.join(", ") : ""
}

function splitComma(value: unknown) {
  return asString(value).split(",").map((item) => item.trim()).filter(Boolean)
}

function nowIso() {
  return new Date().toISOString()
}

function toLocalDateTime(value?: string) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value.slice(0, 16)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function fromLocalDateTime(value: unknown) {
  const raw = asString(value)
  if (!raw) return nowIso()
  const date = new Date(raw)
  return Number.isNaN(date.getTime()) ? raw : date.toISOString()
}

function formatDateTime(value?: string) {
  if (!value) return "-"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function statusBadge(status: string, label: string) {
  const tone: Record<string, string> = {
    urgent: "bg-red-100 text-red-700",
    reported: "bg-red-100 text-red-700",
    high: "bg-red-100 text-red-700",
    full: "bg-red-100 text-red-700",
    on_progress: "bg-amber-100 text-amber-700",
    medium: "bg-amber-100 text-amber-700",
    under_construction: "bg-amber-100 text-amber-700",
    verified: "bg-blue-100 text-blue-700",
    completed: "bg-emerald-100 text-emerald-700",
    low: "bg-emerald-100 text-emerald-700",
    active: "bg-emerald-100 text-emerald-700",
    operational: "bg-emerald-100 text-emerald-700",
    inactive: "bg-gray-100 text-gray-700",
    closed: "bg-gray-100 text-gray-700",
  }

  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", tone[status] || "bg-muted text-muted-foreground")}>{label}</span>
}

function capacityBar(occupied: number, total: number) {
  const percentage = total > 0 ? Math.round((occupied / total) * 100) : 0
  const color = percentage >= 100 ? "bg-red-500" : percentage >= 85 ? "bg-amber-500" : "bg-emerald-500"

  return (
    <div className="min-w-[150px]">
      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{occupied}/{total}</span>
        <span className="text-muted-foreground">{percentage}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.min(100, percentage)}%` }} />
      </div>
    </div>
  )
}

function JsonCodeViewer({ value }: { value?: string | null }) {
  let rendered = value || "-"

  if (value) {
    try {
      rendered = JSON.stringify(JSON.parse(value), null, 2)
    } catch {
      rendered = value
    }
  }

  return (
    <div className="max-h-[50vh] overflow-auto rounded-lg border border-border bg-muted/40 p-3 sm:col-span-2">
      <code className="block whitespace-pre-wrap break-words font-mono text-xs text-foreground">{rendered}</code>
    </div>
  )
}

const incidentFilters: EntityFilterConfig[] = [
  { key: "status", label: "Semua Status", options: optionsFromRecord(INCIDENT_STATUSES, INCIDENT_STATUS_LABELS) },
  { key: "severityLevel", label: "Semua Level", options: optionsFromRecord(SEVERITY_LEVELS, SEVERITY_LABELS) },
  { key: "category", label: "Semua Jenis", options: optionsFromRecord(INCIDENT_CATEGORIES, INCIDENT_CATEGORY_LABELS) },
  { key: "province", label: "Semua Provinsi", options: [{ value: "Riau", label: "Riau" }] },
  { key: "city", label: "Semua Kota", options: [{ value: "Dumai", label: "Dumai" }] },
  { key: "district", label: "Semua Kecamatan", options: DUMAI_DISTRICTS.map((district) => ({ value: district, label: district })) },
]

const incidentFormFields: EntityFormField[] = [
  { key: "title", label: "Judul", required: true },
  { key: "category", label: "Jenis", type: "select", required: true, options: optionsFromRecord(INCIDENT_CATEGORIES, INCIDENT_CATEGORY_LABELS) },
  { key: "status", label: "Status", type: "select", required: true, options: optionsFromRecord(INCIDENT_STATUSES, INCIDENT_STATUS_LABELS) },
  { key: "severityLevel", label: "Level", type: "select", required: true, options: optionsFromRecord(SEVERITY_LEVELS, SEVERITY_LABELS) },
  { key: "dateOccurred", label: "Waktu Kejadian", type: "datetime-local", required: true },
  {
    key: "reporterMemberId",
    label: "Relasi Pelapor Anggota",
    type: "member-select",
    placeholder: "Cari anggota pelapor...",
    helperText: "Opsional. ID anggota disimpan terpisah dari input pelapor manual.",
    className: "md:col-span-2",
    onMemberSelect: (option, current) => ({
      ...current,
      reporterManualName: asString(current.reporterManualName) || option?.name || "",
      reporterManualCallsign: asString(current.reporterManualCallsign) || option?.code || "",
      reporterManualPhone: asString(current.reporterManualPhone) || option?.phone || "",
    }),
  },
  { key: "reporterManualName", label: "Nama Pelapor Manual", required: true },
  { key: "reporterManualCallsign", label: "Callsign Pelapor Manual" },
  { key: "reporterManualPhone", label: "Telepon Pelapor Manual" },
  { key: "province", label: "Provinsi", type: "select", required: true, options: [{ value: "Riau", label: "Riau" }] },
  { key: "city", label: "Kota", type: "select", required: true, options: [{ value: "Dumai", label: "Dumai" }] },
  { key: "district", label: "Kecamatan", type: "select", options: DUMAI_DISTRICTS.map((district) => ({ value: district, label: district })) },
  { key: "fullAddress", label: "Alamat Lengkap", required: true, className: "md:col-span-2" },
  { key: "latitude", label: "Latitude", type: "number", required: true },
  { key: "longitude", label: "Longitude", type: "number", required: true },
  { key: "totalAffected", label: "Terdampak", type: "number" },
  { key: "totalEvacuated", label: "Mengungsi", type: "number" },
  { key: "totalInjured", label: "Luka", type: "number" },
  { key: "totalDeceased", label: "Meninggal", type: "number" },
  { key: "photoUrl", label: "URL Foto Utama", className: "md:col-span-2" },
  {
    key: "taggedMemberIdsText",
    label: "Tagged Member IDs",
    className: "md:col-span-2",
    helperText: "Pisahkan dengan koma. Anggota yang ditag dapat mengedit data ini. Penghapusan tetap khusus admin.",
  },
  { key: "description", label: "Deskripsi", type: "textarea", className: "md:col-span-2" },
]

function incidentToForm(row?: Incident | null): EntityFormState {
  const enriched = row as Incident & {
    reporterMemberDisplayLabel?: string
    reporterMemberCallsign?: string
    reporterMemberPhone?: string
  } | null | undefined

  return {
    title: row?.title || "",
    category: row?.category || "flood",
    status: row?.status || "reported",
    severityLevel: row?.severityLevel || "medium",
    dateOccurred: toLocalDateTime(row?.dateOccurred),
    reporterMemberId: row?.reporterMemberId || "",
    reporterMemberIdLabel: enriched?.reporterMemberDisplayLabel || "",
    reporterMemberIdCallsign: enriched?.reporterMemberCallsign || "",
    reporterMemberIdPhone: enriched?.reporterMemberPhone || "",
    reporterManualName: row?.reporterManualName || row?.reporterName || "",
    reporterManualCallsign: row?.reporterManualCallsign || row?.reporterCallsign || "",
    reporterManualPhone: row?.reporterManualPhone || "",
    province: row?.location?.province || "Riau",
    city: row?.location?.city || "Dumai",
    district: row?.location?.district || "",
    fullAddress: row?.location?.fullAddress || "",
    latitude: row?.location?.latitude ?? 1.6667,
    longitude: row?.location?.longitude ?? 101.45,
    totalAffected: row?.victimsSummary?.totalAffected ?? 0,
    totalEvacuated: row?.victimsSummary?.totalEvacuated ?? 0,
    totalInjured: row?.victimsSummary?.totalInjured ?? 0,
    totalDeceased: row?.victimsSummary?.totalDeceased ?? 0,
    photoUrl: row?.photoUrl || "",
    taggedMemberIdsText: commaText(row?.taggedMemberIds),
    description: row?.description || "",
  }
}

function incidentPartial(values: EntityFormState, row?: Incident | null): Partial<Incident> {
  return {
    title: asString(values.title).trim(),
    category: values.category as IncidentCategory,
    status: values.status as IncidentStatus,
    severityLevel: values.severityLevel as SeverityLevel,
    dateOccurred: fromLocalDateTime(values.dateOccurred),
    reporterMemberId: asString(values.reporterMemberId).trim() || undefined,
    reporterManualName: asString(values.reporterManualName).trim(),
    reporterManualCallsign: asString(values.reporterManualCallsign).trim(),
    reporterManualPhone: asString(values.reporterManualPhone).trim(),
    reporterName: asString(values.reporterManualName).trim(),
    reporterCallsign: asString(values.reporterManualCallsign).trim(),
    description: asString(values.description).trim(),
    location: incidentLocationFromInput({
      province: asString(values.province).trim() || row?.location?.province || "Riau",
      city: asString(values.city).trim() || row?.location?.city || "Dumai",
      district: asString(values.district).trim(),
      fullAddress: asString(values.fullAddress).trim(),
      latitude: asNumber(values.latitude, row?.location?.latitude || 1.6667),
      longitude: asNumber(values.longitude, row?.location?.longitude || 101.45),
    }),
    victimsSummary: incidentVictimsSummaryFromInput({
      totalAffected: asNumber(values.totalAffected),
      totalEvacuated: asNumber(values.totalEvacuated),
      totalInjured: asNumber(values.totalInjured),
      totalDeceased: asNumber(values.totalDeceased),
    }),
    photoUrl: asString(values.photoUrl).trim(),
    taggedMemberIds: splitComma(values.taggedMemberIdsText),
    updatedAt: nowIso(),
  }
}

function createIncident(values: EntityFormState): Incident {
  const partial = incidentPartial(values)
  return EntityFactory.createIncident({
    title: partial.title || "",
    category: partial.category || "other",
    description: partial.description || "",
    province: partial.location?.province,
    city: partial.location?.city,
    district: partial.location?.district,
    fullAddress: partial.location?.fullAddress || "",
    latitude: partial.location?.latitude || 1.6667,
    longitude: partial.location?.longitude || 101.45,
    dateOccurred: partial.dateOccurred || nowIso(),
    status: partial.status || "reported",
    severityLevel: partial.severityLevel || "medium",
    totalAffected: partial.victimsSummary?.totalAffected || 0,
    totalEvacuated: partial.victimsSummary?.totalEvacuated || 0,
    totalInjured: partial.victimsSummary?.totalInjured || 0,
    totalDeceased: partial.victimsSummary?.totalDeceased || 0,
    reporterCallsign: partial.reporterCallsign || "-",
    reporterName: partial.reporterName || "-",
    reporterMemberId: partial.reporterMemberId,
    reporterManualName: partial.reporterManualName,
    reporterManualCallsign: partial.reporterManualCallsign,
    reporterManualPhone: partial.reporterManualPhone,
    photoUrl: partial.photoUrl,
    taggedMemberIds: partial.taggedMemberIds,
  })
}

type IncidentRelatedKey = "victimsJson" | "needsJson" | "photosJson" | "activityLogsJson"

function readRelatedArray<T>(values: EntityFormState, key: IncidentRelatedKey): T[] {
  try {
    const parsed = JSON.parse(asString(values[key]) || "[]")
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeRelatedArray<T>(setValues: React.Dispatch<React.SetStateAction<EntityFormState>>, key: IncidentRelatedKey, rows: T[]) {
  setValues((current) => ({ ...current, [key]: JSON.stringify(rows) }))
}

function IncidentRelatedFormSections({
  values,
  setValues,
  mode,
  row,
}: {
  values: EntityFormState
  setValues: React.Dispatch<React.SetStateAction<EntityFormState>>
  mode: "create" | "edit"
  row: Incident | null
}) {
  const [loadedIncidentId, setLoadedIncidentId] = useState("")
  const victims = readRelatedArray<Partial<Victim>>(values, "victimsJson")
  const needs = readRelatedArray<Partial<Need>>(values, "needsJson")
  const photos = readRelatedArray<Partial<IncidentPhoto>>(values, "photosJson")
  const activityLogs = readRelatedArray<Partial<ActivityLog>>(values, "activityLogsJson")

  useEffect(() => {
    const incidentId = row?.id
    if (mode !== "edit" || !incidentId || loadedIncidentId === incidentId) return

    let active = true
    const timer = window.setTimeout(() => {
      setLoadedIncidentId(incidentId)
      Promise.all([
        getVictimService().getByIncidentId(incidentId),
        getNeedService().getByIncidentId(incidentId),
        getPhotoService().getByIncidentId(incidentId),
        getActivityLogService().getByIncidentId(incidentId),
      ]).then(([loadedVictims, loadedNeeds, loadedPhotos, loadedLogs]) => {
        if (!active) return

        setValues((current) => ({
          ...current,
          victimsJson: JSON.stringify(loadedVictims),
          needsJson: JSON.stringify(loadedNeeds),
          photosJson: JSON.stringify(loadedPhotos),
          activityLogsJson: JSON.stringify(loadedLogs),
          relatedOriginalIdsJson: JSON.stringify({
            victims: loadedVictims.map((item) => item.id),
            needs: loadedNeeds.map((item) => item.id),
            photos: loadedPhotos.map((item) => item.id),
            activityLogs: loadedLogs.map((item) => item.id),
          }),
        }))
      }).catch(() => {
        if (!active) return

        setValues((current) => ({
          ...current,
          victimsJson: current.victimsJson || "[]",
          needsJson: current.needsJson || "[]",
          photosJson: current.photosJson || "[]",
          activityLogsJson: current.activityLogsJson || "[]",
        }))
      })
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadedIncidentId, mode, row?.id, setValues])

  const updateRow = <T extends Record<string, unknown>>(key: IncidentRelatedKey, rows: T[], index: number, patch: Partial<T>) => {
    writeRelatedArray(setValues, key, rows.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item))
  }

  const removeRow = <T,>(key: IncidentRelatedKey, rows: T[], index: number) => {
    writeRelatedArray(setValues, key, rows.filter((_, itemIndex) => itemIndex !== index))
  }

  return (
    <div className="mt-5 space-y-4 border-t border-border pt-5">
      <div>
        <h3 className="text-sm font-bold text-foreground">Data Terkait Incident</h3>
        <p className="text-xs text-muted-foreground">Sub-entitas dikelola bersama form incident agar tidak tersebar ke halaman management terpisah.</p>
      </div>

      <div className="rounded-lg border border-border p-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-foreground">Korban ({victims.length})</p>
          <button type="button" onClick={() => writeRelatedArray(setValues, "victimsJson", [...victims, { fullName: "", gender: "unknown", conditionStatus: "safe" }])} className="rounded-lg border border-border px-2 py-1 text-xs hover:bg-muted">Tambah Korban</button>
        </div>
        <div className="space-y-2">
          {victims.map((victim, index) => (
            <div key={String(victim.id || index)} className="grid gap-2 rounded-lg bg-muted/30 p-2 md:grid-cols-6">
              <input value={victim.fullName || ""} onChange={(event) => updateRow("victimsJson", victims, index, { fullName: event.target.value })} placeholder="Nama" className="h-8 rounded-md border border-input bg-background px-2 text-xs md:col-span-2" />
              <input value={victim.ageRange || ""} onChange={(event) => updateRow("victimsJson", victims, index, { ageRange: event.target.value })} placeholder="Usia" className="h-8 rounded-md border border-input bg-background px-2 text-xs" />
              <select value={victim.gender || "unknown"} onChange={(event) => updateRow("victimsJson", victims, index, { gender: event.target.value as Victim["gender"] })} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                {GENDERS.map((gender) => <option key={gender} value={gender}>{GENDER_LABELS[gender]}</option>)}
              </select>
              <select value={victim.conditionStatus || "safe"} onChange={(event) => updateRow("victimsJson", victims, index, { conditionStatus: event.target.value as Victim["conditionStatus"] })} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                {CONDITION_STATUSES.map((status) => <option key={status} value={status}>{CONDITION_STATUS_LABELS[status]}</option>)}
              </select>
              <button type="button" onClick={() => removeRow("victimsJson", victims, index)} className="h-8 rounded-md text-xs text-red-600 hover:bg-red-50">Hapus</button>
              <input value={victim.evacuationLocation || ""} onChange={(event) => updateRow("victimsJson", victims, index, { evacuationLocation: event.target.value })} placeholder="Lokasi evakuasi" className="h-8 rounded-md border border-input bg-background px-2 text-xs md:col-span-3" />
              <input value={victim.notes || ""} onChange={(event) => updateRow("victimsJson", victims, index, { notes: event.target.value })} placeholder="Catatan" className="h-8 rounded-md border border-input bg-background px-2 text-xs md:col-span-3" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border p-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-foreground">Kebutuhan ({needs.length})</p>
          <button type="button" onClick={() => writeRelatedArray(setValues, "needsJson", [...needs, { category: "food", itemName: "", quantityRequired: 1, quantityFulfilled: 0, unit: "pcs", priorityLevel: "medium" }])} className="rounded-lg border border-border px-2 py-1 text-xs hover:bg-muted">Tambah Kebutuhan</button>
        </div>
        <div className="space-y-2">
          {needs.map((need, index) => (
            <div key={String(need.id || index)} className="grid gap-2 rounded-lg bg-muted/30 p-2 md:grid-cols-6">
              <select value={need.category || "food"} onChange={(event) => updateRow("needsJson", needs, index, { category: event.target.value as NeedCategory })} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                {NEED_CATEGORIES.map((category) => <option key={category} value={category}>{NEED_CATEGORY_LABELS[category]}</option>)}
              </select>
              <input value={need.itemName || ""} onChange={(event) => updateRow("needsJson", needs, index, { itemName: event.target.value })} placeholder="Barang" className="h-8 rounded-md border border-input bg-background px-2 text-xs md:col-span-2" />
              <input type="number" value={need.quantityRequired || 0} onChange={(event) => updateRow("needsJson", needs, index, { quantityRequired: Number(event.target.value) })} className="h-8 rounded-md border border-input bg-background px-2 text-xs" />
              <input type="number" value={need.quantityFulfilled || 0} onChange={(event) => updateRow("needsJson", needs, index, { quantityFulfilled: Number(event.target.value) })} className="h-8 rounded-md border border-input bg-background px-2 text-xs" />
              <button type="button" onClick={() => removeRow("needsJson", needs, index)} className="h-8 rounded-md text-xs text-red-600 hover:bg-red-50">Hapus</button>
              <select value={need.unit || "pcs"} onChange={(event) => updateRow("needsJson", needs, index, { unit: event.target.value })} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                {UNIT_OPTIONS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
              </select>
              <select value={need.priorityLevel || "medium"} onChange={(event) => updateRow("needsJson", needs, index, { priorityLevel: event.target.value as NeedPriority })} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                {NEED_PRIORITIES.map((priority) => <option key={priority} value={priority}>{NEED_PRIORITY_LABELS[priority]}</option>)}
              </select>
              <input value={need.notes || ""} onChange={(event) => updateRow("needsJson", needs, index, { notes: event.target.value })} placeholder="Catatan" className="h-8 rounded-md border border-input bg-background px-2 text-xs md:col-span-4" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border p-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-foreground">Foto ({photos.length})</p>
          <button type="button" onClick={() => writeRelatedArray(setValues, "photosJson", [...photos, { url: "", caption: "" }])} className="rounded-lg border border-border px-2 py-1 text-xs hover:bg-muted">Tambah Foto URL</button>
        </div>
        <div className="space-y-2">
          {photos.map((photo, index) => (
            <div key={String(photo.id || index)} className="grid gap-2 rounded-lg bg-muted/30 p-2 md:grid-cols-[1fr_1fr_auto]">
              <input value={photo.url || ""} onChange={(event) => updateRow("photosJson", photos, index, { url: event.target.value })} placeholder="URL foto" className="h-8 rounded-md border border-input bg-background px-2 text-xs" />
              <input value={photo.caption || ""} onChange={(event) => updateRow("photosJson", photos, index, { caption: event.target.value })} placeholder="Caption" className="h-8 rounded-md border border-input bg-background px-2 text-xs" />
              <button type="button" onClick={() => removeRow("photosJson", photos, index)} className="h-8 rounded-md px-2 text-xs text-red-600 hover:bg-red-50">Hapus</button>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">Upload file tetap tersedia di Dashboard; management form ini menyimpan URL foto.</p>
      </div>

      <div className="rounded-lg border border-border p-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-foreground">Activity Logs ({activityLogs.length})</p>
          <button type="button" onClick={() => writeRelatedArray(setValues, "activityLogsJson", [...activityLogs, { type: "note", title: "", description: "" }])} className="rounded-lg border border-border px-2 py-1 text-xs hover:bg-muted">Tambah Log</button>
        </div>
        <div className="space-y-2">
          {activityLogs.map((log, index) => (
            <div key={String(log.id || index)} className="grid gap-2 rounded-lg bg-muted/30 p-2 md:grid-cols-[180px_1fr_auto]">
              <select value={log.type || "note"} onChange={(event) => updateRow("activityLogsJson", activityLogs, index, { type: event.target.value as ActivityLog["type"] })} className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                {ACTIVITY_LOG_TYPES.map((type) => <option key={type} value={type}>{ACTIVITY_LOG_TYPE_LABELS[type]}</option>)}
              </select>
              <input value={log.title || ""} onChange={(event) => updateRow("activityLogsJson", activityLogs, index, { title: event.target.value })} placeholder="Judul log" className="h-8 rounded-md border border-input bg-background px-2 text-xs" />
              <button type="button" onClick={() => removeRow("activityLogsJson", activityLogs, index)} className="h-8 rounded-md px-2 text-xs text-red-600 hover:bg-red-50">Hapus</button>
              <input value={log.description || ""} onChange={(event) => updateRow("activityLogsJson", activityLogs, index, { description: event.target.value })} placeholder="Deskripsi" className="h-8 rounded-md border border-input bg-background px-2 text-xs md:col-span-3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

async function syncIncidentRelatedData(incident: Incident, values: EntityFormState, previousRow?: Incident) {
  const actor = incident.createdBy || incident.reporterMemberId || incident.reporterManualName || incident.reporterName || "system"
  const victims = readRelatedArray<Partial<Victim>>(values, "victimsJson")
  const needs = readRelatedArray<Partial<Need>>(values, "needsJson")
  const photos = readRelatedArray<Partial<IncidentPhoto>>(values, "photosJson")
  const activityLogs = readRelatedArray<Partial<ActivityLog>>(values, "activityLogsJson")
  const originals = (() => {
    try {
      return JSON.parse(asString(values.relatedOriginalIdsJson) || "{}") as Record<string, string[]>
    } catch {
      return {}
    }
  })()

  const deleteMissing = async <T extends { id?: string }>(service: { delete?: (id: string) => Promise<boolean> }, originalIds: string[] = [], currentRows: T[]) => {
    if (!previousRow || !service.delete) return
    const currentIds = new Set(currentRows.map((item) => item.id).filter(Boolean) as string[])
    for (const id of originalIds) {
      if (!currentIds.has(id)) await service.delete(id)
    }
  }

  await deleteMissing(getVictimService(), originals.victims, victims)
  for (const victim of victims) {
    const payload: Partial<Victim> = {
      incidentId: incident.id,
      fullName: victim.fullName || "",
      groupedIdentifier: victim.groupedIdentifier || "",
      ageRange: victim.ageRange || "",
      gender: victim.gender || "unknown",
      conditionStatus: victim.conditionStatus || "safe",
      evacuationLocation: victim.evacuationLocation || "",
      notes: victim.notes || "",
      createdBy: victim.createdBy || actor,
    }
    if (victim.id && previousRow) {
      await getVictimService().update(victim.id, payload)
    } else if (payload.fullName) {
      await getVictimService().create(EntityFactory.createVictim(payload as Victim))
    }
  }

  await deleteMissing(getNeedService(), originals.needs, needs)
  for (const need of needs) {
    const payload: Partial<Need> = {
      incidentId: incident.id,
      category: need.category || "food",
      itemName: need.itemName || "",
      quantityRequired: Number(need.quantityRequired || 0),
      quantityFulfilled: Number(need.quantityFulfilled || 0),
      unit: need.unit || "pcs",
      priorityLevel: need.priorityLevel || "medium",
      notes: need.notes || "",
      createdBy: need.createdBy || actor,
    }
    if (need.id && previousRow) {
      await getNeedService().update(need.id, payload)
    } else if (payload.itemName) {
      await getNeedService().create(EntityFactory.createNeed(payload as Need))
    }
  }

  await deleteMissing(getPhotoService(), originals.photos, photos)
  let primaryPhotoUrl = incident.photoUrl || ""
  for (const photo of photos) {
    const payload: Partial<IncidentPhoto> = {
      incidentId: incident.id,
      url: photo.url || "",
      caption: photo.caption || "",
      uploadedAt: photo.uploadedAt || nowIso(),
      uploadedBy: photo.uploadedBy || actor,
    }
    if (photo.id && previousRow) {
      await getPhotoService().update(photo.id, payload)
    } else if (payload.url) {
      const createdPhoto = await getPhotoService().create(EntityFactory.createPhoto(payload as IncidentPhoto))
      if (!primaryPhotoUrl) primaryPhotoUrl = createdPhoto.url
    }
  }
  if (primaryPhotoUrl && primaryPhotoUrl !== incident.photoUrl) {
    await getIncidentService().update(incident.id, { photoUrl: primaryPhotoUrl })
  }

  await deleteMissing(getActivityLogService(), originals.activityLogs, activityLogs)
  for (const log of activityLogs) {
    const payload: Partial<ActivityLog> = {
      incidentId: incident.id,
      type: log.type || "note",
      referenceId: log.referenceId || "",
      title: log.title || "",
      description: log.description || "",
      createdBy: log.createdBy || actor,
    }
    if (log.id && previousRow) {
      await getActivityLogService().update(log.id, payload)
    } else if (payload.title) {
      await getActivityLogService().create(EntityFactory.createActivityLog(payload as ActivityLog))
    }
  }
}

export function IncidentsManagement() {
  return (
    <EntityManagementPage<Incident>
      title="Kejadian"
      description="Manajemen kejadian dengan pagination server-side, filter status, level, dan jenis kejadian."
      service={getIncidentService()}
      renderMobileRow={(row, actions) => (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link href={`/dashboard/incidents/${row.id}`} className="line-clamp-2 break-words text-sm font-bold text-foreground hover:text-primary hover:underline">
                {row.title}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">{row.id} / {INCIDENT_CATEGORY_LABELS[row.category]}</p>
            </div>
            <Link href={`/dashboard/incidents/${row.id}`} aria-label={`Buka detail ${row.title}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-primary hover:bg-muted">
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="line-clamp-2">{row.location?.fullAddress || "Alamat belum tercatat"}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {statusBadge(row.status, INCIDENT_STATUS_LABELS[row.status])}
            {statusBadge(row.severityLevel, SEVERITY_LABELS[row.severityLevel])}
            <span className="text-xs text-muted-foreground">{formatDateTime(row.dateOccurred)}</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {row.victimsSummary?.totalAffected || 0} terdampak, {row.victimsSummary?.totalInjured || 0} luka, {row.victimsSummary?.totalDeceased || 0} meninggal
          </p>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
            <button type="button" onClick={actions.openDetail} className="h-8 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted">Detail</button>
            {actions.canMutate && <button type="button" onClick={actions.openEdit} className="h-8 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted">Perbarui</button>}
            {actions.canDelete && <button type="button" onClick={() => void actions.deleteRow()} className="h-8 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50">Hapus</button>}
          </div>
        </>
      )}
      columns={[
        {
          key: "incident",
          label: "Kejadian",
          render: (row) => (
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-foreground">{row.title}</p>
                <Link href={`/dashboard/incidents/${row.id}`} className="text-primary hover:underline" title="Buka detail penuh">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <p className="text-xs text-muted-foreground">{row.id} - {INCIDENT_CATEGORY_LABELS[row.category]}</p>
            </div>
          ),
        },
        {
          key: "location",
          label: "Lokasi",
          render: (row) => (
            <div className="max-w-[260px]">
              <p className="text-sm text-foreground">{row.location?.district || "-"}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{row.location?.fullAddress || "-"}</p>
            </div>
          ),
        },
        { key: "date", label: "Waktu", render: (row) => <span className="text-xs text-muted-foreground">{formatDateTime(row.dateOccurred)}</span> },
        { key: "status", label: "Status", render: (row) => statusBadge(row.status, INCIDENT_STATUS_LABELS[row.status]) },
        { key: "severity", label: "Level", render: (row) => statusBadge(row.severityLevel, SEVERITY_LABELS[row.severityLevel]) },
        {
          key: "victims",
          label: "Korban",
          render: (row) => (
            <span className="text-xs text-muted-foreground">
              {row.victimsSummary?.totalAffected || 0} terdampak, {row.victimsSummary?.totalInjured || 0} luka
            </span>
          ),
        },
      ]}
      filters={incidentFilters}
      storageKey="rapi.management.incidents"
      sortBy="createdAt"
      sortWith="DESC"
      searchPlaceholder="Cari judul, pelapor, deskripsi..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.title}
      renderCustomForm={({ mode, row, session, onClose, onSubmitted }) => session ? (
        <ReportForm
          session={session}
          initialIncident={mode === "edit" ? row : null}
          onClose={onClose}
          onSubmit={async (data) => {
            await saveIncidentReportForm(data, session)
            await onSubmitted()
          }}
        />
      ) : null}
      createLabel="Buat Kejadian"
      updateLabel="Perbarui Kejadian"
      canDelete
      adminOnlyDelete
      enableBulkDelete
      bulkDeleteRecords={(ids) => moveMapMarkersToTrash("incidents", ids).then((result) => result.affected)}
      bulkStatusOptions={[
        { value: "completed", label: INCIDENT_STATUS_LABELS.completed },
        { value: "on_progress", label: INCIDENT_STATUS_LABELS.on_progress },
        { value: "verified", label: INCIDENT_STATUS_LABELS.verified },
        { value: "urgent", label: INCIDENT_STATUS_LABELS.urgent },
        { value: "reported", label: INCIDENT_STATUS_LABELS.reported },
      ]}
      bulkUpdateStatus={(ids, status) =>
        bulkUpdateIncidentStatus(ids, status as IncidentStatus).then((result) => result.affected)
      }
      renderDetail={(row, _onClose, onUpdated) => <IncidentDetailView incident={row} onUpdated={onUpdated} />}
    />
  )
}

const shelterFilters: EntityFilterConfig[] = [
  { key: "status", label: "Semua Status", options: optionsFromRecord(SHELTER_STATUSES, SHELTER_STATUS_LABELS) },
  { key: "type", label: "Semua Tipe", options: optionsFromRecord(SHELTER_TYPES, SHELTER_TYPE_LABELS) },
]

const shelterFormFields: EntityFormField[] = [
  { key: "name", label: "Nama Posko", required: true },
  { key: "type", label: "Tipe", type: "select", required: true, options: optionsFromRecord(SHELTER_TYPES, SHELTER_TYPE_LABELS) },
  { key: "status", label: "Status", type: "select", required: true, options: optionsFromRecord(SHELTER_STATUSES, SHELTER_STATUS_LABELS) },
  { key: "district", label: "Kecamatan" },
  { key: "fullAddress", label: "Alamat Lengkap", required: true, className: "md:col-span-2" },
  { key: "latitude", label: "Latitude", type: "number", required: true },
  { key: "longitude", label: "Longitude", type: "number", required: true },
  { key: "capacityTotal", label: "Kapasitas Total", type: "number" },
  { key: "capacityOccupied", label: "Terisi", type: "number" },
  {
    key: "coordinatorMemberId",
    label: "Relasi Koordinator Anggota",
    type: "member-select",
    placeholder: "Cari anggota koordinator...",
    helperText: "Opsional. ID anggota koordinator disimpan terpisah dari kontak manual.",
    className: "md:col-span-2",
    onMemberSelect: (option, current) => ({
      ...current,
      coordinatorName: asString(current.coordinatorName) || option?.name || "",
      coordinatorCallsign: asString(current.coordinatorCallsign) || option?.code || "",
      phone: asString(current.phone) || option?.phone || "",
    }),
  },
  { key: "coordinatorName", label: "Koordinator Manual", required: true },
  { key: "coordinatorCallsign", label: "Callsign Koordinator Manual" },
  { key: "phone", label: "Telepon", required: true },
  { key: "alternatePhone", label: "Telepon Alternatif" },
  { key: "activeSince", label: "Aktif Sejak", type: "datetime-local" },
  { key: "closedAt", label: "Ditutup Pada", type: "datetime-local" },
  {
    key: "taggedMemberIdsText",
    label: "Tagged Member IDs",
    className: "md:col-span-2",
    helperText: "Pisahkan dengan koma. Anggota yang ditag dapat edit/hapus posko ini.",
  },
  { key: "hasWater", label: "Air Bersih", type: "checkbox" },
  { key: "hasElectricity", label: "Listrik", type: "checkbox" },
  { key: "hasMedical", label: "Medis", type: "checkbox" },
  { key: "hasKitchen", label: "Dapur", type: "checkbox" },
  { key: "hasToilet", label: "MCK", type: "checkbox" },
  { key: "hasGenerator", label: "Generator", type: "checkbox" },
  { key: "hasRadio", label: "Radio", type: "checkbox" },
  { key: "description", label: "Deskripsi", type: "textarea", className: "md:col-span-2" },
  { key: "notes", label: "Catatan", type: "textarea", className: "md:col-span-2" },
]

function shelterToForm(row?: Shelter | null): EntityFormState {
  const enriched = row as Shelter & {
    coordinatorMemberDisplayLabel?: string
    coordinatorMemberCallsign?: string
    coordinatorMemberPhone?: string
  } | null | undefined

  return {
    name: row?.name || "",
    type: row?.type || "primary",
    status: row?.status || "active",
    district: row?.location?.district || "",
    fullAddress: row?.location?.fullAddress || "",
    latitude: row?.location?.latitude ?? 1.6667,
    longitude: row?.location?.longitude ?? 101.45,
    capacityTotal: row?.capacity?.total ?? 0,
    capacityOccupied: row?.capacity?.occupied ?? 0,
    coordinatorMemberId: row?.coordinatorMemberId || "",
    coordinatorMemberIdLabel: enriched?.coordinatorMemberDisplayLabel || "",
    coordinatorMemberIdCallsign: enriched?.coordinatorMemberCallsign || "",
    coordinatorMemberIdPhone: enriched?.coordinatorMemberPhone || "",
    coordinatorName: row?.contact?.coordinatorName || "",
    coordinatorCallsign: row?.contact?.coordinatorCallsign || "",
    phone: row?.contact?.phone || "",
    alternatePhone: row?.contact?.alternatePhone || "",
    activeSince: toLocalDateTime(row?.activeSince),
    closedAt: toLocalDateTime(row?.closedAt),
    taggedMemberIdsText: commaText(row?.taggedMemberIds),
    hasWater: asBoolean(row?.facilities?.hasWater),
    hasElectricity: asBoolean(row?.facilities?.hasElectricity),
    hasMedical: asBoolean(row?.facilities?.hasMedical),
    hasKitchen: asBoolean(row?.facilities?.hasKitchen),
    hasToilet: asBoolean(row?.facilities?.hasToilet),
    hasGenerator: asBoolean(row?.facilities?.hasGenerator),
    hasRadio: asBoolean(row?.facilities?.hasRadio),
    description: row?.description || "",
    notes: row?.notes || "",
  }
}

function shelterPartial(values: EntityFormState, row?: Shelter | null): Partial<Shelter> {
  const total = asNumber(values.capacityTotal)
  const occupied = asNumber(values.capacityOccupied)

  return {
    name: asString(values.name).trim(),
    type: values.type as ShelterType,
    status: values.status as ShelterStatus,
    description: asString(values.description).trim(),
    location: {
      province: row?.location?.province || "Riau",
      city: row?.location?.city || "Dumai",
      district: asString(values.district).trim(),
      fullAddress: asString(values.fullAddress).trim(),
      latitude: asNumber(values.latitude, row?.location?.latitude || 1.6667),
      longitude: asNumber(values.longitude, row?.location?.longitude || 101.45),
    },
    capacity: {
      total,
      occupied,
      available: Math.max(0, total - occupied),
    },
    coordinatorMemberId: asString(values.coordinatorMemberId).trim() || undefined,
    facilities: {
      hasWater: Boolean(values.hasWater),
      hasElectricity: Boolean(values.hasElectricity),
      hasMedical: Boolean(values.hasMedical),
      hasKitchen: Boolean(values.hasKitchen),
      hasToilet: Boolean(values.hasToilet),
      hasGenerator: Boolean(values.hasGenerator),
      hasRadio: Boolean(values.hasRadio),
    },
    contact: {
      coordinatorName: asString(values.coordinatorName).trim(),
      coordinatorCallsign: asString(values.coordinatorCallsign).trim(),
      phone: asString(values.phone).trim(),
      alternatePhone: asString(values.alternatePhone).trim(),
    },
    activeSince: asString(values.activeSince) ? fromLocalDateTime(values.activeSince) : undefined,
    closedAt: asString(values.closedAt) ? fromLocalDateTime(values.closedAt) : undefined,
    taggedMemberIds: splitComma(values.taggedMemberIdsText),
    notes: asString(values.notes).trim(),
    updatedAt: nowIso(),
  }
}

function createShelter(values: EntityFormState): Shelter {
  return EntityFactory.createShelter(shelterPartial(values))
}

function ShelterDetail({ row }: { row: Shelter }) {
  const enriched = row as Shelter & {
    coordinatorMemberDisplayLabel?: string
    coordinatorMemberCallsign?: string
  }

  return (
    <div className="h-full overflow-y-auto p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Home className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold text-foreground">{row.name}</h2>
          <p className="text-sm text-muted-foreground">{row.location?.fullAddress || "-"}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-3">{statusBadge(row.status, SHELTER_STATUS_LABELS[row.status])}</div>
        <div className="rounded-lg border border-border p-3">{statusBadge(row.type, SHELTER_TYPE_LABELS[row.type])}</div>
        <div className="rounded-lg border border-border p-3 sm:col-span-2">{capacityBar(row.capacity?.occupied || 0, row.capacity?.total || 0)}</div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">Relasi Koordinator Anggota</p>
          <p className="text-sm font-semibold text-foreground">{enriched.coordinatorMemberDisplayLabel || row.coordinatorMemberId || "-"}</p>
          <p className="text-xs text-muted-foreground">{enriched.coordinatorMemberCallsign || "-"}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">Kontak Manual</p>
          <p className="text-sm font-semibold text-foreground">{row.contact?.coordinatorName || "-"}</p>
          <p className="text-xs text-muted-foreground">{[row.contact?.phone, row.contact?.alternatePhone].filter(Boolean).join(" / ") || "-"}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">Fasilitas</p>
          <p className="text-sm text-foreground">
            {Object.entries(row.facilities || {}).filter(([, enabled]) => asBoolean(enabled)).map(([key]) => key.replace(/^has/, "")).join(", ") || "-"}
          </p>
        </div>
      </div>
    </div>
  )
}

function ShelterMobileRow({ row, actions }: { row: Shelter; actions: EntityMobileRowActions }) {
  const enriched = row as Shelter & { coordinatorMemberDisplayLabel?: string }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.id} · {SHELTER_TYPE_LABELS[row.type]}</p>
        </div>
        {statusBadge(row.status, SHELTER_STATUS_LABELS[row.status])}
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Lokasi</p>
          <p className="text-foreground">{row.location?.district || "-"}</p>
          <p className="text-xs text-muted-foreground">{row.location?.fullAddress || "-"}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Kapasitas</p>
          {capacityBar(row.capacity?.occupied || 0, row.capacity?.total || 0)}
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs text-muted-foreground">Kontak</p>
          <p className="text-sm text-foreground">{enriched.coordinatorMemberDisplayLabel || row.coordinatorMemberId || "Relasi anggota -"}</p>
          <p className="text-xs text-muted-foreground">{row.contact?.coordinatorName || "-"} / {row.contact?.phone || "-"}</p>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
        <button type="button" onClick={actions.openDetail} className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted">Detail</button>
        {actions.canMutate && <button type="button" onClick={actions.openEdit} className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted">Perbarui</button>}
        {actions.canDelete && <button type="button" onClick={() => void actions.deleteRow()} className="h-8 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50">Hapus</button>}
      </div>
    </div>
  )
}

export function SheltersManagement() {
  return (
    <EntityManagementPage<Shelter>
      title="Posko"
      description="Manajemen posko, kapasitas, fasilitas, dan kontak koordinator."
      service={getShelterService()}
      columns={[
        { key: "name", label: "Posko", render: (row) => <div><p className="font-semibold text-foreground">{row.name}</p><p className="text-xs text-muted-foreground">{row.id} - {SHELTER_TYPE_LABELS[row.type]}</p></div> },
        { key: "location", label: "Lokasi", render: (row) => <div className="max-w-[260px]"><p className="text-sm text-foreground">{row.location?.district || "-"}</p><p className="line-clamp-2 text-xs text-muted-foreground">{row.location?.fullAddress || "-"}</p></div> },
        { key: "status", label: "Status", render: (row) => statusBadge(row.status, SHELTER_STATUS_LABELS[row.status]) },
        { key: "capacity", label: "Kapasitas", render: (row) => capacityBar(row.capacity?.occupied || 0, row.capacity?.total || 0) },
        {
          key: "contact",
          label: "Kontak",
          render: (row) => {
            const enriched = row as Shelter & { coordinatorMemberDisplayLabel?: string }

            return (
              <span className="text-xs text-muted-foreground">
                {enriched.coordinatorMemberDisplayLabel || row.coordinatorMemberId || "Relasi anggota -"}
                <br />
                {row.contact?.coordinatorName || "-"} / {row.contact?.phone || "-"}
              </span>
            )
          },
        },
      ]}
      filters={shelterFilters}
      formFields={shelterFormFields}
      storageKey="rapi.management.shelters"
      searchPlaceholder="Cari nama, lokasi, koordinator, catatan..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.name}
      toFormValues={shelterToForm}
      fromFormValues={shelterPartial}
      createEntity={createShelter}
      createLabel="Tambah Posko"
      updateLabel="Perbarui Posko"
      canDelete
      adminOnlyDelete
      enableBulkDelete
      bulkDeleteRecords={(ids) => moveMapMarkersToTrash("shelters", ids).then((result) => result.affected)}
      renderMobileRow={(row, actions) => <ShelterMobileRow row={row} actions={actions} />}
      renderDetail={(row) => <ShelterDetail row={row} />}
    />
  )
}

const evacuationFilters: EntityFilterConfig[] = [
  { key: "status", label: "Semua Status", options: optionsFromRecord(EVACUATION_POINT_STATUSES, EVACUATION_POINT_STATUS_LABELS) },
  { key: "type", label: "Semua Tipe", options: optionsFromRecord(EVACUATION_POINT_TYPES, EVACUATION_POINT_TYPE_LABELS) },
]

const evacuationFormFields: EntityFormField[] = [
  { key: "name", label: "Nama Titik", required: true },
  { key: "type", label: "Tipe", type: "select", required: true, options: optionsFromRecord(EVACUATION_POINT_TYPES, EVACUATION_POINT_TYPE_LABELS) },
  { key: "status", label: "Status", type: "select", required: true, options: optionsFromRecord(EVACUATION_POINT_STATUSES, EVACUATION_POINT_STATUS_LABELS) },
  { key: "district", label: "Kecamatan" },
  { key: "fullAddress", label: "Alamat Lengkap", required: true, className: "md:col-span-2" },
  { key: "latitude", label: "Latitude", type: "number", required: true },
  { key: "longitude", label: "Longitude", type: "number", required: true },
  { key: "estimatedCapacity", label: "Estimasi Kapasitas", type: "number" },
  { key: "currentOccupancy", label: "Penghuni Saat Ini", type: "number" },
  {
    key: "coordinatorMemberId",
    label: "Relasi Koordinator Anggota",
    type: "member-select",
    placeholder: "Cari anggota koordinator...",
    helperText: "Opsional. ID anggota koordinator disimpan terpisah dari kontak manual.",
    className: "md:col-span-2",
    onMemberSelect: (option, current) => ({
      ...current,
      contactPerson: asString(current.contactPerson) || option?.name || "",
      contactCallsign: asString(current.contactCallsign) || option?.code || "",
      contactPhone: asString(current.contactPhone) || option?.phone || "",
    }),
  },
  { key: "assembly", label: "Titik Kumpul", type: "checkbox" },
  { key: "vehicleAccess", label: "Akses Kendaraan", type: "checkbox" },
  { key: "wheelchairAccessible", label: "Akses Kursi Roda", type: "checkbox" },
  { key: "floodProof", label: "Tahan Banjir", type: "checkbox" },
  { key: "earthquakeResistant", label: "Tahan Gempa", type: "checkbox" },
  { key: "facilities", label: "Fasilitas (pisahkan dengan koma)", className: "md:col-span-2" },
  { key: "contactPerson", label: "Kontak Manual" },
  { key: "contactCallsign", label: "Callsign Kontak Manual" },
  { key: "contactPhone", label: "Telepon" },
  {
    key: "taggedMemberIdsText",
    label: "Tagged Member IDs",
    className: "md:col-span-2",
    helperText: "Pisahkan dengan koma. Anggota yang ditag dapat edit/hapus titik ini.",
  },
  { key: "description", label: "Deskripsi", type: "textarea", className: "md:col-span-2" },
  { key: "notes", label: "Catatan", type: "textarea", className: "md:col-span-2" },
]

function evacuationToForm(row?: EvacuationPoint | null): EntityFormState {
  const enriched = row as EvacuationPoint & {
    coordinatorMemberDisplayLabel?: string
    coordinatorMemberCallsign?: string
    coordinatorMemberPhone?: string
  } | null | undefined

  return {
    name: row?.name || "",
    type: row?.type || "permanent",
    status: row?.status || "operational",
    district: row?.location?.district || "",
    fullAddress: row?.location?.fullAddress || "",
    latitude: row?.location?.latitude ?? 1.6667,
    longitude: row?.location?.longitude ?? 101.45,
    estimatedCapacity: row?.capacity?.estimatedCapacity ?? 0,
    currentOccupancy: row?.capacity?.currentOccupancy ?? 0,
    coordinatorMemberId: row?.coordinatorMemberId || "",
    coordinatorMemberIdLabel: enriched?.coordinatorMemberDisplayLabel || "",
    coordinatorMemberIdCallsign: enriched?.coordinatorMemberCallsign || "",
    coordinatorMemberIdPhone: enriched?.coordinatorMemberPhone || "",
    assembly: asBoolean(row?.assembly),
    vehicleAccess: asBoolean(row?.accessibility?.vehicleAccess),
    wheelchairAccessible: asBoolean(row?.accessibility?.wheelchairAccessible),
    floodProof: asBoolean(row?.accessibility?.floodProof),
    earthquakeResistant: asBoolean(row?.accessibility?.earthquakeResistant),
    facilities: row?.facilities?.join(", ") || "",
    contactPerson: row?.contactPerson || "",
    contactCallsign: row?.contactCallsign || "",
    contactPhone: row?.contactPhone || "",
    taggedMemberIdsText: commaText(row?.taggedMemberIds),
    description: row?.description || "",
    notes: row?.notes || "",
  }
}

function evacuationPartial(values: EntityFormState, row?: EvacuationPoint | null): Partial<EvacuationPoint> {
  return {
    name: asString(values.name).trim(),
    type: values.type as EvacuationPointType,
    status: values.status as EvacuationPointStatus,
    description: asString(values.description).trim(),
    location: {
      province: row?.location?.province || "Riau",
      city: row?.location?.city || "Dumai",
      district: asString(values.district).trim(),
      fullAddress: asString(values.fullAddress).trim(),
      latitude: asNumber(values.latitude, row?.location?.latitude || 1.6667),
      longitude: asNumber(values.longitude, row?.location?.longitude || 101.45),
    },
    capacity: {
      estimatedCapacity: asNumber(values.estimatedCapacity),
      currentOccupancy: asNumber(values.currentOccupancy),
    },
    accessibility: {
      vehicleAccess: Boolean(values.vehicleAccess),
      wheelchairAccessible: Boolean(values.wheelchairAccessible),
      floodProof: Boolean(values.floodProof),
      earthquakeResistant: Boolean(values.earthquakeResistant),
    },
    assembly: Boolean(values.assembly),
    facilities: asString(values.facilities).split(",").map((item) => item.trim()).filter(Boolean),
    coordinatorMemberId: asString(values.coordinatorMemberId).trim() || undefined,
    contactPerson: asString(values.contactPerson).trim(),
    contactCallsign: asString(values.contactCallsign).trim(),
    contactPhone: asString(values.contactPhone).trim(),
    taggedMemberIds: splitComma(values.taggedMemberIdsText),
    notes: asString(values.notes).trim(),
    updatedAt: nowIso(),
  }
}

function createEvacuationPoint(values: EntityFormState): EvacuationPoint {
  return EntityFactory.createEvacuationPoint(evacuationPartial(values))
}

function EvacuationDetail({ row }: { row: EvacuationPoint }) {
  const enriched = row as EvacuationPoint & {
    coordinatorMemberDisplayLabel?: string
    coordinatorMemberCallsign?: string
  }

  return (
    <div className="h-full overflow-y-auto p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Navigation2 className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold text-foreground">{row.name}</h2>
          <p className="text-sm text-muted-foreground">{row.location?.fullAddress || "-"}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-3">{statusBadge(row.status, EVACUATION_POINT_STATUS_LABELS[row.status])}</div>
        <div className="rounded-lg border border-border p-3">{statusBadge(row.type, EVACUATION_POINT_TYPE_LABELS[row.type])}</div>
        <div className="rounded-lg border border-border p-3 sm:col-span-2">{capacityBar(row.capacity?.currentOccupancy || 0, row.capacity?.estimatedCapacity || 0)}</div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">Relasi Koordinator Anggota</p>
          <p className="text-sm font-semibold text-foreground">{enriched.coordinatorMemberDisplayLabel || row.coordinatorMemberId || "-"}</p>
          <p className="text-xs text-muted-foreground">{enriched.coordinatorMemberCallsign || "-"}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">Kontak Manual</p>
          <p className="text-sm font-semibold text-foreground">{row.contactPerson || "-"}</p>
          <p className="text-xs text-muted-foreground">{[row.contactCallsign, row.contactPhone].filter(Boolean).join(" / ") || "-"}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">Fasilitas</p>
          <p className="text-sm text-foreground">{row.facilities?.join(", ") || "-"}</p>
        </div>
      </div>
    </div>
  )
}

function EvacuationMobileRow({ row, actions }: { row: EvacuationPoint; actions: EntityMobileRowActions }) {
  const enriched = row as EvacuationPoint & { coordinatorMemberDisplayLabel?: string }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.id} · {EVACUATION_POINT_TYPE_LABELS[row.type]}</p>
        </div>
        {statusBadge(row.status, EVACUATION_POINT_STATUS_LABELS[row.status])}
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Lokasi</p>
          <p className="text-foreground">{row.location?.district || "-"}</p>
          <p className="text-xs text-muted-foreground">{row.location?.fullAddress || "-"}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Kapasitas</p>
          {capacityBar(row.capacity?.currentOccupancy || 0, row.capacity?.estimatedCapacity || 0)}
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs text-muted-foreground">Kontak</p>
          <p className="text-sm text-foreground">{enriched.coordinatorMemberDisplayLabel || row.coordinatorMemberId || "Relasi anggota -"}</p>
          <p className="text-xs text-muted-foreground">{row.contactPerson || "-"} / {row.contactPhone || "-"}</p>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
        <button type="button" onClick={actions.openDetail} className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted">Detail</button>
        {actions.canMutate && <button type="button" onClick={actions.openEdit} className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted">Perbarui</button>}
        {actions.canDelete && <button type="button" onClick={() => void actions.deleteRow()} className="h-8 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50">Hapus</button>}
      </div>
    </div>
  )
}

export function EvacuationPointsManagement() {
  return (
    <EntityManagementPage<EvacuationPoint>
      title="Titik Evakuasi"
      description="Manajemen titik evakuasi, status operasional, aksesibilitas, dan kapasitas."
      service={getEvacuationPointService()}
      columns={[
        { key: "name", label: "Titik Evakuasi", render: (row) => <div><p className="font-semibold text-foreground">{row.name}</p><p className="text-xs text-muted-foreground">{row.id} - {EVACUATION_POINT_TYPE_LABELS[row.type]}</p></div> },
        { key: "location", label: "Lokasi", render: (row) => <div className="max-w-[260px]"><p className="text-sm text-foreground">{row.location?.district || "-"}</p><p className="line-clamp-2 text-xs text-muted-foreground">{row.location?.fullAddress || "-"}</p></div> },
        { key: "status", label: "Status", render: (row) => statusBadge(row.status, EVACUATION_POINT_STATUS_LABELS[row.status]) },
        { key: "capacity", label: "Kapasitas", render: (row) => capacityBar(row.capacity?.currentOccupancy || 0, row.capacity?.estimatedCapacity || 0) },
        {
          key: "contact",
          label: "Kontak",
          render: (row) => {
            const enriched = row as EvacuationPoint & { coordinatorMemberDisplayLabel?: string }

            return (
              <span className="text-xs text-muted-foreground">
                {enriched.coordinatorMemberDisplayLabel || row.coordinatorMemberId || "Relasi anggota -"}
                <br />
                {row.contactPerson || "-"} / {row.contactPhone || "-"}
              </span>
            )
          },
        },
      ]}
      filters={evacuationFilters}
      formFields={evacuationFormFields}
      storageKey="rapi.management.evacuation-points"
      searchPlaceholder="Cari nama, lokasi, kontak, fasilitas..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.name}
      toFormValues={evacuationToForm}
      fromFormValues={evacuationPartial}
      createEntity={createEvacuationPoint}
      createLabel="Tambah Titik Evakuasi"
      updateLabel="Perbarui Titik Evakuasi"
      canDelete
      adminOnlyDelete
      enableBulkDelete
      bulkDeleteRecords={(ids) => moveMapMarkersToTrash("evacuation_points", ids).then((result) => result.affected)}
      renderMobileRow={(row, actions) => <EvacuationMobileRow row={row} actions={actions} />}
      renderDetail={(row) => <EvacuationDetail row={row} />}
    />
  )
}

const activityLogFilters: EntityFilterConfig[] = [
  { key: "type", label: "Semua Tipe", options: optionsFromRecord(ACTIVITY_LOG_TYPES, ACTIVITY_LOG_TYPE_LABELS) },
]

const activityLogFormFields: EntityFormField[] = [
  { key: "incidentId", label: "Incident ID", required: true },
  { key: "type", label: "Tipe", type: "select", required: true, options: optionsFromRecord(ACTIVITY_LOG_TYPES, ACTIVITY_LOG_TYPE_LABELS) },
  { key: "referenceId", label: "Reference ID" },
  { key: "title", label: "Judul", required: true },
  { key: "createdBy", label: "Dibuat Oleh", required: true },
  { key: "description", label: "Deskripsi", type: "textarea", className: "md:col-span-2" },
]

function activityLogToForm(row?: ActivityLog | null): EntityFormState {
  return {
    incidentId: row?.incidentId || "",
    type: row?.type || "note",
    referenceId: row?.referenceId || "",
    title: row?.title || "",
    createdBy: row?.createdBy || "",
    description: row?.description || "",
  }
}

function activityLogPartial(values: EntityFormState): Partial<ActivityLog> {
  return {
    incidentId: asString(values.incidentId).trim(),
    type: values.type as ActivityLog["type"],
    referenceId: asString(values.referenceId).trim(),
    title: asString(values.title).trim(),
    description: asString(values.description).trim(),
    createdBy: asString(values.createdBy).trim(),
    updatedAt: nowIso(),
  }
}

function createActivityLog(values: EntityFormState): ActivityLog {
  return EntityFactory.createActivityLog({
    incidentId: asString(values.incidentId).trim(),
    type: values.type as ActivityLog["type"],
    referenceId: asString(values.referenceId).trim(),
    title: asString(values.title).trim(),
    description: asString(values.description).trim(),
    createdBy: asString(values.createdBy).trim(),
  })
}

export function ActivityLogsManagement() {
  return (
    <EntityManagementPage<ActivityLog>
      title="Activity Logs"
      description="Catatan aktivitas per incident untuk monitoring lapangan dan tindak lanjut."
      service={getActivityLogService()}
      columns={[
        { key: "incident", label: "Incident", render: (row) => <span className="font-mono text-xs text-muted-foreground">{row.incidentId}</span> },
        { key: "type", label: "Tipe", render: (row) => statusBadge(row.type, ACTIVITY_LOG_TYPE_LABELS[row.type]) },
        { key: "title", label: "Judul", render: (row) => <span className="font-semibold text-foreground">{row.title}</span> },
        { key: "actor", label: "Aktor", render: (row) => <span className="text-xs text-muted-foreground">{row.createdBy || "-"}</span> },
        { key: "created", label: "Waktu", render: (row) => <span className="text-xs text-muted-foreground">{formatDateTime(row.createdAt)}</span> },
      ]}
      filters={activityLogFilters}
      formFields={activityLogFormFields}
      storageKey="rapi.management.activity-logs"
      searchPlaceholder="Cari incident, judul, deskripsi, aktor..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.title}
      toFormValues={activityLogToForm}
      fromFormValues={activityLogPartial}
      createEntity={createActivityLog}
      createLabel="Create Activity Log"
      updateLabel="Update Activity Log"
      canDelete
    />
  )
}

const needFilters: EntityFilterConfig[] = [
  { key: "category", label: "Semua Kategori", options: optionsFromRecord(NEED_CATEGORIES, NEED_CATEGORY_LABELS) },
  { key: "priorityLevel", label: "Semua Prioritas", options: optionsFromRecord(NEED_PRIORITIES, NEED_PRIORITY_LABELS) },
]

const needFormFields: EntityFormField[] = [
  { key: "incidentId", label: "Incident ID", required: true },
  { key: "category", label: "Kategori", type: "select", required: true, options: optionsFromRecord(NEED_CATEGORIES, NEED_CATEGORY_LABELS) },
  { key: "priorityLevel", label: "Prioritas", type: "select", required: true, options: optionsFromRecord(NEED_PRIORITIES, NEED_PRIORITY_LABELS) },
  { key: "itemName", label: "Nama Barang", required: true },
  { key: "quantityRequired", label: "Jumlah Dibutuhkan", type: "number", required: true },
  { key: "quantityFulfilled", label: "Jumlah Terpenuhi", type: "number" },
  { key: "unit", label: "Satuan", type: "select", required: true, options: UNIT_OPTIONS.map((unit) => ({ value: unit, label: unit })) },
  { key: "createdBy", label: "Dibuat Oleh" },
  { key: "notes", label: "Catatan", type: "textarea", className: "md:col-span-2" },
]

function needToForm(row?: Need | null): EntityFormState {
  return {
    incidentId: row?.incidentId || "",
    category: row?.category || "food",
    priorityLevel: row?.priorityLevel || "medium",
    itemName: row?.itemName || "",
    quantityRequired: row?.quantityRequired ?? 0,
    quantityFulfilled: row?.quantityFulfilled ?? 0,
    unit: row?.unit || "pcs",
    createdBy: row?.createdBy || "",
    notes: row?.notes || "",
  }
}

function needPartial(values: EntityFormState): Partial<Need> {
  return {
    incidentId: asString(values.incidentId).trim(),
    category: values.category as NeedCategory,
    itemName: asString(values.itemName).trim(),
    quantityRequired: asNumber(values.quantityRequired),
    quantityFulfilled: asNumber(values.quantityFulfilled),
    unit: asString(values.unit).trim(),
    priorityLevel: values.priorityLevel as NeedPriority,
    createdBy: asString(values.createdBy).trim(),
    notes: asString(values.notes).trim(),
    updatedAt: nowIso(),
  }
}

function createNeed(values: EntityFormState): Need {
  return EntityFactory.createNeed(needPartial(values) as Need)
}

export function NeedsManagement() {
  return (
    <EntityManagementPage<Need>
      title="Needs"
      description="Manajemen kebutuhan bantuan lintas incident dan progres pemenuhannya."
      service={getNeedService()}
      columns={[
        { key: "incident", label: "Incident", render: (row) => <span className="font-mono text-xs text-muted-foreground">{row.incidentId}</span> },
        { key: "item", label: "Kebutuhan", render: (row) => <div><p className="font-semibold text-foreground">{row.itemName}</p><p className="text-xs text-muted-foreground">{NEED_CATEGORY_LABELS[row.category]}</p></div> },
        { key: "priority", label: "Prioritas", render: (row) => statusBadge(row.priorityLevel, NEED_PRIORITY_LABELS[row.priorityLevel]) },
        { key: "progress", label: "Progress", render: (row) => <span className="text-xs text-muted-foreground">{row.quantityFulfilled}/{row.quantityRequired} {row.unit}</span> },
      ]}
      filters={needFilters}
      formFields={needFormFields}
      storageKey="rapi.management.needs"
      searchPlaceholder="Cari incident, barang, catatan..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.itemName}
      toFormValues={needToForm}
      fromFormValues={needPartial}
      createEntity={createNeed}
      createLabel="Create Need"
      updateLabel="Update Need"
      canDelete
    />
  )
}

const victimFilters: EntityFilterConfig[] = [
  { key: "conditionStatus", label: "Semua Kondisi", options: optionsFromRecord(CONDITION_STATUSES, CONDITION_STATUS_LABELS) },
  { key: "gender", label: "Semua Gender", options: optionsFromRecord(GENDERS, GENDER_LABELS) },
]

const victimFormFields: EntityFormField[] = [
  { key: "incidentId", label: "Incident ID", required: true },
  { key: "fullName", label: "Nama Lengkap", required: true },
  { key: "groupedIdentifier", label: "Identifier Grup/Keluarga" },
  { key: "ageRange", label: "Rentang Usia" },
  { key: "gender", label: "Gender", type: "select", required: true, options: optionsFromRecord(GENDERS, GENDER_LABELS) },
  { key: "conditionStatus", label: "Kondisi", type: "select", required: true, options: optionsFromRecord(CONDITION_STATUSES, CONDITION_STATUS_LABELS) },
  { key: "evacuationLocation", label: "Lokasi Evakuasi" },
  { key: "createdBy", label: "Dibuat Oleh" },
  { key: "notes", label: "Catatan", type: "textarea", className: "md:col-span-2" },
]

function victimToForm(row?: Victim | null): EntityFormState {
  return {
    incidentId: row?.incidentId || "",
    fullName: row?.fullName || "",
    groupedIdentifier: row?.groupedIdentifier || "",
    ageRange: row?.ageRange || "",
    gender: row?.gender || "unknown",
    conditionStatus: row?.conditionStatus || "safe",
    evacuationLocation: row?.evacuationLocation || "",
    createdBy: row?.createdBy || "",
    notes: row?.notes || "",
  }
}

function victimPartial(values: EntityFormState): Partial<Victim> {
  return {
    incidentId: asString(values.incidentId).trim(),
    fullName: asString(values.fullName).trim(),
    groupedIdentifier: asString(values.groupedIdentifier).trim(),
    ageRange: asString(values.ageRange).trim(),
    gender: values.gender as Victim["gender"],
    conditionStatus: values.conditionStatus as Victim["conditionStatus"],
    evacuationLocation: asString(values.evacuationLocation).trim(),
    createdBy: asString(values.createdBy).trim(),
    notes: asString(values.notes).trim(),
    updatedAt: nowIso(),
  }
}

function createVictim(values: EntityFormState): Victim {
  return EntityFactory.createVictim(victimPartial(values) as Victim)
}

export function VictimsManagement() {
  return (
    <EntityManagementPage<Victim>
      title="Victims"
      description="Manajemen korban per incident untuk prioritas evakuasi dan tindak lanjut."
      service={getVictimService()}
      columns={[
        { key: "incident", label: "Incident", render: (row) => <span className="font-mono text-xs text-muted-foreground">{row.incidentId}</span> },
        { key: "name", label: "Korban", render: (row) => <div><p className="font-semibold text-foreground">{row.fullName}</p><p className="text-xs text-muted-foreground">{row.ageRange || "-"}</p></div> },
        { key: "condition", label: "Kondisi", render: (row) => statusBadge(row.conditionStatus, CONDITION_STATUS_LABELS[row.conditionStatus]) },
        { key: "evacuation", label: "Evakuasi", render: (row) => <span className="text-xs text-muted-foreground">{row.evacuationLocation || "-"}</span> },
      ]}
      filters={victimFilters}
      formFields={victimFormFields}
      storageKey="rapi.management.victims"
      searchPlaceholder="Cari incident, nama korban, lokasi evakuasi..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.fullName}
      toFormValues={victimToForm}
      fromFormValues={victimPartial}
      createEntity={createVictim}
      createLabel="Create Victim"
      updateLabel="Update Victim"
      canDelete
    />
  )
}

const historyFormFields: EntityFormField[] = [
  { key: "needId", label: "Need ID", required: true },
  { key: "changedAt", label: "Waktu Perubahan", type: "datetime-local", required: true },
  { key: "previousQuantityRequired", label: "Required Sebelumnya", type: "number" },
  { key: "newQuantityRequired", label: "Required Baru", type: "number" },
  { key: "previousQuantityFulfilled", label: "Fulfilled Sebelumnya", type: "number" },
  { key: "newQuantityFulfilled", label: "Fulfilled Baru", type: "number" },
  { key: "updatedBy", label: "Diupdate Oleh", required: true },
  { key: "notes", label: "Catatan", type: "textarea", className: "md:col-span-2" },
]

function historyToForm(row?: NeedDistributionHistory | null): EntityFormState {
  return {
    needId: row?.needId || "",
    changedAt: toLocalDateTime(row?.changedAt || nowIso()),
    previousQuantityRequired: row?.previousQuantityRequired ?? 0,
    newQuantityRequired: row?.newQuantityRequired ?? 0,
    previousQuantityFulfilled: row?.previousQuantityFulfilled ?? 0,
    newQuantityFulfilled: row?.newQuantityFulfilled ?? 0,
    updatedBy: row?.updatedBy || "",
    notes: row?.notes || "",
  }
}

function historyPartial(values: EntityFormState): Partial<NeedDistributionHistory> {
  return {
    needId: asString(values.needId).trim(),
    changedAt: fromLocalDateTime(values.changedAt),
    previousQuantityRequired: asNumber(values.previousQuantityRequired),
    newQuantityRequired: asNumber(values.newQuantityRequired),
    previousQuantityFulfilled: asNumber(values.previousQuantityFulfilled),
    newQuantityFulfilled: asNumber(values.newQuantityFulfilled),
    updatedBy: asString(values.updatedBy).trim(),
    notes: asString(values.notes).trim(),
    updatedAt: nowIso(),
  }
}

function createHistory(values: EntityFormState): NeedDistributionHistory {
  const now = nowIso()
  const partial = historyPartial(values)

  return {
    needId: partial.needId || "",
    changedAt: partial.changedAt || now,
    previousQuantityRequired: partial.previousQuantityRequired || 0,
    newQuantityRequired: partial.newQuantityRequired || 0,
    previousQuantityFulfilled: partial.previousQuantityFulfilled || 0,
    newQuantityFulfilled: partial.newQuantityFulfilled || 0,
    updatedBy: partial.updatedBy || "",
    notes: partial.notes,
    id: createSubmissionId("NDH"),
    createdAt: now,
    updatedAt: now,
  }
}

export function NeedDistributionHistoryManagement() {
  return (
    <EntityManagementPage<NeedDistributionHistory>
      title="Need Distribution History"
      description="Riwayat perubahan dan distribusi kebutuhan bantuan."
      service={getNeedDistributionHistoryService()}
      columns={[
        { key: "need", label: "Need", render: (row) => <span className="font-mono text-xs text-muted-foreground">{row.needId}</span> },
        { key: "progress", label: "Fulfilled", render: (row) => <span className="text-xs text-muted-foreground">{row.previousQuantityFulfilled} to {row.newQuantityFulfilled}</span> },
        { key: "updated", label: "Updater", render: (row) => <span className="text-xs text-muted-foreground">{row.updatedBy}</span> },
        { key: "changed", label: "Waktu", render: (row) => <span className="text-xs text-muted-foreground">{formatDateTime(row.changedAt)}</span> },
      ]}
      formFields={historyFormFields}
      storageKey="rapi.management.need-distribution-history"
      searchPlaceholder="Cari need, updater, catatan..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.needId}
      toFormValues={historyToForm}
      fromFormValues={historyPartial}
      createEntity={createHistory}
      createLabel="Create History"
      updateLabel="Update History"
      canDelete
    />
  )
}

const photoFormFields: EntityFormField[] = [
  { key: "incidentId", label: "Incident ID", required: true },
  { key: "url", label: "URL Foto", required: true, className: "md:col-span-2" },
  { key: "caption", label: "Caption" },
  { key: "uploadedAt", label: "Waktu Upload", type: "datetime-local", required: true },
  { key: "uploadedBy", label: "Uploader", required: true },
]

function photoToForm(row?: IncidentPhoto | null): EntityFormState {
  return {
    incidentId: row?.incidentId || "",
    url: row?.url || "",
    caption: row?.caption || "",
    uploadedAt: toLocalDateTime(row?.uploadedAt || nowIso()),
    uploadedBy: row?.uploadedBy || "",
  }
}

function photoPartial(values: EntityFormState): Partial<IncidentPhoto> {
  return {
    incidentId: asString(values.incidentId).trim(),
    url: asString(values.url).trim(),
    caption: asString(values.caption).trim(),
    uploadedAt: fromLocalDateTime(values.uploadedAt),
    uploadedBy: asString(values.uploadedBy).trim(),
    updatedAt: nowIso(),
  }
}

function createPhoto(values: EntityFormState): IncidentPhoto {
  const photo = EntityFactory.createPhoto({
    incidentId: asString(values.incidentId).trim(),
    url: asString(values.url).trim(),
    caption: asString(values.caption).trim(),
    uploadedBy: asString(values.uploadedBy).trim(),
  })
  photo.id = createSubmissionId("PHT")
  return photo
}

export function PhotosManagement() {
  return (
    <EntityManagementPage<IncidentPhoto>
      title="Incident Photos"
      description="Manajemen foto kejadian. Upload file tetap tersedia dari Dashboard, halaman ini mendukung URL foto."
      service={getPhotoService()}
      columns={[
        { key: "incident", label: "Incident", render: (row) => <span className="font-mono text-xs text-muted-foreground">{row.incidentId}</span> },
        { key: "photo", label: "Foto", render: (row) => <div><p className="line-clamp-1 font-mono text-xs text-muted-foreground">{row.url}</p><p className="text-sm text-foreground">{row.caption || "-"}</p></div> },
        { key: "uploaded", label: "Uploader", render: (row) => <span className="text-xs text-muted-foreground">{row.uploadedBy}</span> },
        { key: "time", label: "Waktu", render: (row) => <span className="text-xs text-muted-foreground">{formatDateTime(row.uploadedAt)}</span> },
      ]}
      formFields={photoFormFields}
      storageKey="rapi.management.incident-photos"
      searchPlaceholder="Cari incident, url, caption, uploader..."
      getRowId={(row) => row.id}
      getRowTitle={(row) => row.caption || row.id}
      toFormValues={photoToForm}
      fromFormValues={photoPartial}
      createEntity={createPhoto}
      createLabel="Create Photo"
      updateLabel="Update Photo"
      canDelete
    />
  )
}

const logFilters: EntityFilterConfig[] = [
  {
    key: "created_at",
    label: "Tanggal",
    type: "date-range",
  },
  {
    key: "tipe",
    label: "Semua Tipe",
    options: [
      { value: "Normal", label: "Normal" },
      { value: "Error", label: "Error" },
      { value: "Security", label: "Security" },
    ],
  },
]

export function LogsManagement() {
  return (
    <EntityManagementPage<SystemLog>
      title="Log Sistem"
      description="Audit log backend bersifat read-only untuk menelusuri operasi CRUD dan error server."
      service={getLogService()}
      columns={[
        { key: "id", label: "ID", render: (row) => <span className="font-mono text-xs text-muted-foreground">{row.idLog}</span> },
        { key: "tipe", label: "Tipe", render: (row) => statusBadge(row.tipe || "-", row.tipe || "-") },
        { key: "entity", label: "Entitas", render: (row) => <span className="text-sm text-foreground">{row.entitas || "-"}</span> },
        { key: "action", label: "Aksi", render: (row) => <span className="text-sm text-foreground">{row.aksi || "-"}</span> },
        { key: "member", label: "Aktor", render: (row) => <span className="text-xs text-muted-foreground">{row.idAnggota || "-"}</span> },
        { key: "created", label: "Waktu", render: (row) => <span className="text-xs text-muted-foreground">{formatDateTime(row.created_at)}</span> },
      ]}
      filters={logFilters}
      canCreate={false}
      canUpdate={false}
      storageKey="rapi.management.logs"
      sortBy="idLog"
      sortWith="DESC"
      searchPlaceholder="Cari tipe, entitas, aksi, payload..."
      getRowId={(row) => String(row.idLog)}
      getRowTitle={(row) => `${row.entitas || "Log"} #${row.idLog}`}
      renderMobileRow={(row, actions) => (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-foreground">{row.entitas || "Log sistem"}</p>
              <p className="text-xs text-muted-foreground">#{row.idLog} · {formatDateTime(row.created_at)}</p>
            </div>
            {statusBadge(row.tipe || "-", row.tipe || "-")}
          </div>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <div><p className="text-xs text-muted-foreground">Aksi</p><p className="text-foreground">{row.aksi || "-"}</p></div>
            <div><p className="text-xs text-muted-foreground">Aktor</p><p className="text-foreground">{row.idAnggota || "-"}</p></div>
          </div>
          <div className="flex justify-end border-t border-border pt-3">
            <button type="button" onClick={actions.openDetail} className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted">Detail</button>
          </div>
        </div>
      )}
      renderDetail={(row) => (
        <div className="h-full overflow-y-auto p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Shield className="h-5 w-5" /></div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Log #{row.idLog}</h2>
              <p className="text-sm text-muted-foreground">{formatDateTime(row.created_at)}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Tipe</p><p className="text-sm font-semibold text-foreground">{row.tipe || "-"}</p></div>
            <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Entitas</p><p className="text-sm font-semibold text-foreground">{row.entitas || "-"}</p></div>
            <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Aksi</p><p className="text-sm font-semibold text-foreground">{row.aksi || "-"}</p></div>
            <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Aktor</p><p className="text-sm font-semibold text-foreground">{row.idAnggota || "-"}</p></div>
            <JsonCodeViewer value={row.tambahan} />
          </div>
        </div>
      )}
    />
  )
}
