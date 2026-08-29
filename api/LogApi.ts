import { type ListQueryParams, type ListResult, bffFetch, type ApiEnvelope, type IndexApiPayload } from "./BaseApi"
import type { SystemLog } from "@/types/entities"

class LogRepository {
  async list(query: ListQueryParams = {}): Promise<ListResult<SystemLog>> {
    const params = {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      q: query.search,
      SortBy: query.sortBy,
      SortWith: query.sortWith,
      ...(query.filters || {}),
    }
    const envelope = await bffFetch<ApiEnvelope<IndexApiPayload<SystemLog>>>("Logs", {
      method: "GET",
      params,
    })
    const rows = Array.isArray(envelope.data.data) ? envelope.data.data : []
    const meta = envelope.data.meta || {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      total: rows.length,
      totalPages: 1,
    }

    return {
      data: rows,
      meta,
      raw: envelope,
    }
  }

  async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<SystemLog[]> {
    return (await this.list({ limit: "all", filters: params })).data
  }

  async getById(id: string): Promise<SystemLog | undefined> {
    return (await this.getAll({ idLog: id }))[0]
  }

  async create(): Promise<SystemLog> {
    throw new Error("Log bersifat read-only.")
  }

  async update(): Promise<SystemLog | undefined> {
    throw new Error("Log bersifat read-only.")
  }

  async delete(): Promise<boolean> {
    throw new Error("Log bersifat read-only.")
  }

  async query(predicate: (entity: SystemLog) => boolean): Promise<SystemLog[]> {
    return (await this.getAll()).filter(predicate)
  }
}

class LogService extends LogRepository {}

let instance: LogService | null = null

export function getLogService(): LogService {
  if (!instance) {
    instance = new LogService()
  }

  return instance
}
