import { apiFetch, bffFetch, type ApiEnvelope, type CrudPayload, type IndexApiPayload, requireCrudData } from "./BaseApi"
import type {
  TrackingDispatch,
  TrackingLivePayload,
  TrackingNearestUnit,
  TrackingPosition,
  TrackingSession,
  TrackingSosAlert,
  TrackingUnit,
  TrackingUnitAssignment,
} from "@/types/entities"

const unwrapList = <T>(envelope: ApiEnvelope<IndexApiPayload<T>>): T[] => {
  if (!Array.isArray(envelope?.data?.data)) throw new Error("Server tidak mengembalikan data tracking.")
  return envelope.data.data
}

export async function getTrackingUnits(params: Record<string, string | number | boolean | undefined> = {}): Promise<TrackingUnit[]> {
  return unwrapList(await bffFetch<ApiEnvelope<IndexApiPayload<TrackingUnit>>>("TrackingUnits", { method: "GET", params: { limit: 1000, ...params } }))
}

export async function getTrackingLive(): Promise<TrackingLivePayload> {
  const envelope = await bffFetch<ApiEnvelope<TrackingLivePayload>>("TrackingLive", { method: "GET" })
  if (!envelope?.data?.units || !Array.isArray(envelope.data.dispatches) || !Array.isArray(envelope.data.sosAlerts)) {
    throw new Error("Server tidak mengembalikan snapshot live tracking.")
  }
  return envelope.data
}

export async function getTrackingAssignments(params: Record<string, string | number | boolean | undefined> = {}): Promise<TrackingUnitAssignment[]> {
  return unwrapList(await bffFetch<ApiEnvelope<IndexApiPayload<TrackingUnitAssignment>>>("TrackingAssignments", { method: "GET", params: { limit: 1000, ...params } }))
}

export async function getNearestTrackingUnits(params: { incidentId?: string; latitude?: number; longitude?: number }): Promise<TrackingNearestUnit[]> {
  const envelope = await bffFetch<ApiEnvelope<{ data?: TrackingNearestUnit[] }>>("TrackingNearest", {
    method: "GET",
    params,
  })
  return Array.isArray(envelope?.data?.data) ? envelope.data.data : []
}

export async function createTrackingUnit(input: Partial<TrackingUnit>): Promise<TrackingUnit> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingUnit>>>("TrackingUnits-CRUD", { method: "POST", body: JSON.stringify({ input }) })
  return requireCrudData(envelope, "pembuatan unit tracking")
}

export async function updateTrackingUnit(id: string, input: Partial<TrackingUnit>): Promise<TrackingUnit> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingUnit>>>("TrackingUnits-CRUD", { method: "PUT", body: JSON.stringify({ key: id, input: { ...input, id } }) })
  return requireCrudData(envelope, "pembaruan unit tracking")
}

export async function archiveTrackingUnit(id: string): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingUnits-CRUD", { method: "DELETE", body: JSON.stringify({ key: id }) })
}

export async function reactivateTrackingUnit(id: string): Promise<TrackingUnit> {
  return updateTrackingUnit(id, { isActive: true })
}

export async function deleteTrackingUnitPermanently(id: string): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingUnits-CRUD", {
    method: "DELETE",
    body: JSON.stringify({ key: id, permanent: true }),
  })
}

export async function createTrackingAssignment(input: Pick<TrackingUnitAssignment, "unitId" | "userId"> & Partial<TrackingUnitAssignment>): Promise<TrackingUnitAssignment> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingUnitAssignment>>>("TrackingAssignments-CRUD", { method: "POST", body: JSON.stringify({ input }) })
  return requireCrudData(envelope, "pembuatan assignment tracking")
}

export async function updateTrackingAssignment(id: string, input: Partial<TrackingUnitAssignment>): Promise<TrackingUnitAssignment> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingUnitAssignment>>>("TrackingAssignments-CRUD", { method: "PUT", body: JSON.stringify({ key: id, input: { ...input, id } }) })
  return requireCrudData(envelope, "pembaruan assignment tracking")
}

export async function removeTrackingAssignment(id: string): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingAssignments-CRUD", { method: "DELETE", body: JSON.stringify({ key: id }) })
}

export async function startTracking(unitId: string): Promise<TrackingSession> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingSession>>>("TrackingSessions-CRUD", { method: "POST", body: JSON.stringify({ input: { action: "start", unitId } }) })
  return requireCrudData(envelope, "memulai tracking")
}

export async function stopTracking(sessionId: string): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingSessions-CRUD", { method: "POST", body: JSON.stringify({ input: { action: "stop", sessionId } }) })
}

export async function sendTrackingPosition(input: Omit<TrackingPosition, "id" | "unitId" | "trackerUserId" | "receivedAt" | "source"> & { idempotencyKey?: string }): Promise<TrackingPosition> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<{ position: TrackingPosition }>>>("TrackingPosition-CRUD", { method: "POST", body: JSON.stringify({ input }) })
  return requireCrudData(envelope, "pengiriman posisi tracking").position
}

export async function getTrackingPositions(params: Record<string, string | number | boolean | undefined> = {}): Promise<TrackingPosition[]> {
  return unwrapList(await bffFetch<ApiEnvelope<IndexApiPayload<TrackingPosition>>>("TrackingPositions", { method: "GET", params: { limit: 1000, ...params } }))
}

export async function getTrackingDispatches(params: Record<string, string | number | boolean | undefined> = {}): Promise<TrackingDispatch[]> {
  return unwrapList(await bffFetch<ApiEnvelope<IndexApiPayload<TrackingDispatch>>>("TrackingDispatches", { method: "GET", params: { limit: 1000, ...params } }))
}

export async function getTrackingSosAlerts(params: Record<string, string | number | boolean | undefined> = {}): Promise<TrackingSosAlert[]> {
  return unwrapList(await bffFetch<ApiEnvelope<IndexApiPayload<TrackingSosAlert>>>("TrackingSos", { method: "GET", params: { limit: 1000, ...params } }))
}

export async function updateTrackingUnitStatus(unitId: string, status: TrackingUnit["status"]): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingUnitStatus-CRUD", {
    method: "POST",
    body: JSON.stringify({ input: { unitId, status } }),
  })
}

export async function createTrackingDispatch(input: { incidentId: string; unitId: string; notes?: string }): Promise<TrackingDispatch> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingDispatch>>>("TrackingDispatch-CRUD", {
    method: "POST",
    body: JSON.stringify({ input }),
  })
  return requireCrudData(envelope, "pengiriman unit")
}

export async function updateTrackingDispatchStatus(id: string, status: TrackingDispatch["status"], notes?: string): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingDispatch-CRUD", {
    method: "PUT",
    body: JSON.stringify({ key: id, input: { status, notes } }),
  })
}

export async function triggerTrackingSos(sessionId: string, note?: string): Promise<TrackingSosAlert> {
  const envelope = await apiFetch<ApiEnvelope<CrudPayload<TrackingSosAlert>>>("TrackingSos-CRUD", {
    method: "POST",
    body: JSON.stringify({ input: { action: "trigger", sessionId, note } }),
  })
  return requireCrudData(envelope, "pengiriman SOS")
}

export async function updateTrackingSosStatus(id: string, action: "acknowledge" | "resolve", note?: string): Promise<void> {
  await apiFetch<ApiEnvelope<CrudPayload<unknown>>>("TrackingSos-CRUD", {
    method: "POST",
    body: JSON.stringify({ input: { action, id, note } }),
  })
}
