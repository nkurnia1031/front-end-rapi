import { ApiRepository, BaseService } from "./BaseApi"
import type { Incident } from "@/types/entities"

class IncidentRepository extends ApiRepository<Incident> {
  constructor() {
    super("Incidents")
  }

  async getByStatus(status: Incident["status"]): Promise<Incident[]> {
    return this.getAll({ status })
  }

  async getByCategory(category: Incident["category"]): Promise<Incident[]> {
    return this.getAll({ category })
  }

  async getBySeverity(level: Incident["severityLevel"]): Promise<Incident[]> {
    return this.getAll({ severityLevel: level })
  }

  async getByVariant(variant: "active" | "critical"): Promise<Incident[]> {
    return this.getAll({ variant })
  }
}

class IncidentService extends BaseService<Incident> {
  protected override repository: IncidentRepository

  constructor(repository: IncidentRepository) {
    super(repository)
    this.repository = repository
  }

  async getByStatus(status: Incident["status"]): Promise<Incident[]> {
    return this.repository.getByStatus(status)
  }

  async getByCategory(category: Incident["category"]): Promise<Incident[]> {
    return this.repository.getByCategory(category)
  }

  async getBySeverity(level: Incident["severityLevel"]): Promise<Incident[]> {
    return this.repository.getBySeverity(level)
  }

  async getActiveIncidents(): Promise<Incident[]> {
    return this.repository.getByVariant("active")
  }

  async getCriticalIncidents(): Promise<Incident[]> {
    return this.repository.getByVariant("critical")
  }

  async search(query: string): Promise<Incident[]> {
    return this.repository.getAll({ q: query })
  }
}

let instance: IncidentService | null = null

export function getIncidentService(): IncidentService {
  if (!instance) {
    instance = new IncidentService(new IncidentRepository())
  }
  return instance
}
