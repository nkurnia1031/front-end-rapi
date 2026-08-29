export interface IncidentReportExportFilters {
  dateFrom?: string
  dateTo?: string
  categories?: string
  severities?: string
  statuses?: string
  districts?: string
  q?: string
  SortBy?: string
  SortWith?: string
  limit?: number
}

export function buildIncidentReportExportUrl(
  filters: IncidentReportExportFilters,
  base = "/api/bff",
  origin = "http://localhost:3000"
): URL {
  const url = new URL(`${base}/Incidents-Export`, origin)

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value))
    }
  }

  return url
}

export function filenameFromContentDisposition(value: string | null): string | null {
  if (!value) return null

  const encoded = value.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  const plain = value.match(/filename="?([^";]+)"?/i)?.[1]
  const candidate = encoded || plain

  if (!candidate) return null

  try {
    return decodeURIComponent(candidate).replace(/[\\/\r\n]/g, "-")
  } catch {
    return candidate.replace(/[\\/\r\n]/g, "-")
  }
}
