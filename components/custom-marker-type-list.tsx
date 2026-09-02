"use client"

import { Edit2, Trash2, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { CustomMarkerType } from "@/types/entities"
import { CUSTOM_MARKER_SHAPE_LABELS } from "@/types/entities"

interface CustomMarkerTypeListProps {
  types: CustomMarkerType[]
  onEdit: (type: CustomMarkerType) => void
  onDelete: (type: CustomMarkerType) => void
  onView: (type: CustomMarkerType) => void
  isLoading?: boolean
}

export function CustomMarkerTypeList({
  types,
  onEdit,
  onDelete,
  onView,
  isLoading,
}: CustomMarkerTypeListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="h-6 bg-muted rounded w-3/4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-full" />
                <div className="h-4 bg-muted rounded w-5/6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (types.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Belum ada jenis marker.</p>
        <p className="text-sm text-muted-foreground">Tambahkan jenis marker pertama untuk mulai mengelola marker.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {types.map((type) => (
        <Card key={type.id} className="overflow-hidden hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="text-2xl">{type.icon}</div>
              <Badge variant={type.isActive ? "default" : "secondary"}>
                {type.isActive ? "Aktif" : "Nonaktif"}
              </Badge>
            </div>
            <CardTitle className="text-lg">{type.name}</CardTitle>
            <CardDescription className="line-clamp-2">{type.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-muted-foreground">Bentuk</p>
                <p className="font-medium">{CUSTOM_MARKER_SHAPE_LABELS[type.markerShape] || "Lingkaran"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Atribut</p>
                <p className="font-medium">{Array.isArray(type.attributes) ? type.attributes.length : 0}</p>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                onClick={() => onView(type)}
                variant="outline"
                size="sm"
                className="flex-1 gap-2"
                title="Lihat pratinjau jenis marker"
                aria-label="Lihat pratinjau jenis marker"
              >
                <Eye className="h-4 w-4" />
                Pratinjau
              </Button>
              <Button
                onClick={() => onEdit(type)}
                variant="outline"
                size="sm"
                className="flex-1 gap-2"
                title="Edit jenis marker"
                aria-label="Edit jenis marker"
              >
                <Edit2 className="h-4 w-4" />
                Edit
              </Button>
              <Button
                onClick={() => onDelete(type)}
                variant="outline"
                size="sm"
                className="text-red-600 hover:bg-red-50"
                title="Hapus jenis marker"
                aria-label="Hapus jenis marker"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
