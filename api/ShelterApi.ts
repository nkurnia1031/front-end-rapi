import { ApiRepository, BaseService } from "./BaseApi"
import type { Shelter } from "@/types/entities"

class ShelterRepository extends ApiRepository<Shelter> {
  constructor() {
    super("Shelters")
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
