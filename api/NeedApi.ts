import { ApiRepository, BaseService } from "./BaseApi"
import type { Need, NeedDistributionHistory } from "@/types/entities"
import { createEntityDraftId } from "./EntityFactory"

class NeedRepository extends ApiRepository<Need> {
  constructor() {
    super("Needs")
  }

  async getByIncidentId(incidentId: string): Promise<Need[]> {
    return this.getAll({ incidentId })
  }

  async getByCategory(category: Need["category"]): Promise<Need[]> {
    return this.getAll({ category })
  }

  async getByPriority(priority: Need["priorityLevel"]): Promise<Need[]> {
    return this.getAll({ priorityLevel: priority })
  }
}

class NeedHistoryRepository extends ApiRepository<NeedDistributionHistory> {
  constructor() {
    super("NeedDistributionHistory")
  }

  async getByNeedId(needId: string): Promise<NeedDistributionHistory[]> {
    return this.getAll({ needId })
  }
}

class NeedService extends BaseService<Need> {
  protected override repository: NeedRepository
  private historyRepository: NeedHistoryRepository

  constructor(repository: NeedRepository, historyRepository: NeedHistoryRepository) {
    super(repository)
    this.repository = repository
    this.historyRepository = historyRepository
  }

  async getByIncidentId(incidentId: string): Promise<Need[]> {
    return this.repository.getByIncidentId(incidentId)
  }

  async getByCategory(category: Need["category"]): Promise<Need[]> {
    return this.repository.getByCategory(category)
  }

  async getByPriority(priority: Need["priorityLevel"]): Promise<Need[]> {
    return this.repository.getByPriority(priority)
  }

  async updateWithHistory(
    needId: string,
    partial: Partial<Need>,
    updatedBy: string,
    notes?: string
  ): Promise<Need | undefined> {
    const existing = await this.repository.getById(needId)
    if (!existing) return undefined

    await this.historyRepository.create({
      id: createEntityDraftId("NDH"),
      needId,
      changedAt: new Date().toISOString(),
      previousQuantityRequired: existing.quantityRequired,
      newQuantityRequired: partial.quantityRequired ?? existing.quantityRequired,
      previousQuantityFulfilled: existing.quantityFulfilled,
      newQuantityFulfilled: partial.quantityFulfilled ?? existing.quantityFulfilled,
      updatedBy,
      notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    return this.repository.update(needId, partial)
  }

  async getHistoryByNeedId(needId: string): Promise<NeedDistributionHistory[]> {
    return this.historyRepository.getByNeedId(needId)
  }

  async getFulfillmentByIncident(incidentId: string): Promise<{
    totalNeeds: number
    fulfilled: number
    percentage: number
  }> {
    const needs = await this.getByIncidentId(incidentId)
    const totalRequired = needs.reduce((sum, n) => sum + n.quantityRequired, 0)
    const totalFulfilled = needs.reduce((sum, n) => sum + n.quantityFulfilled, 0)

    return {
      totalNeeds: needs.length,
      fulfilled: totalFulfilled,
      percentage: totalRequired > 0 ? Math.round((totalFulfilled / totalRequired) * 100) : 0,
    }
  }
}

let instance: NeedService | null = null
let historyInstance: BaseService<NeedDistributionHistory> | null = null

export function getNeedService(): NeedService {
  if (!instance) {
    instance = new NeedService(new NeedRepository(), new NeedHistoryRepository())
  }
  return instance
}

export function getNeedDistributionHistoryService(): BaseService<NeedDistributionHistory> {
  if (!historyInstance) {
    historyInstance = new BaseService(new NeedHistoryRepository())
  }
  return historyInstance
}
