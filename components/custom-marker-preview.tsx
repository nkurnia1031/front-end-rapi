"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { CustomMarker, CustomMarkerType } from "@/types/entities"
import { CUSTOM_MARKER_ATTRIBUTE_TYPE_LABELS, CUSTOM_MARKER_STATUS_LABELS } from "@/types/entities"

function formatAttributeValue(value: unknown, type: keyof typeof CUSTOM_MARKER_ATTRIBUTE_TYPE_LABELS): string {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
    return "Belum ada data"
  }
  if (type === "boolean") return value ? "Ya" : "Tidak"
  return String(value)
}

function formatCoordinate(value: unknown): string {
  const coordinate = typeof value === "number" ? value : Number(value)
  return Number.isFinite(coordinate) ? coordinate.toFixed(6) : "-"
}

interface CustomMarkerPreviewProps {
  marker: CustomMarker | null
  markerType: CustomMarkerType | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CustomMarkerPreview({
  marker,
  markerType,
  open,
  onOpenChange,
}: CustomMarkerPreviewProps) {
  if (!marker) return null

  const resolvedMarkerType = markerType ?? ({
    id: marker.markerTypeId,
    name: "Jenis marker tidak tersedia",
    description: "Definisi jenis marker ini sudah tidak tersedia.",
    iconType: "emoji",
    icon: "?",
    color: "#64748b",
    markerShape: "circle",
    attributes: [],
    isActive: false,
    createdBy: marker.createdBy,
    createdAt: marker.createdAt,
    updatedAt: marker.updatedAt,
  } satisfies CustomMarkerType)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[100dvh] max-h-[100dvh] w-full max-w-2xl overflow-y-auto rounded-none p-4 sm:h-auto sm:max-h-[80vh] sm:rounded-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="text-3xl">{resolvedMarkerType.icon}</span>
            <span>{marker.title}</span>
          </DialogTitle>
          <DialogDescription>{resolvedMarkerType.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Map Preview Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pratinjau peta</CardTitle>
              <CardDescription>Tampilan marker pada peta</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-8 py-8">
                {/* Marker Visualization */}
                <div className="relative w-full">
                  {/* Simple Map-like background */}
                  <div className="bg-gradient-to-b from-blue-100 to-blue-50 rounded-lg p-12 flex items-center justify-center border border-blue-200">
                    <div className="text-center space-y-4">
                      {/* Marker Icon */}
                      <div
                        className={`inline-flex items-center justify-center mx-auto`}
                        style={{
                          width: "60px",
                          height: resolvedMarkerType.markerShape === "teardrop" ? "80px" : "60px",
                        }}
                      >
                        {/* Shape wrapper */}
                        {resolvedMarkerType.markerShape === "circle" && (
                          <div
                            className="w-16 h-16 rounded-full border-2 border-white shadow-lg flex items-center justify-center"
                            style={{ backgroundColor: resolvedMarkerType.color }}
                          >
                            <span className="text-3xl">{resolvedMarkerType.icon}</span>
                          </div>
                        )}
                        {resolvedMarkerType.markerShape === "square" && (
                          <div
                            className="w-16 h-16 border-2 border-white shadow-lg flex items-center justify-center"
                            style={{ backgroundColor: resolvedMarkerType.color }}
                          >
                            <span className="text-3xl">{resolvedMarkerType.icon}</span>
                          </div>
                        )}
                        {resolvedMarkerType.markerShape === "teardrop" && (
                          <div
                            className="relative flex items-center justify-center"
                            style={{
                              width: "50px",
                              height: "70px",
                              backgroundColor: resolvedMarkerType.color,
                              borderRadius: "50% 50% 50% 0",
                              transform: "rotate(-45deg)",
                              boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                              border: "2px solid white",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <div style={{ transform: "rotate(45deg)", fontSize: "24px" }}>
                              {resolvedMarkerType.icon}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Marker Info Popup */}
                      <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200 max-w-xs mx-auto">
                        <p className="font-bold text-foreground text-sm">{marker.title}</p>
                        <p className="text-xs text-muted-foreground">{resolvedMarkerType.name}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Marker Information */}
                <div className="w-full space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Lokasi</p>
                    <p className="text-sm font-medium">{marker.location?.city || "Kota belum tercatat"}, {marker.location?.district || "Kecamatan belum tercatat"}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {formatCoordinate(marker.location?.latitude)}, {formatCoordinate(marker.location?.longitude)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Deskripsi</p>
                    <p className="text-sm">{marker.description || "Tidak ada deskripsi."}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Marker Details Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detail marker</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge
                    variant={marker.status === "active" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {CUSTOM_MARKER_STATUS_LABELS[marker.status]}
                  </Badge>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Jenis marker</p>
                  <Badge variant="outline">{resolvedMarkerType.name}</Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Warna</p>
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded border border-border shadow-sm"
                    style={{ backgroundColor: resolvedMarkerType.color }}
                  />
                  <p className="font-mono text-sm">{resolvedMarkerType.color}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attributes Section */}
          {resolvedMarkerType.attributes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Atribut kustom</CardTitle>
                <CardDescription>
                  Nilai atribut untuk marker ini
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {resolvedMarkerType.attributes.map((attr) => (
                    <div
                      key={attr.key}
                      className="flex items-start justify-between p-3 rounded-lg border border-border bg-muted/30"
                    >
                      <div>
                        <p className="font-medium text-sm">{attr.label}</p>
                        <p className="text-xs text-muted-foreground">
                          Kunci: <code className="bg-muted px-1 rounded">{attr.key}</code>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">
                          {marker.attributeValues?.[attr.key] !== undefined
                            ? formatAttributeValue(marker.attributeValues[attr.key], attr.type)
                            : "Belum ada data"}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {CUSTOM_MARKER_ATTRIBUTE_TYPE_LABELS[attr.type]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes Section */}
          {marker.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Catatan admin</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground whitespace-pre-wrap">{marker.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* Info Section */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <p className="text-sm text-blue-900">
                <strong>Catatan:</strong> Ini adalah pratinjau tampilan marker saat ditampilkan pada peta.
                Seluruh nilai atribut dan konfigurasi ditampilkan di atas.
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
