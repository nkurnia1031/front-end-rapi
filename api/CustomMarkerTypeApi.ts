import { ApiRepository, BaseService } from "./BaseApi"
import type {
  CustomMarkerAttribute,
  CustomMarkerAttributeType,
  CustomMarkerIconType,
  CustomMarkerShape,
  CustomMarkerType,
} from "@/types/entities"

const ATTRIBUTE_TYPES: CustomMarkerAttributeType[] = ["text", "number", "select", "boolean", "date"]
const ICON_TYPES: CustomMarkerIconType[] = ["emoji", "color", "svg"]
const SHAPES: CustomMarkerShape[] = ["circle", "square", "teardrop"]

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function asBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value === 1
  return ["1", "true", "yes", "on"].includes(String(value || "").trim().toLowerCase())
}

function normalizeAttributes(value: unknown): CustomMarkerAttribute[] {
  let candidate = value

  if (typeof candidate === "string") {
    try {
      candidate = JSON.parse(candidate)
    } catch {
      candidate = []
    }
  }

  if (!Array.isArray(candidate)) return []

  return candidate.flatMap((item) => {
    const attribute = asObject(item)
    const key = String(attribute.key || "").trim()
    if (!key) return []

    const typeValue = String(attribute.type || "text") as CustomMarkerAttributeType
    const type = ATTRIBUTE_TYPES.includes(typeValue) ? typeValue : "text"
    const options = Array.isArray(attribute.options)
      ? attribute.options.map((option) => String(option)).filter(Boolean)
      : undefined

    return [{
      key,
      label: String(attribute.label || key),
      type,
      required: asBoolean(attribute.required),
      ...(options && options.length > 0 ? { options } : {}),
      ...(attribute.defaultValue !== undefined ? { defaultValue: attribute.defaultValue } : {}),
      ...(attribute.placeholder !== undefined ? { placeholder: String(attribute.placeholder) } : {}),
    }]
  })
}

export function normalizeCustomMarkerType(value: unknown): CustomMarkerType {
  const record = asObject(value)
  const iconTypeValue = String(record.iconType || "emoji") as CustomMarkerIconType
  const shapeValue = String(record.markerShape || "circle") as CustomMarkerShape
  const color = String(record.color || "#0f766e")

  return {
    ...(record as Partial<CustomMarkerType>),
    id: String(record.id || ""),
    createdAt: String(record.createdAt || ""),
    updatedAt: String(record.updatedAt || record.createdAt || ""),
    name: String(record.name || "Jenis marker tanpa nama"),
    description: String(record.description || ""),
    iconType: ICON_TYPES.includes(iconTypeValue) ? iconTypeValue : "emoji",
    icon: String(record.icon || "📍"),
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : "#0f766e",
    markerShape: SHAPES.includes(shapeValue) ? shapeValue : "circle",
    attributes: normalizeAttributes(record.attributes),
    isActive: asBoolean(record.isActive),
    createdBy: String(record.createdBy || ""),
  }
}

class CustomMarkerTypeRepository extends ApiRepository<CustomMarkerType> {
  constructor() {
    super("CustomMarkerTypes")
  }

  override async getAll(params: Record<string, string | number | boolean | undefined> = {}): Promise<CustomMarkerType[]> {
    const types = await super.getAll(params)
    return types.map(normalizeCustomMarkerType)
  }

  override async getById(id: string): Promise<CustomMarkerType | undefined> {
    const type = await super.getById(id)
    return type ? normalizeCustomMarkerType(type) : undefined
  }

  override async create(entity: CustomMarkerType): Promise<CustomMarkerType> {
    return normalizeCustomMarkerType(await super.create(entity))
  }

  override async update(id: string, partial: Partial<CustomMarkerType>): Promise<CustomMarkerType | undefined> {
    const type = await super.update(id, partial)
    return type ? normalizeCustomMarkerType(type) : undefined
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
