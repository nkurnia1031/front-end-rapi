import { getAuthToken, getBffBaseUrl } from "./BaseApi"
import {
  buildIncidentReportExportUrl,
  filenameFromContentDisposition,
  type IncidentReportExportFilters,
} from "@/lib/incident-report-export"

export interface IncidentReportExportResult {
  blob: Blob
  filename: string
}

async function errorMessage(response: Response): Promise<string> {
  const text = await response.text()

  if (!text) {
    return `Export laporan gagal (${response.status}).`
  }

  try {
    const payload = JSON.parse(text) as { data?: { msg?: string }; message?: string }
    return payload.data?.msg || payload.message || `Export laporan gagal (${response.status}).`
  } catch {
    return `Export laporan gagal (${response.status}).`
  }
}

export async function downloadIncidentReport(
  filters: IncidentReportExportFilters = {}
): Promise<IncidentReportExportResult> {
  const headers = new Headers({
    Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
  const token = getAuthToken()

  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const origin = typeof window === "undefined" ? "http://localhost:3000" : window.location.origin
  const response = await fetch(buildIncidentReportExportUrl(filters, getBffBaseUrl(), origin), {
    headers,
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(await errorMessage(response))
  }

  return {
    blob: await response.blob(),
    filename:
      filenameFromContentDisposition(response.headers.get("content-disposition")) ||
      `incidents-${new Date().toISOString().slice(0, 10)}.xlsx`,
  }
}
