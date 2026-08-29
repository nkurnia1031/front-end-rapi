import type { IncidentLocation, VictimsSummary } from "@/types/entities"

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
  const defaults = { ...DEFAULT_INCIDENT_VICTIMS_SUMMARY, ...fallback }

  return {
    totalAffected: input.totalAffected ?? defaults.totalAffected,
    totalEvacuated: input.totalEvacuated ?? defaults.totalEvacuated,
    totalInjured: input.totalInjured ?? defaults.totalInjured,
    totalDeceased: input.totalDeceased ?? defaults.totalDeceased,
  }
}
