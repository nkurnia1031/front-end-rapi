"use client"

import { useState, useEffect, useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { CustomMarkerTypeForm } from "./custom-marker-type-form"
import { CustomMarkerTypeList } from "./custom-marker-type-list"
import { CustomMarkerForm } from "./custom-marker-form"
import { CustomMarkersList } from "./custom-markers-list"
import { CustomMarkerTypePreview } from "./custom-marker-type-preview"
import { CustomMarkerPreview } from "./custom-marker-preview"
import customMarkerTypeService from "@/api/CustomMarkerTypeApi"
import customMarkerService from "@/api/CustomMarkerApi"
import { moveMapMarkersToTrash } from "@/api/MapMarkersTrashApi"
import type { CustomMarkerType, CustomMarker } from "@/types/entities"
import { createEntityDraftId } from "@/api/EntityFactory"
import { useListQuery } from "@/hooks/use-list-query"
import { useAuth } from "@/hooks/use-auth"
import { toast } from "sonner"
import { Plus } from "lucide-react"

export function CustomMarkerManagement() {
  const { session } = useAuth()
  const isAdmin = session?.user.role === "admin"
  const currentUserId = session?.user.id || "USR-001"
  const markerListQuery = useListQuery({ initialLimit: 10, sortBy: "id", sortWith: "DESC" })
  const {
    limit: markerLimit,
    meta: markerMeta,
    queryParams: markerQueryParams,
    search: markerSearch,
    setLimit: setMarkerLimit,
    setMeta: setMarkerMeta,
    setPage: setMarkerPage,
    setSearch: setMarkerSearch,
  } = markerListQuery

  // Marker Types State
  const [markerTypes, setMarkerTypes] = useState<CustomMarkerType[]>([])
  const [loadingTypes, setLoadingTypes] = useState(true)

  // Custom Markers State
  const [customMarkers, setCustomMarkers] = useState<CustomMarker[]>([])
  const [selectedMarkerIds, setSelectedMarkerIds] = useState<Set<string>>(new Set())
  const [loadingMarkers, setLoadingMarkers] = useState(true)
  const [markerSearchInput, setMarkerSearchInput] = useState("")
  const [markerListError, setMarkerListError] = useState("")

  // Dialog States
  const [showTypeForm, setShowTypeForm] = useState(false)
  const [showMarkerForm, setShowMarkerForm] = useState(false)
  const [editingType, setEditingType] = useState<CustomMarkerType | undefined>()
  const [editingMarker, setEditingMarker] = useState<CustomMarker | undefined>()
  const [deleteConfirmType, setDeleteConfirmType] = useState<CustomMarkerType | undefined>()
  const [deleteConfirmMarker, setDeleteConfirmMarker] = useState<CustomMarker | undefined>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Preview States
  const [previewType, setPreviewType] = useState<CustomMarkerType | null>(null)
  const [showTypePreview, setShowTypePreview] = useState(false)
  const [previewMarker, setPreviewMarker] = useState<CustomMarker | null>(null)
  const [showMarkerPreview, setShowMarkerPreview] = useState(false)

  // Load Marker Types
  const loadMarkerTypes = useCallback(async (isActive: () => boolean = () => true) => {
    if (!isActive()) return

    try {
      setLoadingTypes(true)
      const types = await customMarkerTypeService.getAll()
      if (isActive()) setMarkerTypes(types)
    } catch (error) {
      if (isActive()) {
        console.error("Gagal memuat jenis marker:", error)
        toast.error("Gagal memuat jenis marker")
      }
    } finally {
      if (isActive()) setLoadingTypes(false)
    }
  }, [])

  // Load Custom Markers
  const loadCustomMarkers = useCallback(async (isActive: () => boolean = () => true) => {
    if (!isActive()) return

    try {
      setLoadingMarkers(true)
      setMarkerListError("")
      setSelectedMarkerIds(new Set())
      const result = await customMarkerService.list(markerQueryParams)
      if (!isActive()) return

      setCustomMarkers(result.data)
      setMarkerMeta(result.meta)
    } catch (error) {
      if (isActive()) {
        console.error("Gagal memuat marker kustom:", error)
        const message = error instanceof Error ? error.message : "Gagal memuat marker kustom"
        setMarkerListError(message)
        toast.error(message)
      }
    } finally {
      if (isActive()) setLoadingMarkers(false)
    }
  }, [markerQueryParams, setMarkerMeta])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadMarkerTypes(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadMarkerTypes])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMarkerSearch(markerSearchInput)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [markerSearchInput, setMarkerSearch])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadCustomMarkers(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadCustomMarkers])

  // Type Management
  const handleSaveType = async (typeData: Omit<CustomMarkerType, "id" | "createdAt" | "updatedAt">) => {
    try {
      setIsSubmitting(true)
      if (editingType) {
        await customMarkerTypeService.update(editingType.id, typeData)
      } else {
        const newType: CustomMarkerType = {
          ...typeData,
          id: createEntityDraftId("CMT"),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        await customMarkerTypeService.create(newType)
      }
      await loadMarkerTypes()
      setShowTypeForm(false)
      setEditingType(undefined)
    } catch (error) {
      console.error("Gagal menyimpan jenis marker:", error)
      throw error
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteType = async () => {
    if (!deleteConfirmType) return
    try {
      setIsSubmitting(true)
      await customMarkerTypeService.delete(deleteConfirmType.id)
      await loadMarkerTypes()
      setDeleteConfirmType(undefined)
      toast.success("Jenis marker berhasil dihapus")
    } catch (error) {
      console.error("Gagal menghapus jenis marker:", error)
      toast.error("Gagal menghapus jenis marker")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditType = (type: CustomMarkerType) => {
    setEditingType(type)
    setShowTypeForm(true)
  }

  const handleViewType = (type: CustomMarkerType) => {
    setPreviewType(type)
    setShowTypePreview(true)
  }

  // Marker Management
  const handleSaveMarker = async (markerData: Omit<CustomMarker, "id" | "createdAt" | "updatedAt">) => {
    try {
      setIsSubmitting(true)
      if (editingMarker) {
        await customMarkerService.update(editingMarker.id, markerData)
      } else {
        const newMarker: CustomMarker = {
          ...markerData,
          id: createEntityDraftId("CM"),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        await customMarkerService.create(newMarker)
      }
      await loadCustomMarkers()
      setShowMarkerForm(false)
      setEditingMarker(undefined)
    } catch (error) {
      console.error("Gagal menyimpan marker:", error)
      throw error
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteMarker = async () => {
    if (!deleteConfirmMarker) return
    try {
      setIsSubmitting(true)
      await customMarkerService.delete(deleteConfirmMarker.id)
      await loadCustomMarkers()
      setDeleteConfirmMarker(undefined)
      toast.success("Marker dipindahkan ke Sampah")
    } catch (error) {
      console.error("Gagal menghapus marker:", error)
      toast.error("Gagal menghapus marker")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBulkDeleteMarkers = async () => {
    const ids = Array.from(selectedMarkerIds)
    if (ids.length === 0 || isSubmitting) return
    if (!window.confirm(`Pindahkan ${ids.length} marker terpilih ke Sampah? Marker dapat dipulihkan atau dihapus permanen oleh admin.`)) return

    try {
      setIsSubmitting(true)
      const result = await moveMapMarkersToTrash("custom_markers", ids)
      toast.success(`${result.affected} marker dipindahkan ke Sampah.`)
      setSelectedMarkerIds(new Set())
      await loadCustomMarkers()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Marker terpilih gagal dipindahkan ke Sampah.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDuplicateMarker = async (marker: CustomMarker) => {
    try {
      setIsSubmitting(true)
      await customMarkerService.duplicate(marker.id, currentUserId)
      await loadCustomMarkers()
      toast.success("Marker berhasil diduplikasi")
    } catch (error) {
      console.error("Gagal menduplikasi marker:", error)
      toast.error("Gagal menduplikasi marker")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleViewMarker = (marker: CustomMarker) => {
    setPreviewMarker(marker)
    setShowMarkerPreview(true)
  }

  const markerTypeMap = new Map(markerTypes.map((t) => [t.id, t]))

  return (
    <div className="space-y-6">
      <Tabs defaultValue={isAdmin ? "types" : "markers"} className="w-full">
        <TabsList className={`grid w-full ${isAdmin ? "grid-cols-2" : "grid-cols-1"}`}>
          {isAdmin && <TabsTrigger value="types">Jenis marker</TabsTrigger>}
          <TabsTrigger value="markers">Marker</TabsTrigger>
        </TabsList>

        {/* Marker Types Tab (Admin only) */}
        {isAdmin && (
        <TabsContent value="types" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Kelola jenis marker</h3>
              <p className="text-sm text-muted-foreground">
                Buat dan kelola definisi jenis marker kustom
              </p>
            </div>
            <Button
              onClick={() => {
                setEditingType(undefined)
                setShowTypeForm(true)
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Tambah jenis
            </Button>
          </div>

          <CustomMarkerTypeList
            types={markerTypes}
            onEdit={handleEditType}
            onDelete={(type) => setDeleteConfirmType(type)}
            onView={handleViewType}
            isLoading={loadingTypes}
          />
        </TabsContent>
        )}

        {/* Markers Tab */}
        <TabsContent value="markers" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Kelola marker</h3>
              <p className="text-sm text-muted-foreground">
                Buat dan kelola marker pada peta
              </p>
            </div>
            <Button
              onClick={() => {
                setEditingMarker(undefined)
                setShowMarkerForm(true)
              }}
              disabled={markerTypes.length === 0}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Tambah marker
            </Button>
          </div>

          {markerTypes.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-lg">
              <p className="text-muted-foreground">
                Buat jenis marker terlebih dahulu sebelum menambahkan marker.
              </p>
            </div>
          ) : (
            <CustomMarkersList
              markers={customMarkers}
              selectedIds={selectedMarkerIds}
              onSelectionChange={(marker, checked) => {
                if (checked && !selectedMarkerIds.has(marker.id) && selectedMarkerIds.size >= 500) {
                  toast.error("Pilih maksimal 500 marker sekaligus.")
                  return
                }
                setSelectedMarkerIds((current) => {
                  const next = new Set(current)
                  if (checked) next.add(marker.id)
                  else next.delete(marker.id)
                  return next
                })
              }}
              onSelectAll={(checked) => {
                if (checked && customMarkers.length > 500) toast.error("Hanya 500 marker pertama yang dipilih.")
                setSelectedMarkerIds(checked ? new Set(customMarkers.slice(0, 500).map((marker) => marker.id)) : new Set())
              }}
              onBulkDelete={() => void handleBulkDeleteMarkers()}
              isBulkDeleting={isSubmitting}
              markerTypes={markerTypeMap}
              meta={markerMeta}
              limit={markerLimit}
              search={markerSearchInput}
              error={markerListError}
              onEdit={(marker) => {
                setEditingMarker(marker)
                setShowMarkerForm(true)
              }}
              onDelete={(marker) => setDeleteConfirmMarker(marker)}
              onDuplicate={handleDuplicateMarker}
              onView={handleViewMarker}
              onRefresh={loadCustomMarkers}
              onSearchChange={setMarkerSearchInput}
              onLimitChange={setMarkerLimit}
              onPageChange={setMarkerPage}
              isLoading={loadingMarkers}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Type Form Dialog */}
      <Dialog
        open={showTypeForm}
        onOpenChange={(open) => {
          setShowTypeForm(open)
          if (!open) setEditingType(undefined)
        }}
      >
        <DialogContent className="h-[100dvh] max-h-[100dvh] w-full max-w-2xl overflow-y-auto rounded-none p-4 sm:h-auto sm:max-h-[90vh] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>
              {editingType ? "Edit jenis marker" : "Tambah jenis marker"}
            </DialogTitle>
            <DialogDescription>
              {editingType
                ? "Perbarui definisi jenis marker dan atributnya"
                : "Tentukan jenis marker baru dengan atribut kustom"}
            </DialogDescription>
          </DialogHeader>
          {showTypeForm && (
            <CustomMarkerTypeForm
              type={editingType}
              onSubmit={handleSaveType}
              onCancel={() => {
                setShowTypeForm(false)
                setEditingType(undefined)
              }}
              isLoading={isSubmitting}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Marker Form Dialog */}
      <Dialog
        open={showMarkerForm}
        onOpenChange={(open) => {
          setShowMarkerForm(open)
          if (!open) setEditingMarker(undefined)
        }}
      >
        <DialogContent className="h-[100dvh] max-h-[100dvh] w-full max-w-2xl overflow-y-auto rounded-none p-4 sm:h-auto sm:max-h-[90vh] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>
              {editingMarker ? "Edit marker" : "Tambah marker"}
            </DialogTitle>
            <DialogDescription>
              {editingMarker
                ? "Perbarui detail dan atribut marker"
                : "Buat marker baru pada peta"}
            </DialogDescription>
          </DialogHeader>
          {showMarkerForm && (
            <CustomMarkerForm
              marker={editingMarker}
              markerTypes={markerTypes}
              onSubmit={handleSaveMarker}
              onCancel={() => {
                setShowMarkerForm(false)
                setEditingMarker(undefined)
              }}
              isLoading={isSubmitting}
              userId={currentUserId}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Type Confirmation */}
      <AlertDialog open={!!deleteConfirmType} onOpenChange={(open) => !open && !isSubmitting && setDeleteConfirmType(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus jenis marker?</AlertDialogTitle>
            <AlertDialogDescription>
              Jenis marker &quot;{deleteConfirmType?.name}&quot; akan dihapus dan tidak dapat dipulihkan.
              Marker yang masih merujuk tipe ini akan tetap tersimpan, tetapi perlu tipe pengganti agar tampil dengan benar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault()
                void handleDeleteType()
              }}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Marker Confirmation */}
      <AlertDialog open={!!deleteConfirmMarker} onOpenChange={(open) => !open && !isSubmitting && setDeleteConfirmMarker(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus marker?</AlertDialogTitle>
            <AlertDialogDescription>
              Marker &quot;{deleteConfirmMarker?.title}&quot; akan dipindahkan ke Sampah. Admin dapat memulihkannya atau menghapusnya permanen dari menu Sampah marker.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault()
                void handleDeleteMarker()
              }}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Marker Type Preview Dialog */}
      <CustomMarkerTypePreview
        markerType={previewType}
        open={showTypePreview}
        onOpenChange={setShowTypePreview}
      />

      {/* Marker Preview Dialog */}
      <CustomMarkerPreview
        marker={previewMarker}
        markerType={previewMarker ? markerTypeMap.get(previewMarker.markerTypeId) || null : null}
        open={showMarkerPreview}
        onOpenChange={setShowMarkerPreview}
      />
    </div>
  )
}
