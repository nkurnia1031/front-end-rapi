import { apiFetch, type ApiEnvelope } from "./BaseApi"

export interface MapMarkerResetResult {
  msg: string
  deleted: Record<string, number>
}

export async function resetMapMarkers(): Promise<MapMarkerResetResult> {
  const envelope = await apiFetch<ApiEnvelope<MapMarkerResetResult>>("MapMarkers-CRUD", {
    method: "POST",
    body: JSON.stringify({}),
  })

  if (!envelope?.data?.deleted) {
    throw new Error(envelope?.data?.msg || "Server tidak mengembalikan hasil reset marker peta.")
  }

  return envelope.data
}
