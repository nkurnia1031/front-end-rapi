import type {
  ConditionUpdate,
  DamagedFacility,
  ImpactedLivelihood,
  Incident,
} from "@/types/entities"

export const EMPTY_INCIDENT_IMPACT_LABEL = "Belum ada data"

export interface IncidentImpactData {
  damagedFacilities: DamagedFacility[]
  impactedLivelihoods: ImpactedLivelihood[]
  conditionUpdates: ConditionUpdate[]
}

function records<T>(value: unknown): T[] {
  if (!Array.isArray(value)) return []
  return value.filter((item) => item !== null && typeof item === "object") as T[]
}

export function getIncidentImpactData(incident: Pick<Incident, "damagedFacilities" | "impactedLivelihoods" | "conditionUpdates">): IncidentImpactData {
  return {
    damagedFacilities: records<DamagedFacility>(incident.damagedFacilities),
    impactedLivelihoods: records<ImpactedLivelihood>(incident.impactedLivelihoods),
    conditionUpdates: records<ConditionUpdate>(incident.conditionUpdates),
  }
}

export function getIncidentImpactSummary(incident: Pick<Incident, "damagedFacilities" | "impactedLivelihoods" | "conditionUpdates">) {
  const data = getIncidentImpactData(incident)
  return {
    damagedFacilities: data.damagedFacilities.length,
    impactedLivelihoods: data.impactedLivelihoods.length,
    conditionUpdates: data.conditionUpdates.length,
    hasData: data.damagedFacilities.length + data.impactedLivelihoods.length + data.conditionUpdates.length > 0,
  }
}

export function getImpactItemLabel(item: Pick<DamagedFacility | ImpactedLivelihood, "name" | "category">): string {
  return item.name?.trim() || item.category?.trim() || EMPTY_INCIDENT_IMPACT_LABEL
}
