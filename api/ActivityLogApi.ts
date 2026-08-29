import { ApiRepository, BaseService } from "./BaseApi"
import type { ActivityLog, ActivityLogType } from "@/types/entities"

class ActivityLogRepository extends ApiRepository<ActivityLog> {
  constructor() {
    super("ActivityLogs")
  }

  async getByIncidentId(incidentId: string): Promise<ActivityLog[]> {
    return this.getAll({ incidentId })
  }

  async getByType(type: ActivityLogType): Promise<ActivityLog[]> {
    return this.getAll({ type })
  }
}

class ActivityLogService extends BaseService<ActivityLog> {
  protected override repository: ActivityLogRepository

  constructor(repository: ActivityLogRepository) {
    super(repository)
    this.repository = repository
  }

  async getByIncidentId(incidentId: string): Promise<ActivityLog[]> {
    const logs = await this.repository.getByIncidentId(incidentId)
    return logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  async getByType(type: ActivityLogType): Promise<ActivityLog[]> {
    return this.repository.getByType(type)
  }

  async getCountByIncident(incidentId: string): Promise<number> {
    const logs = await this.getByIncidentId(incidentId)
    return logs.length
  }
}

let instance: ActivityLogService | null = null

export function getActivityLogService(): ActivityLogService {
  if (!instance) {
    instance = new ActivityLogService(new ActivityLogRepository())
  }
  return instance
}
