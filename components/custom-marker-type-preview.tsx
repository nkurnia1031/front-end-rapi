"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { CustomMarkerType } from "@/types/entities"
import { CUSTOM_MARKER_ATTRIBUTE_TYPE_LABELS, CUSTOM_MARKER_ICON_TYPE_LABELS, CUSTOM_MARKER_SHAPE_LABELS } from "@/types/entities"

interface CustomMarkerTypePreviewProps {
  markerType: CustomMarkerType | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CustomMarkerTypePreview({
  markerType,
  open,
  onOpenChange,
}: CustomMarkerTypePreviewProps) {
  if (!markerType) return null

  const attributes = Array.isArray(markerType.attributes) ? markerType.attributes : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[100dvh] max-h-[100dvh] w-full max-w-2xl overflow-y-auto rounded-none p-4 sm:h-auto sm:max-h-[80vh] sm:rounded-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="text-3xl">{markerType.icon}</span>
            <span>{markerType.name}</span>
          </DialogTitle>
          <DialogDescription>{markerType.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Preview Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pratinjau peta</CardTitle>
              <CardDescription>Tampilan jenis marker pada peta</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-8 py-8">
                {/* Marker Visualization */}
                <div className="space-y-6 w-full">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-4">Tampilan standar</p>
                    <div
                      className={`inline-flex h-16 w-16 items-center justify-center border-2 border-background shadow-lg ${
                        markerType.markerShape === "circle"
                          ? "rounded-full"
                          : markerType.markerShape === "teardrop"
                            ? "rounded-[50%_50%_50%_0]"
                            : "rounded-md"
                      }`}
                      style={{
                        backgroundColor: markerType.color,
                        transform: markerType.markerShape === "teardrop" ? "rotate(-45deg)" : undefined,
                      }}
                    >
                      <span
                        className="text-4xl"
                        style={{ transform: markerType.markerShape === "teardrop" ? "rotate(45deg)" : undefined }}
                      >
                        {markerType.icon}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  {/* Shape Information */}
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-2">Bentuk marker</p>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="capitalize">
                        {CUSTOM_MARKER_SHAPE_LABELS[markerType.markerShape]}
                      </Badge>
                      <div className="flex gap-2">
                        {/* Shape Preview */}
                        {markerType.markerShape === "circle" && (
                          <div
                            className="w-8 h-8 rounded-full border-2 border-foreground"
                            style={{ backgroundColor: markerType.color }}
                          />
                        )}
                        {markerType.markerShape === "square" && (
                          <div
                            className="w-8 h-8 border-2 border-foreground"
                            style={{ backgroundColor: markerType.color }}
                          />
                        )}
                        {markerType.markerShape === "teardrop" && (
                          <div
                            className="w-8 h-12 border-2 border-foreground rounded-t-full"
                            style={{ backgroundColor: markerType.color }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configuration Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Konfigurasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Tipe ikon</p>
                  <p className="font-medium">{CUSTOM_MARKER_ICON_TYPE_LABELS[markerType.iconType]}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Warna</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded border border-border"
                      style={{ backgroundColor: markerType.color }}
                    />
                    <p className="font-mono text-sm">{markerType.color}</p>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Status</p>
                <Badge variant={markerType.isActive ? "default" : "secondary"}>
                  {markerType.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Attributes Section */}
          {attributes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Atribut kustom</CardTitle>
                <CardDescription>
                  {attributes.length} atribut dikonfigurasi
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {attributes.map((attr, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between p-3 rounded-lg border border-border bg-muted/30"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-sm">{attr.label}</p>
                        <p className="text-xs text-muted-foreground">
                          Kunci: <code className="bg-muted px-1 rounded">{attr.key}</code>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {CUSTOM_MARKER_ATTRIBUTE_TYPE_LABELS[attr.type]}
                        </Badge>
                        {attr.required && (
                          <Badge className="bg-red-100 text-red-800 text-xs">Wajib</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Section */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <p className="text-sm text-blue-900">
                <strong>Catatan:</strong> Pratinjau ini menunjukkan konfigurasi jenis marker. Marker yang dibuat
                dengan jenis ini akan memakai pengaturan tersebut pada peta.
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
