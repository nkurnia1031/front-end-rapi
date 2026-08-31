"use client"

import { useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CustomMarkerAttributeBuilder } from "./custom-marker-attribute-builder"
import type { CustomMarkerType, CustomMarkerAttribute, CustomMarkerShape, CustomMarkerIconType } from "@/types/entities"
import { CUSTOM_MARKER_SHAPES, CUSTOM_MARKER_ICON_TYPES, CUSTOM_MARKER_SHAPE_LABELS, CUSTOM_MARKER_ICON_TYPE_LABELS } from "@/types/entities"
import { toast } from "sonner"
import {
  normalizeCustomMarkerAttributes,
  validateCustomMarkerAttributes,
} from "@/lib/custom-marker-validation"

interface CustomMarkerTypeFormProps {
  type?: CustomMarkerType
  onSubmit: (type: Omit<CustomMarkerType, "id" | "createdAt" | "updatedAt">) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const EMOJI_PRESETS = ["📦", "🏥", "🚨", "💧", "🍽️", "⚠️", "📍", "🏘️", "🚑", "🔥"]
const COLOR_PRESETS = ["#3B82F6", "#EF4444", "#F59E0B", "#06B6D4", "#8B5CF6", "#EC4899", "#10B981", "#F97316"]

function createTypeFormData(type?: CustomMarkerType): Partial<CustomMarkerType> {
  return {
    name: type?.name ?? "",
    description: type?.description ?? "",
    iconType: type?.iconType ?? "emoji",
    icon: type?.icon ?? "📦",
    color: type?.color ?? "#3B82F6",
    markerShape: type?.markerShape ?? "circle",
    attributes: type?.attributes ? type.attributes.map((attribute) => ({ ...attribute })) : [],
    isActive: type?.isActive ?? true,
    createdBy: type?.createdBy ?? "USR-001",
  }
}

export function CustomMarkerTypeForm({
  type,
  onSubmit,
  onCancel,
  isLoading,
}: CustomMarkerTypeFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [formData, setFormData] = useState<Partial<CustomMarkerType>>(() => createTypeFormData(type))

  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name?.trim()) {
      newErrors.name = "Nama wajib diisi"
    }
    if (!formData.description?.trim()) {
      newErrors.description = "Deskripsi wajib diisi"
    }
    if (!formData.icon?.trim()) {
      newErrors.icon = "Ikon wajib diisi"
    }
    if (!formData.color?.trim()) {
      newErrors.color = "Warna wajib diisi"
    }
    if (!formData.markerShape) {
      newErrors.markerShape = "Bentuk wajib dipilih"
    }

    const attrErrors = validateCustomMarkerAttributes(formData.attributes ?? [])

    if (attrErrors.length > 0) {
      newErrors.attributes = attrErrors.join("; ")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      toast.error("Periksa kembali isian yang ditandai")
      window.setTimeout(() => {
        const invalidField = formRef.current?.querySelector<HTMLElement>(".border-red-500")
        const firstField = formRef.current?.querySelector<HTMLElement>("input, textarea, button")
        const focusTarget = invalidField || firstField
        focusTarget?.focus()
      }, 0)
      return
    }

    try {
      const attributes = normalizeCustomMarkerAttributes(formData.attributes ?? [])
      await onSubmit({
        ...formData,
        name: formData.name?.trim() ?? "",
        description: formData.description?.trim() ?? "",
        icon: formData.icon?.trim() ?? "",
        attributes,
      } as Omit<CustomMarkerType, "id" | "createdAt" | "updatedAt">)
      toast.success(type ? "Jenis marker berhasil diperbarui" : "Jenis marker berhasil dibuat")
    } catch (error) {
      toast.error("Gagal menyimpan jenis marker")
      console.error(error)
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi dasar</CardTitle>
          <CardDescription>Tentukan nama dan deskripsi jenis marker</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nama jenis marker *</Label>
            <Input
              id="name"
              placeholder="Contoh: Titik Distribusi Bantuan"
              value={formData.name ?? ""}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={isLoading}
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi *</Label>
            <Textarea
              id="description"
              placeholder="Jelaskan fungsi jenis marker ini"
              value={formData.description ?? ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isLoading}
              className={errors.description ? "border-red-500" : ""}
              rows={3}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Icon & Color */}
      <Card>
        <CardHeader>
          <CardTitle>Ikon dan tampilan</CardTitle>
          <CardDescription>Pilih gaya ikon dan warna marker</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="iconType">Tipe ikon *</Label>
              <Select
                value={formData.iconType ?? "emoji"}
                onValueChange={(value) => setFormData({ ...formData, iconType: value as CustomMarkerIconType })}
                disabled={isLoading}
              >
                <SelectTrigger id="iconType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CUSTOM_MARKER_ICON_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {CUSTOM_MARKER_ICON_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="markerShape">Bentuk marker *</Label>
              <Select
                value={formData.markerShape ?? "circle"}
                onValueChange={(value) => setFormData({ ...formData, markerShape: value as CustomMarkerShape })}
                disabled={isLoading}
              >
                <SelectTrigger id="markerShape">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CUSTOM_MARKER_SHAPES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {CUSTOM_MARKER_SHAPE_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Icon Selection */}
          {formData.iconType === "emoji" && (
            <div className="space-y-2">
              <Label>Pilih emoji *</Label>
              <div className="flex flex-wrap gap-2" aria-label="Pilihan emoji">
                {EMOJI_PRESETS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: emoji })}
                    className={`text-2xl p-2 rounded border-2 transition-all ${
                      formData.icon === emoji
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                    aria-label={`Pilih emoji ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <Input
                id="icon"
                placeholder="Atau tempel emoji lain"
                value={formData.icon ?? ""}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                disabled={isLoading}
                maxLength={2}
              />
            </div>
          )}

          {formData.iconType === "svg" && (
            <div className="space-y-2">
              <Label htmlFor="icon">Referensi ikon SVG *</Label>
              <Input
                id="icon"
                placeholder="Masukkan referensi ikon SVG"
                value={formData.icon ?? ""}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Gunakan referensi ikon yang sudah disetujui aplikasi.
              </p>
            </div>
          )}

          {/* Color Selection */}
          {formData.iconType === "color" && (
            <div className="space-y-2">
              <Label>Pilih warna *</Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: color, color })}
                    className={`w-12 h-12 rounded border-2 transition-all ${
                      formData.icon === color ? "border-foreground scale-110" : "border-border"
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                    aria-label={`Pilih warna ${color}`}
                  />
                ))}
              </div>
              <Input
                type="color"
                value={formData.color ?? "#3B82F6"}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                disabled={isLoading}
              />
            </div>
          )}

          {errors.icon && <p className="text-sm text-red-500">{errors.icon}</p>}
          {errors.color && <p className="text-sm text-red-500">{errors.color}</p>}
          {errors.markerShape && <p className="text-sm text-red-500">{errors.markerShape}</p>}
        </CardContent>
      </Card>

      {/* Custom Attributes */}
      <Card>
        <CardHeader>
          <CardTitle>Atribut kustom</CardTitle>
          <CardDescription>Tentukan field data kustom untuk marker</CardDescription>
        </CardHeader>
        <CardContent>
          <CustomMarkerAttributeBuilder
            attributes={formData.attributes ?? []}
            onChange={(attributes) => setFormData({ ...formData, attributes })}
          />
          {errors.attributes && <p className="text-sm text-red-500 mt-3">{errors.attributes}</p>}
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex gap-3 justify-end">
        <Button
          type="button"
          onClick={onCancel}
          variant="outline"
          disabled={isLoading}
        >
          Batal
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="gap-2"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {type ? "Perbarui" : "Buat"} jenis marker
        </Button>
      </div>
    </form>
  )
}
