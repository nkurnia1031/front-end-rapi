import { apiFetch, type ApiEnvelope } from "./BaseApi"
import type { IncidentStatus } from "@/types/entities"

export async function updateIncidentStatus(incidentId: string, status: string, notes?: string): Promise<void> {
  await apiFetch("IncidentStatus-Api", {
    method: "POST",
    body: JSON.stringify({ incidentId, status, notes: notes || "" }),
  })
}

export async function bulkUpdateIncidentStatus(
  ids: string[],
  status: IncidentStatus,
  notes?: string
): Promise<{ affected: number; msg: string }> {
  const response = await apiFetch<ApiEnvelope<{ affected?: number; msg?: string }>>("IncidentStatus-Bulk", {
    method: "POST",
    body: JSON.stringify({ input: { ids, status, notes: notes || "" } }),
  })
  return {
    affected: Number(response?.data?.affected ?? ids.length),
    msg: response?.data?.msg || "Status kejadian diperbarui.",
  }
}
