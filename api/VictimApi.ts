import { ApiRepository, BaseService } from "./BaseApi"
import type { Victim } from "@/types/entities"

class VictimRepository extends ApiRepository<Victim> {
  constructor() {
    super("Victims")
  }

  async getByIncidentId(incidentId: string): Promise<Victim[]> {
    return this.getAll({ incidentId })
  }

  async getByCondition(status: Victim["conditionStatus"]): Promise<Victim[]> {
    return this.getAll({ conditionStatus: status })
  }
}

class VictimService extends BaseService<Victim> {
  protected override repository: VictimRepository

  constructor(repository: VictimRepository) {
    super(repository)
    this.repository = repository
  }

  async getByIncidentId(incidentId: string): Promise<Victim[]> {
    return this.repository.getByIncidentId(incidentId)
  }

  async getByCondition(status: Victim["conditionStatus"]): Promise<Victim[]> {
    return this.repository.getByCondition(status)
  }

  async getSummaryByIncident(incidentId: string): Promise<{
    total: number
    safe: number
    injured: number
    missing: number
    deceased: number
  }> {
    const victims = await this.getByIncidentId(incidentId)

    return {
      total: victims.length,
      safe: victims.filter((v) => v.conditionStatus === "safe").length,
      injured: victims.filter((v) => v.conditionStatus === "injured").length,
      missing: victims.filter((v) => v.conditionStatus === "missing").length,
      deceased: victims.filter((v) => v.conditionStatus === "deceased").length,
    }
  }
}

let instance: VictimService | null = null

export function getVictimService(): VictimService {
  if (!instance) {
    instance = new VictimService(new VictimRepository())
  }
  return instance
}
