import { ApiRepository, BaseService, apiFetch, getApiBaseUrl, getAuthToken, type ApiEnvelope, type CrudPayload } from "./BaseApi"
import type { IncidentPhoto } from "@/types/entities"

function normalizePhotoUrl(photo: IncidentPhoto): IncidentPhoto {
  if (photo.mediaType === "video") {
    return {
      ...photo,
      url: `${getApiBaseUrl()}/IncidentMedia-Api?photoId=${encodeURIComponent(photo.id)}`,
      thumbnailUrl: photo.thumbnailUrl ? `${getApiBaseUrl()}/IncidentMedia-Api?photoId=${encodeURIComponent(photo.id)}&kind=thumbnail` : undefined,
    }
  }
  if (
    !photo.url ||
    /^[a-z][a-z\d+\-.]*:\/\//i.test(photo.url) ||
    photo.url.startsWith("data:") ||
    photo.url.startsWith("blob:") ||
    photo.url.startsWith("/")
  ) {
    return photo
  }

  return {
    ...photo,
    url: `${getApiBaseUrl()}/upload/${photo.url}`,
  }
}

export async function getIncidentMediaBlob(photoId: string, kind: "media" | "thumbnail" = "media"): Promise<Blob> {
  const headers = new Headers({ Accept: kind === "thumbnail" ? "image/jpeg" : "video/*,image/*" })
  const token = getAuthToken()
  if (token) headers.set("Authorization", `Bearer ${token}`)
  const url = new URL(`${getApiBaseUrl()}/IncidentMedia-Api`)
  url.searchParams.set("photoId", photoId)
  if (kind === "thumbnail") url.searchParams.set("kind", "thumbnail")
  const response = await fetch(url, { headers, cache: "no-store" })
  if (!response.ok) throw new Error(`Media tidak dapat dimuat (${response.status}).`)
  return response.blob()
}

class PhotoRepository extends ApiRepository<IncidentPhoto> {
  constructor() {
    super("Photos")
  }

  async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<IncidentPhoto[]> {
    const photos = await super.getAll(params)
    return photos.map(normalizePhotoUrl)
  }

  async create(entity: IncidentPhoto): Promise<IncidentPhoto> {
    return normalizePhotoUrl(await super.create(entity))
  }

  async createWithFile(input: Omit<IncidentPhoto, "url">, file: File): Promise<IncidentPhoto> {
    const formData = new FormData()
    formData.append("input[id]", input.id)
    formData.append("input[incidentId]", input.incidentId)
    formData.append("input[url]", file)
    formData.append("input[caption]", input.caption || "")
    formData.append("input[mediaType]", input.mediaType || (file.type.startsWith("video/") ? "video" : "photo"))
    formData.append("input[mimeType]", input.mimeType || file.type)
    if (input.durationSeconds !== undefined) formData.append("input[durationSeconds]", String(input.durationSeconds))
    if (input.thumbnailUrl) formData.append("input[thumbnailUrl]", input.thumbnailUrl)
    formData.append("input[uploadState]", input.uploadState || "ready")
    formData.append("input[uploadedAt]", input.uploadedAt)
    formData.append("input[uploadedBy]", input.uploadedBy)
    formData.append("input[createdAt]", input.createdAt)
    formData.append("input[updatedAt]", input.updatedAt)

    const envelope = await apiFetch<ApiEnvelope<CrudPayload<IncidentPhoto>>>("IncidentMedia-CRUD", {
      method: "POST",
      body: formData,
    })

    return normalizePhotoUrl(envelope.data.data || ({
      ...input,
      url: URL.createObjectURL(file),
      mediaType: input.mediaType || (file.type.startsWith("video/") ? "video" : "photo"),
      mimeType: input.mimeType || file.type,
      uploadState: input.uploadState || "ready",
    } as IncidentPhoto))
  }

  async getByIncidentId(incidentId: string): Promise<IncidentPhoto[]> {
    return this.getAll({ incidentId })
  }
}

class PhotoService extends BaseService<IncidentPhoto> {
  protected override repository: PhotoRepository

  constructor(repository: PhotoRepository) {
    super(repository)
    this.repository = repository
  }

  async getByIncidentId(incidentId: string): Promise<IncidentPhoto[]> {
    return this.repository.getByIncidentId(incidentId)
  }

  async createWithFile(input: Omit<IncidentPhoto, "url">, file: File): Promise<IncidentPhoto> {
    return this.repository.createWithFile(input, file)
  }

  async getCountByIncident(incidentId: string): Promise<number> {
    const photos = await this.getByIncidentId(incidentId)
    return photos.length
  }
}

let instance: PhotoService | null = null

export function getPhotoService(): PhotoService {
  if (!instance) {
    instance = new PhotoService(new PhotoRepository())
  }
  return instance
}
