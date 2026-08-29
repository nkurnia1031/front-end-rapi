import { apiFetch } from "./BaseApi"

export async function updateIncidentStatus(incidentId: string, status: string, notes?: string): Promise<void> {
  await apiFetch("IncidentStatus-Api", {
    method: "POST",
    body: JSON.stringify({ incidentId, status, notes: notes || "" }),
  })
}
