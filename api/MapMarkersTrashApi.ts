import { apiFetch, type ApiEnvelope } from "./BaseApi"

export type MapMarkerType = "incidents" | "shelters" | "evacuation_points" | "custom_markers"

export interface MapMarkerTrashRecord {
  id: string
  type: MapMarkerType
  typeLabel: string
  title: string
  createdAt: string | null
  updatedAt: string | null
  deletedAt: string | null
}

interface TrashListPayload {
  records: MapMarkerTrashRecord[]
}

interface TrashMutationPayload {
  msg: string
  affected: number
}

export async function getMapMarkerTrash(): Promise<MapMarkerTrashRecord[]> {
  const envelope = await apiFetch<ApiEnvelope<TrashListPayload>>("MapMarkersTrash-Api")
  if (!Array.isArray(envelope?.data?.records)) {
    throw new Error("Server tidak mengembalikan isi Sampah marker.")
  }
  return envelope.data.records
}

async function updateMapMarkerTrash(
  type: MapMarkerType,
  ids: string[],
  action: "trash" | "restore" | "permanent-delete"
): Promise<TrashMutationPayload> {
  const envelope = await apiFetch<ApiEnvelope<TrashMutationPayload>>("MapMarkersTrash-CRUD", {
    method: "POST",
    body: JSON.stringify({ input: { type, ids, action } }),
  })
  return envelope.data
}

export function moveMapMarkersToTrash(type: MapMarkerType, ids: string[]): Promise<TrashMutationPayload> {
  return updateMapMarkerTrash(type, ids, "trash")
}

export function restoreMapMarkers(type: MapMarkerType, ids: string[]): Promise<TrashMutationPayload> {
  return updateMapMarkerTrash(type, ids, "restore")
}

export function permanentlyDeleteMapMarkers(type: MapMarkerType, ids: string[]): Promise<TrashMutationPayload> {
  return updateMapMarkerTrash(type, ids, "permanent-delete")
}
