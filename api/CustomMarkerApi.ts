import { ApiRepository, BaseService, type ListQueryParams, type ListResult } from "./BaseApi"
import type { CustomMarker, CustomMarkerStatus } from "@/types/entities"
import { createEntityDraftId } from "./EntityFactory"

function numberOrZero(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function normalizeCustomMarker(marker: CustomMarker): CustomMarker {
  return {
    ...marker,
    location: {
      ...marker.location,
      latitude: numberOrZero(marker.location?.latitude),
      longitude: numberOrZero(marker.location?.longitude),
    },
  }
}

class CustomMarkerRepository extends ApiRepository<CustomMarker> {
  constructor() {
    super("CustomMarkers")
  }

  override async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<CustomMarker[]> {
    const markers = await super.getAll(params)
    return markers.map(normalizeCustomMarker)
  }

  override async list(query: ListQueryParams = {}): Promise<ListResult<CustomMarker>> {
    const result = await super.list(query)
    return {
      ...result,
      data: result.data.map(normalizeCustomMarker),
    }
  }

  override async getById(id: string): Promise<CustomMarker | undefined> {
    const marker = await super.getById(id)
    return marker ? normalizeCustomMarker(marker) : undefined
  }

  override async create(entity: CustomMarker): Promise<CustomMarker> {
    return normalizeCustomMarker(await super.create(normalizeCustomMarker(entity)))
  }

  override async update(id: string, partial: Partial<CustomMarker>): Promise<CustomMarker | undefined> {
    const marker = await super.update(id, partial)
    return marker ? normalizeCustomMarker(marker) : undefined
  }

  async getByMarkerTypeId(markerTypeId: string): Promise<CustomMarker[]> {
    return this.getAll({ markerTypeId })
  }

  async getByStatus(status: CustomMarkerStatus): Promise<CustomMarker[]> {
    return this.getAll({ status })
  }

  async getActiveMarkers(): Promise<CustomMarker[]> {
    return this.getAll({ variant: "active" })
  }
}

class CustomMarkerService extends BaseService<CustomMarker> {
  protected override repository: CustomMarkerRepository

  constructor(repository: CustomMarkerRepository) {
    super(repository)
    this.repository = repository
  }

  async getByMarkerTypeId(markerTypeId: string): Promise<CustomMarker[]> {
    return this.repository.getByMarkerTypeId(markerTypeId)
  }

  async getByStatus(status: CustomMarkerStatus): Promise<CustomMarker[]> {
    return this.repository.getByStatus(status)
  }

  async getActiveMarkers(): Promise<CustomMarker[]> {
    return this.repository.getActiveMarkers()
  }

  async searchByTitle(title: string): Promise<CustomMarker[]> {
    return this.repository.getAll({ q: title })
  }

  async getCountByMarkerType(markerTypeId: string): Promise<number> {
    const markers = await this.getByMarkerTypeId(markerTypeId)
    return markers.length
  }

  async countActiveByMarkerType(markerTypeId: string): Promise<number> {
    const markers = await this.repository.getAll({ markerTypeId, variant: "active" })
    return markers.length
  }

  async softDelete(id: string): Promise<CustomMarker | undefined> {
    return this.repository.update(id, { status: "archived" } as Partial<CustomMarker>)
  }

  async duplicate(id: string, createdBy: string): Promise<CustomMarker | undefined> {
    const original = await this.repository.getById(id)
    if (!original) return undefined

    return this.repository.create({
      ...original,
      id: createEntityDraftId("CM"),
      title: `${original.title} (Copy)`,
      status: "inactive",
      createdBy,
      updatedBy: createdBy,
    })
  }

  async validateLocationCoordinates(
    latitude: number,
    longitude: number
  ): Promise<{ valid: boolean; error?: string }> {
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return { valid: false, error: "Koordinat harus berupa angka" }
    }
    if (latitude < -90 || latitude > 90) {
      return { valid: false, error: "Latitude harus antara -90 dan 90" }
    }
    if (longitude < -180 || longitude > 180) {
      return { valid: false, error: "Longitude harus antara -180 dan 180" }
    }
    return { valid: true }
  }
}

const customMarkerRepository = new CustomMarkerRepository()
const customMarkerService = new CustomMarkerService(customMarkerRepository)

export default customMarkerService
export { CustomMarkerService, CustomMarkerRepository }
