import type { CustomMarkerAttribute } from "../types/entities"

const CUSTOM_MARKER_ATTRIBUTE_KEY_PATTERN = /^[a-zA-Z_][a-zA-Z0-9_]*$/

export function isValidCustomMarkerAttributeKey(key: string): boolean {
  return CUSTOM_MARKER_ATTRIBUTE_KEY_PATTERN.test(key)
}

export function validateCustomMarkerAttributes(attributes: CustomMarkerAttribute[]): string[] {
  const errors: string[] = []
  const keys = new Set<string>()

  attributes.forEach((attribute, index) => {
    const position = index + 1
    const key = attribute.key.trim()
    const label = attribute.label.trim()
    const normalizedKey = key.toLowerCase()

    if (!key) {
      errors.push(`Atribut ${position}: kunci wajib diisi`)
    } else if (!isValidCustomMarkerAttributeKey(key)) {
      errors.push(`Atribut ${position}: format kunci tidak valid`)
    }

    if (normalizedKey && keys.has(normalizedKey)) {
      errors.push(`Atribut ${position}: kunci duplikat`)
    }
    if (normalizedKey) keys.add(normalizedKey)

    if (!label) {
      errors.push(`Atribut ${position}: label wajib diisi`)
    }

    if (attribute.type === "select") {
      const options = (attribute.options ?? []).map((option) => option.trim()).filter(Boolean)
      const normalizedOptions = new Set<string>()

      if (options.length === 0) {
        errors.push(`Atribut ${position}: tipe pilihan membutuhkan opsi`)
      }

      options.forEach((option) => {
        const normalizedOption = option.toLowerCase()
        if (normalizedOptions.has(normalizedOption)) {
          errors.push(`Atribut ${position}: opsi pilihan duplikat`)
        }
        normalizedOptions.add(normalizedOption)
      })
    }
  })

  return errors
}

export function normalizeCustomMarkerAttributes(
  attributes: CustomMarkerAttribute[]
): CustomMarkerAttribute[] {
  return attributes.map((attribute) => ({
    ...attribute,
    key: attribute.key.trim(),
    label: attribute.label.trim(),
    options: attribute.type === "select"
      ? (attribute.options ?? []).map((option) => option.trim()).filter(Boolean)
      : undefined,
    placeholder: attribute.placeholder?.trim() || undefined,
  }))
}

export function defaultCustomMarkerAttributeValues(
  attributes: CustomMarkerAttribute[]
): Record<string, unknown> {
  return attributes.reduce<Record<string, unknown>>((values, attribute) => {
    if (attribute.defaultValue !== undefined) {
      values[attribute.key] = attribute.defaultValue
    }
    return values
  }, {})
}

export function hasCustomMarkerAttributeValue(value: unknown): boolean {
  return value !== undefined && value !== null && (typeof value !== "string" || value.trim().length > 0)
}
