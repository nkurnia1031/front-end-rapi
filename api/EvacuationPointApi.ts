import { ApiRepository, BaseService } from "./BaseApi"
import type { EvacuationPoint } from "@/types/entities"

class EvacuationPointRepository extends ApiRepository<EvacuationPoint> {
  constructor() {
    super("EvacuationPoints")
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
