import { ApiRepository, BaseService } from "./BaseApi"
import { normalizeEvacuationPoint } from "@/lib/entity-normalizers"
import type { EvacuationPoint } from "@/types/entities"

export { normalizeEvacuationPoint }

class EvacuationPointRepository extends ApiRepository<EvacuationPoint> {
  constructor() {
    super("EvacuationPoints")
  }

  override async getAll(params?: Record<string, string | number | boolean | undefined>): Promise<EvacuationPoint[]> {
    const items = await super.getAll(params)
    return items.map(normalizeEvacuationPoint)
  }

  override async getById(id: string): Promise<EvacuationPoint | undefined> {
    const item = await super.getById(id)
    return item ? normalizeEvacuationPoint(item) : undefined
  }

  override async create(data: EvacuationPoint): Promise<EvacuationPoint> {
    return normalizeEvacuationPoint(await super.create(data))
  }

  override async update(id: string, data: Partial<EvacuationPoint>): Promise<EvacuationPoint | undefined> {
    const item = await super.update(id, data)
    return item ? normalizeEvacuationPoint(item) : undefined
  }

  async getByStatus(status: EvacuationPoint["status"]): Promise<EvacuationPoint[]> {
    return this.getAll({ status })
  }

  async getByType(type: EvacuationPoint["type"]): Promise<EvacuationPoint[]> {
    return this.getAll({ type })
  }

  async getOperational(): Promise<EvacuationPoint[]> {
    return this.getAll({ variant: "operational" })
  }
}

class EvacuationPointService extends BaseService<EvacuationPoint> {
  protected override repository: EvacuationPointRepository

  constructor(repository: EvacuationPointRepository) {
    super(repository)
    this.repository = repository
  }

  async getByStatus(status: EvacuationPoint["status"]): Promise<EvacuationPoint[]> {
    return this.repository.getByStatus(status)
  }

  async getByType(type: EvacuationPoint["type"]): Promise<EvacuationPoint[]> {
    return this.repository.getByType(type)
  }

  async getOperational(): Promise<EvacuationPoint[]> {
    return this.repository.getOperational()
  }

  async search(query: string): Promise<EvacuationPoint[]> {
    return this.repository.getAll({ q: query })
  }
}

let instance: EvacuationPointService | null = null

export function getEvacuationPointService(): EvacuationPointService {
  if (!instance) {
    instance = new EvacuationPointService(new EvacuationPointRepository())
  }
  return instance
}
