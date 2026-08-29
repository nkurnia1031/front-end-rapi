import { ApiRepository, BaseService } from "./BaseApi"
import type { CustomMarkerType } from "@/types/entities"

class CustomMarkerTypeRepository extends ApiRepository<CustomMarkerType> {
  constructor() {
    super("CustomMarkerTypes")
  }

  async getActiveTypes(): Promise<CustomMarkerType[]> {
    return this.getAll({ variant: "active" })
  }
}

class CustomMarkerTypeService extends BaseService<CustomMarkerType> {
  protected override repository: CustomMarkerTypeRepository

  constructor(repository: CustomMarkerTypeRepository) {
    super(repository)
    this.repository = repository
  }

  async searchByName(name: string): Promise<CustomMarkerType[]> {
    return this.repository.getAll({ q: name })
  }

  async getActiveTypes(): Promise<CustomMarkerType[]> {
    return this.repository.getActiveTypes()
  }

  async validateName(name: string, excludeId?: string): Promise<boolean> {
    const existing = await this.repository.getAll({ q: name })
    return existing.every((type) => type.name.toLowerCase() !== name.toLowerCase() || type.id === excludeId)
  }

  async softDelete(id: string): Promise<CustomMarkerType | undefined> {
    return this.repository.update(id, { isActive: false } as Partial<CustomMarkerType>)
  }
}

const customMarkerTypeRepository = new CustomMarkerTypeRepository()
const customMarkerTypeService = new CustomMarkerTypeService(customMarkerTypeRepository)

export default customMarkerTypeService
export { CustomMarkerTypeService, CustomMarkerTypeRepository }
