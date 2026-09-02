import type { ActivityLog, Incident, Need, Victim } from "@/types/entities"
import { ApiRequestError, apiFetch } from "./BaseApi"
import { getIncidentService } from "./IncidentApi"

export interface IncidentReportPhotoInput {
  id: string
  caption?: string
  file: File
  mediaType?: "photo" | "video"
  durationSeconds?: number
}

export interface IncidentReportSubmission {
  submissionKey: string
  incident: Incident
  victims: Victim[]
  needs: Need[]
  activities: ActivityLog[]
  photos: IncidentReportPhotoInput[]
}

interface IncidentReportResponseData {
  msg: string
  data?: Incident | Record<string, unknown>
  idempotent?: boolean
}

export type IncidentReportResponse = {
  status: boolean
  data: IncidentReportResponseData
}

/**
 * Generate a retry-stable id that fits the varchar(32) entity keys.
 * The id is created once by the caller and reused for the full request.
 */
export function createSubmissionId(prefix: string): string {
  const randomPart = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID().replaceAll("-", "").slice(0, 10)
    : Math.random().toString(36).slice(2, 12)

  return `${prefix}-${Date.now().toString(36)}-${randomPart}`
}

export function deriveServerIncidentId(submissionKey: string): string {
  const normalized = submissionKey.replace(/[^A-Za-z0-9]/g, "")
  return `INC-${(normalized || "retry").slice(-24)}`
}

export async function submitIncidentReport(input: IncidentReportSubmission): Promise<IncidentReportResponse> {
  const formData = new FormData()
  formData.append(
    "report",
    JSON.stringify({
      submissionKey: input.submissionKey,
      incident: input.incident,
      victims: input.victims,
      needs: input.needs,
      activities: input.activities,
      photos: input.photos.map(({ id, caption, mediaType, durationSeconds }) => ({ id, caption, mediaType, durationSeconds })),
    })
  )

  input.photos.forEach((photo) => {
    formData.append("photos[]", photo.file, photo.file.name)
  })

  try {
    return await apiFetch<IncidentReportResponse>("IncidentReports-CRUD", {
      method: "POST",
      body: formData,
    })
  } catch (error) {
    // A timeout/network interruption can happen after the server commits.
    // Read the stable incident key before surfacing the original error.
    if (!(error instanceof ApiRequestError) || error.status >= 500 || error.status === 0) {
      try {
        const existing = await getIncidentService().getById(deriveServerIncidentId(input.submissionKey))
        if (existing) {
          return {
            status: true,
            data: {
              msg: "Laporan sudah tersimpan.",
              data: existing,
              idempotent: true,
            },
          }
        }
      } catch {
        // Preserve the original error when the read-back also fails.
      }
    }

    throw error
  }
}
