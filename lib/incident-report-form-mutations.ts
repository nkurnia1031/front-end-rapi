import type { AuthSession, ActivityLog, Incident, Need, Victim } from "@/types/entities"
import { EntityFactory } from "@/api/EntityFactory"
import { getIncidentService } from "@/api/IncidentApi"
import { getNeedService } from "@/api/NeedApi"
import { getPhotoService } from "@/api/PhotoApi"
import { getVictimService } from "@/api/VictimApi"
import { createSubmissionId, deriveServerIncidentId, submitIncidentReport } from "@/api/IncidentReportApi"
import type { ReportFormData } from "@/components/report-form"
import { settleSequential } from "@/lib/async-utils"

function actorLabel(data: ReportFormData, session: AuthSession) {
  return data.incident.reporterManualName || data.incident.reporterName || session.user.id
}

function storedMediaPath(value?: string) {
  if (!value) return ""
  try {
    const url = new URL(value)
    const uploadMarker = "/upload/"
    const markerIndex = url.pathname.indexOf(uploadMarker)
    return markerIndex >= 0 ? decodeURIComponent(url.pathname.slice(markerIndex + uploadMarker.length)) : value
  } catch {
    return value
  }
}

function preserveConditionHistory(previous: Incident, incoming: Incident["conditionUpdates"]) {
  const existing = Array.isArray(previous.conditionUpdates) ? previous.conditionUpdates : []
  const next = Array.isArray(incoming) ? incoming : []

  // Condition history is append-only on the API. If an edit form was opened
  // from a stale list row and did not hydrate the history yet, preserve the
  // server history instead of turning a harmless edit into a rejected update.
  return next.length >= existing.length ? next : existing
}

async function syncIncidentChildren(incident: Incident, data: ReportFormData, session: AuthSession, previous?: Incident) {
  const victimService = getVictimService()
  const needService = getNeedService()
  const photoService = getPhotoService()
  const formOriginalIds = data.originalRelatedIds || { victims: [], needs: [], photos: [] }
  let originalIds = formOriginalIds

  if (previous) {
    // The form keeps a snapshot for the UI, but the server is the source of
    // truth for edit/delete reconciliation. Re-read related IDs so a delayed
    // hydration or a stale modal cannot leave orphaned children behind.
    const relatedResults = await settleSequential([
      () => victimService.getByIncidentId(incident.id),
      () => needService.getByIncidentId(incident.id),
      () => photoService.getByIncidentId(incident.id),
    ] as const)
    const existingVictims = relatedResults[0].status === "fulfilled" ? relatedResults[0].value : []
    const existingNeeds = relatedResults[1].status === "fulfilled" ? relatedResults[1].value : []
    const existingPhotos = relatedResults[2].status === "fulfilled" ? relatedResults[2].value : []
    originalIds = {
      victims: Array.from(new Set([...formOriginalIds.victims, ...existingVictims.map((item) => item.id)])),
      needs: Array.from(new Set([...formOriginalIds.needs, ...existingNeeds.map((item) => item.id)])),
      photos: Array.from(new Set([...formOriginalIds.photos, ...existingPhotos.map((item) => item.id)])),
    }

    const currentVictimIds = new Set(data.victims.map((item) => item.id).filter(Boolean) as string[])
    for (const id of originalIds.victims) {
      if (!currentVictimIds.has(id)) await victimService.delete(id)
    }

    const currentNeedIds = new Set(data.needs.map((item) => item.id).filter(Boolean) as string[])
    for (const id of originalIds.needs) {
      if (!currentNeedIds.has(id)) await needService.delete(id)
    }

    const currentPhotoIds = new Set(data.existingPhotos.map((item) => item.id))
    for (const id of originalIds.photos) {
      if (!currentPhotoIds.has(id)) await photoService.delete(id)
    }
  }

  for (const victim of data.victims) {
    const payload: Partial<Victim> = {
      incidentId: incident.id,
      fullName: victim.fullName,
      groupedIdentifier: victim.groupedIdentifier,
      ageRange: victim.ageRange,
      gender: victim.gender,
      conditionStatus: victim.conditionStatus,
      evacuationLocation: victim.evacuationLocation,
      notes: victim.notes,
      createdBy: victim.createdBy || incident.createdBy,
    }

    if (victim.id && previous) {
      await victimService.update(victim.id, payload)
    } else if (payload.fullName) {
      await victimService.create(EntityFactory.createVictim(payload as Victim))
    }
  }

  for (const need of data.needs) {
    const payload: Partial<Need> = {
      incidentId: incident.id,
      category: need.category,
      itemName: need.itemName,
      quantityRequired: Number(need.quantityRequired || 0),
      quantityFulfilled: Number(need.quantityFulfilled || 0),
      unit: need.unit,
      priorityLevel: need.priorityLevel,
      notes: need.notes,
      createdBy: need.createdBy || incident.createdBy,
    }

    if (need.id && previous) {
      await needService.update(need.id, payload)
    } else if (payload.itemName) {
      await needService.create(EntityFactory.createNeed(payload as Need))
    }
  }

  for (const photo of data.existingPhotos) {
    await photoService.update(photo.id, {
      caption: photo.caption || "",
    })
  }

  const retainedPhoto = data.existingPhotos.find((photo) => photo.mediaType !== "video")
  let primaryPhotoUrl = storedMediaPath(retainedPhoto?.url)
  for (const photo of data.photos) {
    const photoDraft = EntityFactory.createPhoto({
      incidentId: incident.id,
      url: "",
      caption: photo.caption,
      uploadedBy: actorLabel(data, session),
      mediaType: photo.mediaType,
      durationSeconds: photo.durationSeconds,
    })
    // EntityFactory counters reset on every page load and can collide with
    // IDs already stored in production. Use the same retry-safe ID contract
    // as the aggregate create flow for every newly uploaded edit attachment.
    photoDraft.id = createSubmissionId("PHT")
    const createdPhoto = await photoService.createWithFile(photoDraft, photo.file)
    if (!primaryPhotoUrl && photo.mediaType !== "video") primaryPhotoUrl = storedMediaPath(createdPhoto.url)
  }

  // A legacy incident may have a primary photo URL without a row in `photos`.
  // Preserve that value until the user explicitly manages a media row.
  if (originalIds.photos.length === 0 && data.photos.length === 0) {
    primaryPhotoUrl = incident.photoUrl || ""
  }

  if (primaryPhotoUrl !== (incident.photoUrl || "")) {
    await getIncidentService().update(incident.id, { photoUrl: primaryPhotoUrl })
  }
}

function buildCreatedIncident(data: ReportFormData, session: AuthSession) {
  const incident = EntityFactory.createIncident({
    title: data.incident.title,
    category: data.incident.category,
    description: data.incident.description,
    province: data.incident.location.province,
    city: data.incident.location.city,
    district: data.incident.location.district,
    fullAddress: data.incident.location.fullAddress,
    latitude: data.incident.location.latitude,
    longitude: data.incident.location.longitude,
    dateOccurred: data.incident.dateOccurred,
    status: data.incident.status,
    severityLevel: data.incident.severityLevel,
    totalAffected: data.incident.victimsSummary.totalAffected,
    totalEvacuated: data.incident.victimsSummary.totalEvacuated,
    totalInjured: data.incident.victimsSummary.totalInjured,
    totalDeceased: data.incident.victimsSummary.totalDeceased,
    reporterCallsign: data.incident.reporterCallsign,
    reporterName: data.incident.reporterName,
    reporterMemberId: data.incident.reporterMemberId,
    reporterManualName: data.incident.reporterManualName,
    reporterManualCallsign: data.incident.reporterManualCallsign,
    reporterManualPhone: data.incident.reporterManualPhone,
    photoUrl: data.incident.photoUrl,
    createdBy: session.user.id,
    createdRole: session.user.role,
    taggedMemberIds: data.taggedMemberIds,
    damagedFacilities: data.incident.damagedFacilities,
    impactedLivelihoods: data.incident.impactedLivelihoods,
    conditionUpdates: data.incident.conditionUpdates,
  })
  incident.id = createSubmissionId("INC")
  return incident
}

function buildActivities(incident: Incident, data: ReportFormData, session: AuthSession, photos: Array<{ id: string; caption?: string }>) {
  const actor = actorLabel(data, session)
  const initialActivity = EntityFactory.createActivityLog({
    incidentId: incident.id,
    type: "status_change",
    title: "Kejadian Dilaporkan",
    description: `${incident.title} dilaporkan oleh ${incident.reporterName} (${incident.reporterCallsign}).`,
    createdBy: actor,
  })
  initialActivity.id = createSubmissionId("LOG")
  const activities: ActivityLog[] = [initialActivity]

  if (data.victims.length > 0) {
    const victimActivity = EntityFactory.createActivityLog({
      incidentId: incident.id,
      type: "victim_update",
      title: "Data Korban Ditambahkan",
      description: `${data.victims.length} korban tercatat saat pelaporan awal.`,
      createdBy: actor,
    })
    victimActivity.id = createSubmissionId("LOG")
    activities.push(victimActivity)
  }

  photos.forEach((photo) => {
    const photoActivity = EntityFactory.createActivityLog({
      incidentId: incident.id,
      type: "photo_added",
      referenceId: photo.id,
      title: "Media Ditambahkan",
      description: photo.caption || "Media kejadian diunggah.",
      createdBy: actor,
    })
    photoActivity.id = createSubmissionId("LOG")
    activities.push(photoActivity)
  })

  return activities
}

export async function saveIncidentReportForm(data: ReportFormData, session: AuthSession): Promise<Incident> {
  if (data.incident.id) {
    const previous = await getIncidentService().getById(data.incident.id)
    if (!previous) throw new Error("Kejadian yang akan diperbarui tidak ditemukan.")

    const { id: _id, ...incidentInput } = data.incident
    incidentInput.conditionUpdates = preserveConditionHistory(previous, incidentInput.conditionUpdates)
    const updated = await getIncidentService().update(data.incident.id, incidentInput)
    if (!updated) throw new Error("Kejadian belum berhasil diperbarui.")

    await syncIncidentChildren(updated, data, session, previous)
    const refreshed = await getIncidentService().getById(updated.id)
    if (!refreshed) throw new Error("Kejadian diperbarui tetapi detail terbaru belum dapat dimuat.")
    return refreshed
  }

  const incident = buildCreatedIncident(data, session)
  const victims = data.victims.map((value) => {
    const victim = EntityFactory.createVictim({ ...value, incidentId: incident.id, createdBy: session.user.id })
    victim.id = value.id || createSubmissionId("VIC")
    return victim
  })
  const needs = data.needs.map((value) => {
    const need = EntityFactory.createNeed({ ...value, incidentId: incident.id, createdBy: session.user.id })
    need.id = value.id || createSubmissionId("NEED")
    return need
  })
  const photos = data.photos.map((value) => {
    const photo = EntityFactory.createPhoto({
      incidentId: incident.id,
      url: "",
      caption: value.caption,
      uploadedBy: actorLabel(data, session),
      mediaType: value.mediaType,
      durationSeconds: value.durationSeconds,
    })
    photo.id = createSubmissionId("PHT")
    return { id: photo.id, caption: photo.caption, file: value.file, mediaType: value.mediaType, durationSeconds: value.durationSeconds }
  })

  const submissionKey = createSubmissionId("REQ")
  const response = await submitIncidentReport({
    submissionKey,
    incident,
    victims,
    needs,
    activities: buildActivities(incident, data, session, photos),
    photos,
  })

  const responseIncident = response.data.data && typeof response.data.data === "object"
    ? response.data.data as Partial<Incident>
    : undefined
  const persistedIncidentId = responseIncident?.id || deriveServerIncidentId(submissionKey)
  const created = await getIncidentService().getById(persistedIncidentId)
  if (!created) throw new Error("Laporan tersimpan tetapi detail belum dapat dimuat.")
  return created
}
