import type { EvacuationPoint, Shelter } from "../types/entities.ts"

function asBool(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value === 1
  return ["1", "true", "yes", "on"].includes(String(value ?? "").trim().toLowerCase())
}

function asNum(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function normalizeShelter(raw: Shelter): Shelter {
  const facilities = raw.facilities
  const capacity = raw.capacity
  const location = raw.location
  return {
    ...raw,
    ...(location
      ? {
          location: {
            ...location,
            latitude: asNum(location.latitude, 0),
            longitude: asNum(location.longitude, 0),
          },
        }
      : {}),
    ...(capacity
      ? {
          capacity: {
            ...capacity,
            total: asNum(capacity.total, 0),
            occupied: asNum(capacity.occupied, 0),
            available: asNum(capacity.available, Math.max(0, asNum(capacity.total, 0) - asNum(capacity.occupied, 0))),
          },
        }
      : {}),
    ...(facilities
      ? {
          facilities: {
            hasWater: asBool(facilities.hasWater),
            hasElectricity: asBool(facilities.hasElectricity),
            hasMedical: asBool(facilities.hasMedical),
            hasKitchen: asBool(facilities.hasKitchen),
            hasToilet: asBool(facilities.hasToilet),
            hasGenerator: asBool(facilities.hasGenerator),
            hasRadio: asBool(facilities.hasRadio),
          },
        }
      : {}),
  }
}

export function normalizeEvacuationPoint(raw: EvacuationPoint): EvacuationPoint {
  const accessibility = raw.accessibility
  const location = raw.location
  const capacity = raw.capacity
  return {
    ...raw,
    ...(capacity && typeof capacity === "object"
      ? {
          capacity: {
            ...capacity,
            estimatedCapacity: asNum(capacity.estimatedCapacity, 0),
            currentOccupancy: asNum(capacity.currentOccupancy, 0),
          },
        }
      : {}),
    ...(location
      ? {
          location: {
            ...location,
            latitude: asNum(location.latitude, 0),
            longitude: asNum(location.longitude, 0),
          },
        }
      : {}),
    ...(accessibility
      ? {
          accessibility: {
            vehicleAccess: asBool(accessibility.vehicleAccess),
            wheelchairAccessible: asBool(accessibility.wheelchairAccessible),
            floodProof: asBool(accessibility.floodProof),
            earthquakeResistant: asBool(accessibility.earthquakeResistant),
          },
        }
      : {}),
  }
}
