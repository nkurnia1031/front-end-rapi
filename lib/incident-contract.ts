import type { Incident, IncidentLocation, VictimsSummary } from "@/types/entities"

export const DEFAULT_INCIDENT_LOCATION: IncidentLocation = {
  province: "Riau",
  city: "Dumai",
  district: "",
  fullAddress: "",
  latitude: 1.6667,
  longitude: 101.45,
}

export const DEFAULT_INCIDENT_VICTIMS_SUMMARY: VictimsSummary = {
  totalAffected: 0,
  totalEvacuated: 0,
  totalInjured: 0,
  totalDeceased: 0,
}

export function incidentLocationFromInput(
  input: Partial<IncidentLocation> = {},
  fallback: Partial<IncidentLocation> = {},
): IncidentLocation {
  const defaults = { ...DEFAULT_INCIDENT_LOCATION, ...fallback }

  return {
    province: input.province ?? defaults.province,
    city: input.city ?? defaults.city,
    district: input.district ?? defaults.district,
    fullAddress: input.fullAddress ?? defaults.fullAddress,
    latitude: input.latitude ?? defaults.latitude,
    longitude: input.longitude ?? defaults.longitude,
  }
}

export function incidentVictimsSummaryFromInput(
  input: Partial<VictimsSummary> = {},
  fallback: Partial<VictimsSummary> = {},
): VictimsSummary {
  const source = input ?? {}
  const defaults = { ...DEFAULT_INCIDENT_VICTIMS_SUMMARY, ...(fallback ?? {}) }

  return {
    totalAffected: incidentCountFromInput(source.totalAffected, defaults.totalAffected),
    totalEvacuated: incidentCountFromInput(source.totalEvacuated, defaults.totalEvacuated),
    totalInjured: incidentCountFromInput(source.totalInjured, defaults.totalInjured),
    totalDeceased: incidentCountFromInput(source.totalDeceased, defaults.totalDeceased),
  }
}

/**
 * API/database drivers may serialize integer columns as strings. Keep counts
 * numeric at the domain boundary so aggregation cannot concatenate strings.
 * Invalid, missing, negative, or fractional counts are treated as zero or a
 * non-negative integer respectively because these fields represent people.
 */
export function incidentCountFromInput(value: unknown, fallback = 0): number {
  const candidate = value ?? fallback
  const parsed = typeof candidate === "number"
    ? candidate
    : typeof candidate === "string" && candidate.trim() !== ""
      ? Number(candidate)
      : Number.NaN

  if (!Number.isFinite(parsed)) return 0
  return Math.max(0, Math.trunc(parsed))
}

export function normalizeIncident(input: Incident): Incident {
  return {
    ...input,
    victimsSummary: incidentVictimsSummaryFromInput(input?.victimsSummary ?? {}),
  }
}

export interface IncidentVictimTotals {
  affected: number
  evacuated: number
  injured: number
  deceased: number
}

export function aggregateIncidentVictims(
  incidents: Array<Pick<Incident, "victimsSummary">>,
): IncidentVictimTotals {
  return incidents.reduce<IncidentVictimTotals>((totals, incident) => {
    const summary = incidentVictimsSummaryFromInput(incident.victimsSummary ?? {})

    return {
      affected: totals.affected + summary.totalAffected,
      evacuated: totals.evacuated + summary.totalEvacuated,
      injured: totals.injured + summary.totalInjured,
      deceased: totals.deceased + summary.totalDeceased,
    }
  }, {
    affected: 0,
    evacuated: 0,
    injured: 0,
    deceased: 0,
  })
}
