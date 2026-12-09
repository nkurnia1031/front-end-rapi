import { ApiRepository, BaseService } from "./BaseApi"
import { normalizeShelter } from "@/lib/entity-normalizers"
import type { Shelter } from "@/types/entities"

export { normalizeShelter }

class ShelterRepository extends ApiRepository<Shelter> {
  constructor() {
    super("Shelters")
  }

  override async getAll(params?: Record<string, string | number | boolean | undefined>): Promise<Shelter[]> {
    const items = await super.getAll(params)
    return items.map(normalizeShelter)
  }

  override async getById(id: string): Promise<Shelter | undefined> {
    const item = await super.getById(id)
    return item ? normalizeShelter(item) : undefined
  }

  override async create(data: Shelter): Promise<Shelter> {
    return normalizeShelter(await super.create(data))
  }

  override async update(id: string, data: Partial<Shelter>): Promise<Shelter | undefined> {
    const item = await super.update(id, data)
    return item ? normalizeShelter(item) : undefined
  }

  async getByStatus(status: Shelter["status"]): Promise<Shelter[]> {
    return this.getAll({ status })
  }

  async getByType(type: Shelter["type"]): Promise<Shelter[]> {
    return this.getAll({ type })
  }

  async getActive(): Promise<Shelter[]> {
    return this.getAll({ variant: "active" })
  }
}

class ShelterService extends BaseService<Shelter> {
  protected override repository: ShelterRepository

  constructor(repository: ShelterRepository) {
    super(repository)
    this.repository = repository
  }

  async getByStatus(status: Shelter["status"]): Promise<Shelter[]> {
    return this.repository.getByStatus(status)
  }

  async getByType(type: Shelter["type"]): Promise<Shelter[]> {
    return this.repository.getByType(type)
  }

  async getActive(): Promise<Shelter[]> {
    return this.repository.getActive()
  }

  async search(query: string): Promise<Shelter[]> {
    return this.repository.getAll({ q: query })
  }
}

let instance: ShelterService | null = null

export function getShelterService(): ShelterService {
  if (!instance) {
    instance = new ShelterService(new ShelterRepository())
  }
  return instance
}
