const DEFAULT_API_BASE_URL = "http://localhost/2026/rapi/api-server"
const AUTH_TOKEN_STORAGE_KEY = "rapi.jwt"

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, "")
}

export function getBffBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_BFF_BASE_URL || "/api/bff").replace(/\/+$/, "")
}

export function getLoginApiPath(): string {
  return process.env.NEXT_PUBLIC_LOGIN_API_URL || process.env.NEXT_PUBLIC_LOGIN_API_PATH || "ApiLogin"
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return

  if (token) {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
  } else {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
  }
}

export interface BaseRepository<T extends { id: string }> {
  getAll(params?: Record<string, string | number | boolean | undefined>): Promise<T[]>
  getById(id: string): Promise<T | undefined>
  create(entity: T): Promise<T>
  update(id: string, partial: Partial<T>): Promise<T | undefined>
  delete(id: string): Promise<boolean>
  query(predicate: (entity: T) => boolean): Promise<T[]>
}

export interface IndexApiPayload<T> {
  fields: unknown[]
  data: T[]
  meta?: ListResponseMeta
  filter: unknown[]
  primary: string
  request: Record<string, unknown>
  tambahan: Record<string, unknown>
}

export type ListLimit = 10 | 50 | "all"

export interface ListQueryParams {
  page?: number
  limit?: ListLimit
  search?: string
  sortBy?: string
  sortWith?: "ASC" | "DESC"
  filters?: Record<string, string | number | boolean | undefined>
}

export interface ListResponseMeta {
  page: number
  limit: number | "all"
  total: number
  totalPages: number
  offset?: number
  allLimitedTo?: number | null
}

export interface ListResult<T> {
  data: T[]
  meta: ListResponseMeta
  raw: ApiEnvelope<IndexApiPayload<T>>
}

export interface CrudPayload<T> {
  msg: string
  filter?: unknown[]
  data?: T
}

export interface ApiEnvelope<T> {
  status: boolean
  data: T
}

export function requireCrudData<T>(envelope: ApiEnvelope<CrudPayload<T>>, action: string): T {
  const data = envelope?.data?.data

  if (data === undefined || data === null) {
    throw new Error(envelope?.data?.msg || `Server tidak mengembalikan data setelah ${action}.`)
  }

  return data
}

export class ApiRequestError extends Error {
  status: number
  payload: unknown

  constructor(message: string, status: number, payload: unknown) {
    super(message)
    this.name = "ApiRequestError"
    this.status = status
    this.payload = payload
  }
}

function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
  const isAbsoluteUrl = /^[a-z][a-z\d+\-.]*:\/\//i.test(path)
  const url = isAbsoluteUrl ? new URL(path) : new URL(path.replace(/^\/+/, ""), `${getApiBaseUrl()}/`)

  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value))
    }
  }

  return url.toString()
}

function buildBffUrl(resource: string, params?: Record<string, string | number | boolean | undefined>): string {
  const base = getBffBaseUrl()
  const isAbsoluteUrl = /^[a-z][a-z\d+\-.]*:\/\//i.test(base)
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const url = isAbsoluteUrl
    ? new URL(`${base}/${encodeURIComponent(resource)}`)
    : new URL(`${base}/${encodeURIComponent(resource)}`, origin)

  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value))
    }
  }

  return url.toString()
}

export function buildListRequestParams(query: ListQueryParams = {}): Record<string, string | number | boolean | undefined> {
  return {
    page: query.page ?? 1,
    limit: query.limit ?? 10,
    q: query.search,
    SortBy: query.sortBy,
    SortWith: query.sortWith,
    ...(query.filters || {}),
  }
}

export function normalizeListMeta<T>(
  envelope: ApiEnvelope<IndexApiPayload<T>>,
  fallback: Required<Pick<ListQueryParams, "page" | "limit">>
): ListResponseMeta {
  const rows = Array.isArray(envelope.data?.data) ? envelope.data.data : []
  const meta = envelope.data?.meta
  const page = Number(meta?.page || fallback.page || 1)
  const limit = meta?.limit || fallback.limit
  const total = Number(meta?.total ?? rows.length)
  const totalPages = limit === "all" ? 1 : Math.max(1, Number(meta?.totalPages || Math.ceil(total / Number(limit || 1))))

  return {
    page,
    limit,
    total,
    totalPages,
    offset: meta?.offset,
    allLimitedTo: meta?.allLimitedTo,
  }
}

function responseMessage(payload: any, fallback: string): string {
  return payload?.data?.msg || payload?.message || payload?.error || fallback
}

function appendFormValue(formData: FormData, key: string, value: unknown) {
  if (value === undefined) return

  if (value === null) {
    formData.append(key, "")
    return
  }

  if (typeof Blob !== "undefined" && value instanceof Blob) {
    formData.append(key, value)
    return
  }

  if (value instanceof Date) {
    formData.append(key, value.toISOString())
    return
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => appendFormValue(formData, `${key}[${index}]`, item))
    return
  }

  if (typeof value === "object") {
    for (const [childKey, childValue] of Object.entries(value as Record<string, unknown>)) {
      appendFormValue(formData, `${key}[${childKey}]`, childValue)
    }
    return
  }

  formData.append(key, String(value))
}

export function toFormData(payload: Record<string, unknown> = {}): FormData {
  const formData = new FormData()

  for (const [key, value] of Object.entries(payload)) {
    appendFormValue(formData, key, value)
  }

  return formData
}

function normalizePostBody(body: BodyInit | null | undefined): BodyInit {
  if (typeof FormData === "undefined") {
    return body ?? ""
  }

  if (!body) {
    return new FormData()
  }

  if (body instanceof FormData) {
    return body
  }

  if (body instanceof URLSearchParams) {
    return toFormData(Object.fromEntries(body.entries()))
  }

  if (typeof body === "string") {
    try {
      const parsed = JSON.parse(body)
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return toFormData(parsed as Record<string, unknown>)
      }
    } catch {
      // Keep non-JSON string bodies as-is.
    }
  }

  return body
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { params?: Record<string, string | number | boolean | undefined> } = {}
): Promise<T> {
  const { params, ...requestOptions } = options
  const headers = new Headers(requestOptions.headers)
  const token = getAuthToken()
  const method = (requestOptions.method || "GET").toUpperCase()
  const body = method === "POST" ? normalizePostBody(requestOptions.body) : requestOptions.body

  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData
  if (body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const response = await fetch(buildUrl(path, params), {
    ...requestOptions,
    body,
    headers,
  })

  let payload: any = null
  const text = await response.text()

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = { status: false, data: { msg: text } }
    }
  }

  if (!response.ok || payload?.status === false) {
    if (response.status === 401) {
      invalidateAuthToken()
    }

    throw new ApiRequestError(
      responseMessage(payload, `Request failed with status ${response.status}`),
      response.status,
      payload
    )
  }

  return payload as T
}

const authInvalidationListeners = new Set<() => void>()

export function subscribeAuthInvalidation(listener: () => void): () => void {
  authInvalidationListeners.add(listener)
  return () => {
    authInvalidationListeners.delete(listener)
  }
}

function invalidateAuthToken() {
  setAuthToken(null)
  for (const listener of authInvalidationListeners) {
    listener()
  }
}

export async function bffFetch<T>(
  resource: string,
  options: RequestInit & { params?: Record<string, string | number | boolean | undefined> } = {}
): Promise<T> {
  const { params, ...requestOptions } = options
  const headers = new Headers(requestOptions.headers)
  const token = getAuthToken()

  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const isFormData = typeof FormData !== "undefined" && requestOptions.body instanceof FormData
  if (requestOptions.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const response = await fetch(buildBffUrl(resource, params), {
    ...requestOptions,
    headers,
  })

  let payload: any = null
  const text = await response.text()

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = { status: false, data: { msg: text } }
    }
  }

  if (!response.ok || payload?.status === false) {
    if (response.status === 401) {
      invalidateAuthToken()
    }

    throw new ApiRequestError(
      responseMessage(payload, `Request failed with status ${response.status}`),
      response.status,
      payload
    )
  }

  return payload as T
}

function deepMerge<T>(target: T, source: Partial<T>): T {
  const output: Record<string, unknown> = { ...(target as Record<string, unknown>) }

  for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
    const existing = output[key]

    if (
      value &&
      existing &&
      typeof value === "object" &&
      typeof existing === "object" &&
      !Array.isArray(value) &&
      !Array.isArray(existing)
    ) {
      output[key] = deepMerge(existing, value as Record<string, unknown>)
    } else {
      output[key] = value
    }
  }

  return output as T
}

export class ApiRepository<T extends { id: string }> implements BaseRepository<T> {
  protected resource: string
  protected apiEndpoint: string
  protected crudEndpoint: string

  constructor(resource: string) {
    this.resource = resource
    this.apiEndpoint = `${resource}-Api`
    this.crudEndpoint = `${resource}-CRUD`
  }

  async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<T[]> {
    const envelope = await bffFetch<ApiEnvelope<IndexApiPayload<T>>>(this.resource, {
      method: "GET",
      params: {
        limit: 1000,
        ...params,
      },
    })

    if (!Array.isArray(envelope?.data?.data)) {
      throw new Error(`Server tidak mengembalikan daftar data untuk ${this.resource}.`)
    }

    return envelope.data.data
  }

  async list(query: ListQueryParams = {}): Promise<ListResult<T>> {
    const params = buildListRequestParams(query)
    const envelope = await bffFetch<ApiEnvelope<IndexApiPayload<T>>>(this.resource, {
      method: "GET",
      params,
    })

    if (!Array.isArray(envelope?.data?.data)) {
      throw new Error(`Server tidak mengembalikan daftar data untuk ${this.resource}.`)
    }

    return {
      data: envelope.data.data,
      meta: normalizeListMeta(envelope, {
        page: query.page ?? 1,
        limit: query.limit ?? 10,
      }),
      raw: envelope,
    }
  }

  async getById(id: string): Promise<T | undefined> {
    const results = await this.getAll({ id, limit: 1 })
    return results[0]
  }

  async create(entity: T): Promise<T> {
    const { id: _clientGeneratedId, ...input } = entity
    const envelope = await apiFetch<ApiEnvelope<CrudPayload<T>>>(this.crudEndpoint, {
      method: "POST",
      body: JSON.stringify({ input }),
    })

    return requireCrudData(envelope, "pembuatan data")
  }

  async update(id: string, partial: Partial<T>): Promise<T | undefined> {
    const current = await this.getById(id)
    const input = current ? deepMerge(current, partial) : ({ ...partial, id } as T)
    const envelope = await apiFetch<ApiEnvelope<CrudPayload<T>>>(this.crudEndpoint, {
      method: "PUT",
      body: JSON.stringify({ key: id, input }),
    })

    return requireCrudData(envelope, "pembaruan data")
  }

  async delete(id: string): Promise<boolean> {
    await apiFetch<ApiEnvelope<CrudPayload<T>>>(this.crudEndpoint, {
      method: "DELETE",
      body: JSON.stringify({ key: id }),
    })

    return true
  }

  async query(predicate: (entity: T) => boolean): Promise<T[]> {
    const data = await this.getAll()
    return data.filter(predicate)
  }
}

export class BaseService<T extends { id: string }> {
  protected repository: BaseRepository<T>

  constructor(repository: BaseRepository<T>) {
    this.repository = repository
  }

  async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<T[]> {
    return this.repository.getAll(params)
  }

  async list(query: ListQueryParams = {}): Promise<ListResult<T>> {
    if ("list" in this.repository && typeof (this.repository as any).list === "function") {
      return (this.repository as any).list(query)
    }

    const data = await this.repository.getAll(buildListRequestParams(query))
    return {
      data,
      meta: {
        page: query.page ?? 1,
        limit: query.limit ?? 10,
        total: data.length,
        totalPages: 1,
      },
      raw: {
        status: true,
        data: {
          fields: [],
          data,
          filter: [],
          primary: "id",
          request: buildListRequestParams(query),
          tambahan: {},
        },
      },
    }
  }

  async getById(id: string): Promise<T | undefined> {
    return this.repository.getById(id)
  }

  async create(entity: T): Promise<T> {
    return this.repository.create(entity)
  }

  async update(id: string, partial: Partial<T>): Promise<T | undefined> {
    return this.repository.update(id, partial)
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id)
  }

  async query(predicate: (entity: T) => boolean): Promise<T[]> {
    return this.repository.query(predicate)
  }
}
