import { ApiRepository, BaseService } from "./BaseApi"
import type { Incident } from "@/types/entities"
import { normalizeIncident } from "@/lib/incident-contract"

class IncidentRepository extends ApiRepository<Incident> {
  constructor() {
    super("Incidents")
  }

  override async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<Incident[]> {
    const incidents = await super.getAll(params)
    return incidents.map(normalizeIncident)
  }

  override async create(entity: Incident): Promise<Incident> {
    return normalizeIncident(await super.create(entity))
  }

  override async update(id: string, partial: Partial<Incident>): Promise<Incident | undefined> {
    const incident = await super.update(id, partial)
    return incident ? normalizeIncident(incident) : undefined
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
