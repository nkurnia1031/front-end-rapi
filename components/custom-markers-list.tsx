"use client"

import { ChevronLeft, ChevronRight, Copy, Edit2, Eye, Loader2, RefreshCw, Search, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { LIST_LIMIT_OPTIONS } from "@/hooks/use-list-query"
import type { ListLimit, ListResponseMeta } from "@/api/BaseApi"
import type { CustomMarker, CustomMarkerType } from "@/types/entities"

function formatCoordinate(value: unknown): string {
  const coordinate = typeof value === "number" ? value : Number(value)
  return Number.isFinite(coordinate) ? coordinate.toFixed(4) : "-"
}

interface CustomMarkersListProps {
  markers: CustomMarker[]
  selectedIds: Set<string>
  onSelectionChange: (marker: CustomMarker, checked: boolean) => void
  onSelectAll: (checked: boolean) => void
  onBulkDelete: () => void
  isBulkDeleting?: boolean
  markerTypes: Map<string, CustomMarkerType>
  meta: ListResponseMeta
  limit: ListLimit
  search: string
  error?: string
  onEdit: (marker: CustomMarker) => void
  onDelete: (marker: CustomMarker) => void
  onDuplicate: (marker: CustomMarker) => void
  onView: (marker: CustomMarker) => void
  onRefresh: () => void
  onSearchChange: (value: string) => void
  onLimitChange: (limit: ListLimit) => void
  onPageChange: (page: number) => void
  isLoading?: boolean
}

export function CustomMarkersList({
  markers,
  selectedIds,
  onSelectionChange,
  onSelectAll,
  onBulkDelete,
  isBulkDeleting = false,
  markerTypes,
  meta,
  limit,
  search,
  error,
  onEdit,
  onDelete,
  onDuplicate,
  onView,
  onRefresh,
  onSearchChange,
  onLimitChange,
  onPageChange,
  isLoading,
}: CustomMarkersListProps) {
  const canGoPrevious = meta.page > 1 && !isLoading
  const canGoNext = meta.limit !== "all" && meta.page < meta.totalPages && !isLoading

  const renderBody = () => {
    if (isLoading) {
      return (
        <TableBody>
          {[1, 2, 3].map((item) => (
            <TableRow key={item}>
              <TableCell colSpan={7}>
                <div className="h-10 animate-pulse rounded bg-muted" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      )
    }

    if (error) {
      return (
        <TableBody>
          <TableRow>
            <TableCell colSpan={7} className="h-32 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>
              <Button onClick={onRefresh} variant="outline" size="sm" className="mt-3 gap-2">
                <RefreshCw className="h-4 w-4" />
                Coba lagi
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      )
    }

    if (markers.length === 0) {
      return (
        <TableBody>
          <TableRow>
            <TableCell colSpan={7} className="h-32 text-center">
              <p className="mb-1 text-sm font-medium text-foreground">Belum ada marker.</p>
              <p className="text-sm text-muted-foreground">Ubah pencarian/filter atau tambahkan marker baru.</p>
            </TableCell>
          </TableRow>
        </TableBody>
      )
    }

    return (
      <TableBody>
        {markers.map((marker) => {
          const markerType = markerTypes.get(marker.markerTypeId)

          return (
            <TableRow key={marker.id}>
              <TableCell>
                <input
                  type="checkbox"
                  aria-label={`Pilih ${marker.title}`}
                  checked={selectedIds.has(marker.id)}
                  onChange={(event) => onSelectionChange(marker, event.target.checked)}
                  disabled={isBulkDeleting}
                />
              </TableCell>
              <TableCell className="text-xl">{markerType?.icon || "•"}</TableCell>
              <TableCell className="font-medium">{marker.title}</TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {markerType?.name || marker.markerTypeId}
                </span>
              </TableCell>
              <TableCell className="text-sm">
                <div className="text-muted-foreground">
                  {marker.location?.city || "Kota belum tercatat"}, {marker.location?.district || "Kecamatan belum tercatat"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatCoordinate(marker.location?.latitude)}, {formatCoordinate(marker.location?.longitude)}
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant={marker.status === "active" ? "default" : "secondary"}
                  className="capitalize"
                >
                  {marker.status === "active"
                    ? "Aktif"
                    : marker.status === "archived"
                      ? "Diarsipkan"
                      : "Nonaktif"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    onClick={() => onView(marker)}
                    variant="ghost"
                    size="sm"
                    title="Lihat pratinjau marker"
                    aria-label="Lihat pratinjau marker"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => onEdit(marker)}
                    variant="ghost"
                    size="sm"
                    title="Edit marker"
                    aria-label="Edit marker"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => onDuplicate(marker)}
                    variant="ghost"
                    size="sm"
                    title="Duplikasi marker"
                    aria-label="Duplikasi marker"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => onDelete(marker)}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Hapus marker"
                    aria-label="Hapus marker"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari judul, deskripsi, status, atau catatan..."
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="grid grid-cols-[96px_1fr] gap-2 lg:flex lg:items-center">
          {selectedIds.size > 0 && (
            <Button onClick={onBulkDelete} disabled={isLoading || isBulkDeleting} variant="destructive" size="sm" className="h-9 gap-2 lg:order-last">
              <Trash2 className="h-4 w-4" />
              {isBulkDeleting ? "Memindahkan..." : `Hapus pilihan (${selectedIds.size})`}
            </Button>
          )}
          <select
            value={String(limit)}
            onChange={(event) => onLimitChange((event.target.value === "all" ? "all" : Number(event.target.value)) as ListLimit)}
            className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {LIST_LIMIT_OPTIONS.map((option) => (
              <option key={String(option.value)} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button onClick={onRefresh} disabled={isLoading} variant="outline" size="sm" className="h-9 gap-2">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Perbarui data
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-12">
                <input
                  type="checkbox"
                  aria-label="Pilih semua marker di halaman ini"
                  checked={markers.length > 0 && markers.every((marker) => selectedIds.has(marker.id))}
                  onChange={(event) => onSelectAll(event.target.checked)}
                  disabled={markers.length === 0 || isBulkDeleting}
                />
              </TableHead>
              <TableHead>Ikon</TableHead>
              <TableHead>Judul</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          {renderBody()}
        </Table>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Halaman {meta.page} dari {meta.totalPages} - {meta.total} marker
          {meta.limit === "all" && meta.allLimitedTo ? `, dibatasi ${meta.allLimitedTo} baris` : ""}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={() => onPageChange(meta.page - 1)}
            disabled={!canGoPrevious}
            variant="outline"
            size="sm"
            className="h-8 gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Button>
          <Button
            type="button"
            onClick={() => onPageChange(meta.page + 1)}
            disabled={!canGoNext}
            variant="outline"
            size="sm"
            className="h-8 gap-1"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
