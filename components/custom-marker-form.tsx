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
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { CustomMarker, CustomMarkerType, CustomMarkerStatus, CustomMarkerAttribute } from "@/types/entities"
import { CUSTOM_MARKER_STATUSES, CUSTOM_MARKER_STATUS_LABELS } from "@/types/entities"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  defaultCustomMarkerAttributeValues,
  hasCustomMarkerAttributeValue,
} from "@/lib/custom-marker-validation"

interface CustomMarkerFormProps {
  marker?: CustomMarker
  markerTypes: CustomMarkerType[]
  onSubmit: (marker: Omit<CustomMarker, "id" | "createdAt" | "updatedAt">) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
  initialCoords?: { lat: number; lng: number } | null
  userId?: string
}

function createMarkerFormData(
  marker: CustomMarker | undefined,
  initialCoords?: { lat: number; lng: number } | null,
  userId?: string,
  markerTypes: CustomMarkerType[] = []
): Partial<CustomMarker> {
  const markerType = marker ? markerTypes.find((type) => type.id === marker.markerTypeId) : undefined

  return {
    markerTypeId: marker?.markerTypeId ?? "",
    title: marker?.title ?? "",
    description: marker?.description ?? "",
    location: marker?.location ?? {
      province: "Riau",
      city: "Dumai",
      district: "",
      fullAddress: "",
      latitude: initialCoords?.lat ?? 0,
      longitude: initialCoords?.lng ?? 0,
    },
    attributeValues: marker?.attributeValues ?? defaultCustomMarkerAttributeValues(markerType?.attributes ?? []),
    status: marker?.status ?? "active",
    notes: marker?.notes ?? "",
    createdBy: marker?.createdBy ?? userId ?? "USR-001",
    updatedBy: userId ?? "USR-001",
  }
}

export function CustomMarkerForm({
  marker,
  markerTypes,
  onSubmit,
  onCancel,
  isLoading,
  initialCoords,
  userId,
}: CustomMarkerFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [formData, setFormData] = useState<Partial<CustomMarker>>(() =>
    createMarkerFormData(marker, initialCoords, userId, markerTypes)
  )

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const effectiveLoading = Boolean(isLoading || isSubmitting)
  const selectedMarkerType = markerTypes.find((t) => t.id === formData.markerTypeId)

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.markerTypeId) {
      newErrors.markerTypeId = "Jenis marker wajib dipilih"
    }
    if (!formData.title?.trim()) {
      newErrors.title = "Judul wajib diisi"
    }
    if (!formData.location?.district?.trim()) {
      newErrors.district = "Kecamatan wajib diisi"
    }
    if (!formData.location?.fullAddress?.trim()) {
      newErrors.fullAddress = "Alamat lengkap wajib diisi"
    }

    const lat = Number(formData.location?.latitude)
    const lng = Number(formData.location?.longitude)

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      newErrors.latitude = "Latitude harus berada di antara -90 dan 90"
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      newErrors.longitude = "Longitude harus berada di antara -180 dan 180"
    }

    // Validate required attributes
    if (selectedMarkerType) {
      (selectedMarkerType.attributes ?? []).forEach((attr) => {
        if (attr.required) {
          const value = formData.attributeValues?.[attr.key]
          if (!hasCustomMarkerAttributeValue(value)) {
            newErrors[`attr_${attr.key}`] = `${attr.label} wajib diisi`
          }
        }
      })
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (effectiveLoading) return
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

    setIsSubmitting(true)
    try {
      await onSubmit(formData as any)
      toast.success(marker ? "Marker berhasil diperbarui" : "Marker berhasil dibuat")
    } catch (error) {
      toast.error("Gagal menyimpan marker")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderAttributeField = (attr: CustomMarkerAttribute, value: any, hasError: boolean) => {
    const baseProps = {
      disabled: isLoading,
      placeholder: attr.placeholder,
      value: value ?? "",
      className: hasError ? "border-red-500" : "",
      onChange: (e: any) => {
        const newValue = attr.type === "boolean" ? e.target.checked : e.target.value
        setFormData((current) => ({
          ...current,
          attributeValues: {
            ...current.attributeValues,
            [attr.key]: newValue,
          },
        }))
      },
    }

    switch (attr.type) {
      case "text":
        return <Input {...baseProps} type="text" />
      case "number":
        return <Input {...baseProps} type="number" />
      case "date":
        return <Input {...baseProps} type="date" />
      case "select":
        return (
          <Select
            value={value ?? ""}
            onValueChange={(v) =>
              setFormData((current) => ({
                ...current,
                attributeValues: {
                  ...current.attributeValues,
                  [attr.key]: v,
                },
              }))
            }
            disabled={isLoading}
          >
            <SelectTrigger className={cn("w-full", hasError && "border-red-500")}>
              <SelectValue placeholder={attr.placeholder} />
            </SelectTrigger>
            <SelectContent>
              {attr.options?.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      case "boolean":
        return (
          <div className="flex items-center gap-2">
            <Checkbox
              id={attr.key}
              disabled={isLoading}
              checked={!!value}
              aria-invalid={hasError}
              onCheckedChange={(checked) => {
                setFormData((current) => ({
                  ...current,
                  attributeValues: {
                    ...current.attributeValues,
                    [attr.key]: !!checked,
                  },
                }))
              }}
            />
          </div>
        )
      default:
        return <Input {...baseProps} />
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi dasar</CardTitle>
          <CardDescription>Tentukan detail dan lokasi marker</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="markerTypeId">Jenis marker *</Label>
            <Select
              value={formData.markerTypeId ?? ""}
              onValueChange={(value) => {
                const nextMarkerType = markerTypes.find((type) => type.id === value)
                setFormData((current) => ({
                  ...current,
                  markerTypeId: value,
                  attributeValues: defaultCustomMarkerAttributeValues(nextMarkerType?.attributes ?? []),
                }))
              }}
              disabled={isLoading || !!marker}
            >
              <SelectTrigger id="markerTypeId" className={cn("w-full", errors.markerTypeId && "border-red-500")}>
                <SelectValue placeholder="Pilih jenis marker" />
              </SelectTrigger>
              <SelectContent>
                {markerTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.icon} {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.markerTypeId && <p className="text-sm text-red-500">{errors.markerTypeId}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Judul *</Label>
            <Input
              id="title"
              placeholder="Contoh: Posko Distribusi Pasar Rimba"
              value={formData.title ?? ""}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              disabled={isLoading}
              className={errors.title ? "border-red-500" : ""}
            />
            {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              placeholder="Deskripsi tambahan (opsional)"
              value={formData.description ?? ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isLoading}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select
              value={formData.status ?? "active"}
              onValueChange={(value) => setFormData({ ...formData, status: value as CustomMarkerStatus })}
              disabled={isLoading}
            >
              <SelectTrigger id="status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CUSTOM_MARKER_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {CUSTOM_MARKER_STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle>Lokasi</CardTitle>
          <CardDescription>Tentukan lokasi marker</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="district">Kecamatan *</Label>
              <Input
                id="district"
                placeholder="Contoh: Dumai Barat"
                value={formData.location?.district ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: {
                      ...formData.location!,
                      district: e.target.value,
                    },
                  })
                }
                disabled={isLoading}
                className={errors.district ? "border-red-500" : ""}
              />
              {errors.district && <p className="text-sm text-red-500">{errors.district}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullAddress">Alamat lengkap *</Label>
              <Input
                id="fullAddress"
                placeholder="Contoh: Pasar Rimba, Dumai Barat"
                value={formData.location?.fullAddress ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: {
                      ...formData.location!,
                      fullAddress: e.target.value,
                    },
                  })
                }
                disabled={isLoading}
                className={errors.fullAddress ? "border-red-500" : ""}
              />
              {errors.fullAddress && <p className="text-sm text-red-500">{errors.fullAddress}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude *</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                placeholder="e.g., 1.6745"
                value={formData.location?.latitude ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: {
                      ...formData.location!,
                      latitude: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                disabled={effectiveLoading}
                className={errors.latitude ? "border-red-500" : ""}
              />
              {errors.latitude && <p className="text-sm text-red-500">{errors.latitude}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude *</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                placeholder="e.g., 101.4420"
                value={formData.location?.longitude ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: {
                      ...formData.location!,
                      longitude: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                disabled={effectiveLoading}
                className={errors.longitude ? "border-red-500" : ""}
              />
              {errors.longitude && <p className="text-sm text-red-500">{errors.longitude}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dynamic Attributes */}
      {selectedMarkerType && (selectedMarkerType.attributes ?? []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Atribut kustom</CardTitle>
                  <CardDescription>Nilai atribut untuk {selectedMarkerType.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(selectedMarkerType.attributes ?? []).map((attr) => (
              <div key={attr.key} className="space-y-2">
                  <Label htmlFor={attr.key}>
                  {attr.label}
                  {attr.required && <span className="text-red-500"> *</span>}
                </Label>
                {renderAttributeField(attr, formData.attributeValues?.[attr.key], Boolean(errors[`attr_${attr.key}`]))}
                {errors[`attr_${attr.key}`] && (
                  <p className="text-sm text-red-500">{errors[`attr_${attr.key}`]}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Catatan tambahan</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Catatan internal tentang marker ini"
            value={formData.notes ?? ""}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            disabled={isLoading}
            rows={3}
          />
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
          disabled={isLoading || !selectedMarkerType}
          className="gap-2"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {marker ? "Perbarui" : "Buat"} marker
        </Button>
      </div>
    </form>
  )
}
