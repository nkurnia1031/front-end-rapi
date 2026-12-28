"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type React from "react"
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import type { ListLimit, ListQueryParams, ListResponseMeta, ListResult } from "@/api/BaseApi"
import type { MemberOption } from "@/api/MemberPanelApi"
import type { AuthSession } from "@/types/entities"
import { useAuth } from "@/hooks/use-auth"
import { LIST_LIMIT_OPTIONS, useListQuery } from "@/hooks/use-list-query"
import { useModalA11y } from "@/hooks/use-modal-a11y"
import { cn } from "@/lib/utils"
import { SearchableMemberSelect } from "@/components/searchable-member-select"

export type EntityFormValue = string | number | boolean | null | undefined
export type EntityFormState = Record<string, EntityFormValue>

export interface ManagedEntityService<T> {
  list(query?: ListQueryParams): Promise<ListResult<T>>
  getById?(id: string): Promise<T | undefined>
  create?(entity: T): Promise<T>
  update?(id: string, partial: Partial<T>): Promise<T | undefined>
  delete?(id: string): Promise<boolean>
}

export interface EntityOption {
  label: string
  value: string
}

export interface EntityFilterConfig {
  key: string
  label: string
  type?: "select" | "date-range"
  options?: EntityOption[]
}

interface DateRangeDraft {
  from: string
  to: string
}

export interface EntityColumn<T> {
  key: string
  label: string
  className?: string
  render: (row: T) => React.ReactNode
}

export interface EntityMobileRowActions {
  canMutate: boolean
  canDelete: boolean
  openDetail: () => void
  openEdit: () => void
  deleteRow: () => Promise<void>
}

export interface EntityFormField {
  key: string
  label: string
  type?: "text" | "textarea" | "select" | "number" | "datetime-local" | "date" | "checkbox" | "member-select"
  required?: boolean
  placeholder?: string
  options?: EntityOption[]
  className?: string
  helperText?: string
  onMemberSelect?: (option: MemberOption | null, current: EntityFormState) => EntityFormState
}

interface PersistedEntityListState {
  search?: string
  limit?: ListLimit
  filters?: Record<string, string>
}

export interface EntityManagementPageProps<T> {
  title: string
  description: string
  service: ManagedEntityService<T>
  columns: EntityColumn<T>[]
  renderMobileRow?: (row: T, actions: EntityMobileRowActions) => React.ReactNode
  filters?: EntityFilterConfig[]
  formFields?: EntityFormField[]
  searchPlaceholder?: string
  storageKey?: string
  sortBy?: string
  sortWith?: "ASC" | "DESC"
  emptyMessage?: string
  createLabel?: string
  updateLabel?: string
  canCreate?: boolean
  canUpdate?: boolean
  canDelete?: boolean
  enableBulkDelete?: boolean
  adminOnlyDelete?: boolean
  bulkDeleteRecords?: (ids: string[]) => Promise<number>
  bulkStatusOptions?: EntityOption[]
  bulkUpdateStatus?: (ids: string[], status: string) => Promise<number>
  getRowId: (row: T) => string
  getRowTitle?: (row: T) => string
  toFormValues?: (row?: T | null) => EntityFormState
  fromFormValues?: (values: EntityFormState, row?: T | null) => Partial<T>
  createEntity?: (values: EntityFormState) => T
  renderFormExtra?: (props: {
    values: EntityFormState
    setValues: React.Dispatch<React.SetStateAction<EntityFormState>>
    mode: "create" | "edit"
    row: T | null
  }) => React.ReactNode
  renderCustomForm?: (props: {
    mode: "create" | "edit"
    row: T | null
    session: AuthSession | null
    onClose: () => void
    onSubmitted: () => Promise<void>
  }) => React.ReactNode
  afterCreate?: (row: T, values: EntityFormState) => Promise<void> | void
  afterUpdate?: (row: T, values: EntityFormState, previousRow: T) => Promise<void> | void
  renderDetail?: (row: T, onClose: () => void, onUpdated: () => void) => React.ReactNode
}

function readPersistedState(key?: string): PersistedEntityListState {
  if (!key || typeof window === "undefined") return {}

  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "{}") as PersistedEntityListState
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

function normalizeLimit(value: unknown): ListLimit {
  if (value === "all") return "all"
  if (Number(value) === 50) return 50
  return 10
}

function emptyDateRange(): DateRangeDraft {
  return { from: "", to: "" }
}

function parseDateRange(value: unknown): DateRangeDraft {
  if (typeof value !== "string") return emptyDateRange()

  const [from, to] = value.split(" - ").map((item) => item.trim())
  const toInputDate = (item: string | undefined) => {
    const match = item?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    return match ? `${match[3]}-${match[2]}-${match[1]}` : ""
  }

  return { from: toInputDate(from), to: toInputDate(to) }
}

function dateRangeIsComplete(range?: DateRangeDraft): range is DateRangeDraft {
  return Boolean(range?.from && range.to && range.from <= range.to)
}

function formatDateRange(range: DateRangeDraft) {
  const toApiDate = (value: string) => {
    const [year, month, day] = value.split("-")
    return `${day}/${month}/${year}`
  }

  return `${toApiDate(range.from)} - ${toApiDate(range.to)}`
}

function defaultFormState(fields: EntityFormField[] = []): EntityFormState {
  return fields.reduce<EntityFormState>((state, field) => {
    state[field.key] = field.type === "checkbox" ? false : ""
    return state
  }, {})
}

function formatMeta(meta: ListResponseMeta) {
  return `Halaman ${meta.page} dari ${meta.totalPages} - ${meta.total} data`
}

function formMemberOption(values: EntityFormState, key: string): MemberOption | null {
  const id = values[key]

  if (!id) {
    return null
  }

  const label = values[`${key}Label`]
  const code = values[`${key}Callsign`]
  const phone = values[`${key}Phone`]

  return {
    id: String(id),
    label: String(label || [id, code].filter(Boolean).join(" / ") || `Member ${id}`),
    name: label ? String(label) : undefined,
    code: code ? String(code) : undefined,
    phone: phone ? String(phone) : undefined,
  }
}

function normalizeRelationId(value: unknown): string[] {
  if (value === null || value === undefined || value === "") return []

  const raw = String(value).trim()
  const numeric = raw.match(/^MBR-0*([0-9]+)$/i)?.[1] || raw
  const digits = numeric.match(/[0-9]+$/)?.[0]
  const aliases = [raw, numeric]

  if (digits) {
    aliases.push(String(Number(digits)))
    aliases.push(`MBR-${digits.padStart(3, "0")}`)
  }

  return Array.from(new Set(aliases.filter(Boolean)))
}

export function EntityManagementPage<T>({
  title,
  description,
  service,
  columns,
  renderMobileRow,
  filters = [],
  formFields = [],
  searchPlaceholder = "Cari data...",
  storageKey,
  sortBy = "id",
  sortWith = "DESC",
  emptyMessage = "Tidak ada data ditemukan.",
  createLabel = "Tambah",
  updateLabel = "Edit",
  canCreate = true,
  canUpdate = true,
  canDelete = false,
  enableBulkDelete = false,
  adminOnlyDelete = false,
  bulkDeleteRecords,
  bulkStatusOptions,
  bulkUpdateStatus,
  getRowId,
  getRowTitle,
  toFormValues,
  fromFormValues,
  createEntity,
  renderFormExtra,
  renderCustomForm,
  afterCreate,
  afterUpdate,
  renderDetail,
}: EntityManagementPageProps<T>) {
  const { session, refreshSession } = useAuth()
  const persisted = useMemo(() => readPersistedState(storageKey), [storageKey])
  const listQuery = useListQuery({
    initialLimit: normalizeLimit(persisted.limit),
    initialSearch: persisted.search || "",
    sortBy,
    sortWith,
  })
  const { limit, meta, queryParams, setLimit, setMeta, setPage, setSearch } = listQuery

  const [rows, setRows] = useState<T[]>([])
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set())
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)
  const [bulkStatusTarget, setBulkStatusTarget] = useState<string>(() => bulkStatusOptions?.[0]?.value || "")
  const [isBulkUpdatingStatus, setIsBulkUpdatingStatus] = useState(false)
  const [searchInput, setSearchInput] = useState(persisted.search || "")
  const [filterValues, setFilterValues] = useState<Record<string, string>>(
    () => {
      const values = {
        ...Object.fromEntries(filters.map((filter) => [filter.key, filter.type === "date-range" ? "" : "all"])),
        ...(persisted.filters || {}),
      }

      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search)
        filters.forEach((filter) => {
          const value = params.get(filter.key)
          if (value) {
            values[filter.key] = value
          }
        })
      }

      return values
    }
  )
  const [dateDraftValues, setDateDraftValues] = useState<Record<string, DateRangeDraft>>(() => {
    const params = typeof window === "undefined" ? null : new URLSearchParams(window.location.search)

    return Object.fromEntries(
      filters
        .filter((filter) => filter.type === "date-range")
        .map((filter) => [
          filter.key,
          parseDateRange(params?.get(filter.key) || persisted.filters?.[filter.key]),
        ])
    )
  })
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [mode, setMode] = useState<"create" | "edit">("create")
  const [selectedRow, setSelectedRow] = useState<T | null>(null)
  const [detailRow, setDetailRow] = useState<T | null>(null)
  const [formState, setFormState] = useState<EntityFormState>(() => defaultFormState(formFields))
  const [handledRouteAction, setHandledRouteAction] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [initialFormState, setInitialFormState] = useState<EntityFormState>(() => defaultFormState(formFields))
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [focusReturnId, setFocusReturnId] = useState<string | null>(null)
  const saveInFlightRef = useRef(false)
  const deleteInFlightRef = useRef(false)
  const sessionRefreshInFlightRef = useRef(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [searchInput, setSearch])

  useEffect(() => {
    if (!storageKey || typeof window === "undefined") return
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        search: searchInput,
        limit,
        filters: filterValues,
      } satisfies PersistedEntityListState)
    )
  }, [filterValues, limit, searchInput, storageKey])

  const requestFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(filterValues).filter(([, value]) => value !== "" && value !== "all")
    )
  }, [filterValues])

  const loadRows = useCallback(async () => {
    setIsLoading(true)
    setError("")

    try {
      const result = await service.list({
        ...queryParams,
        filters: requestFilters,
      })
      setRows(result.data)
      setMeta(result.meta)
      setHasLoadedOnce(true)
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Gagal memuat data."
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }, [queryParams, requestFilters, service, setMeta])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadRows])

  const updateFilter = (key: string, value: string) => {
    setFilterValues((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const updateDateDraft = (key: string, part: keyof DateRangeDraft, value: string) => {
    setDateDraftValues((current) => ({
      ...current,
      [key]: { ...(current[key] || emptyDateRange()), [part]: value },
    }))
  }

  const applyDateFilter = (filter: EntityFilterConfig) => {
    const range = dateDraftValues[filter.key]
    if (!dateRangeIsComplete(range)) return
    updateFilter(filter.key, formatDateRange(range))
  }

  const clearDateFilter = (filter: EntityFilterConfig) => {
    setDateDraftValues((current) => ({ ...current, [filter.key]: emptyDateRange() }))
    updateFilter(filter.key, "")
  }

  const userRelationIds = useMemo(() => {
    if (!session) return new Set<string>()

    return new Set([
      ...normalizeRelationId(session.user.id),
      ...normalizeRelationId(session.user.memberId),
      ...normalizeRelationId(session.member?.id),
    ])
  }, [session])

  const canMutateRow = useCallback((row: T) => {
    if (!session) return false
    if (session.user.role === "admin") return true

    const record = row as Record<string, unknown>
    const createdBy = record.createdBy
    const directRelations = [
      record.memberId,
      record.member_id,
      record.reporterMemberId,
      record.coordinatorMemberId,
      record.updatedBy,
      record.uploadedBy,
    ]
    const taggedMemberIds = Array.isArray(record.taggedMemberIds) ? record.taggedMemberIds : []

    const rowAliases = new Set<string>([
      ...normalizeRelationId(createdBy),
      ...directRelations.flatMap((value) => normalizeRelationId(value)),
      ...taggedMemberIds.flatMap((value) => normalizeRelationId(value)),
    ])

    return Array.from(userRelationIds).some((id) => rowAliases.has(id))
  }, [session, userRelationIds])

  const applyCreateOwnership = useCallback((entity: T): T => {
    if (!session || typeof entity !== "object" || entity === null) return entity

    const record = entity as Record<string, unknown>

    return {
      ...record,
      createdBy: record.createdBy || session.user.id,
      createdRole: record.createdRole || session.user.role,
    } as T
  }, [session])

  const refreshFormSession = useCallback(async () => {
    if (sessionRefreshInFlightRef.current) return null

    sessionRefreshInFlightRef.current = true
    try {
      return await refreshSession()
    } catch {
      return null
    } finally {
      sessionRefreshInFlightRef.current = false
    }
  }, [refreshSession])

  const openCreate = () => {
    setFocusReturnId("management-create-trigger")
    setMode("create")
    setSelectedRow(null)
    const nextFormState = toFormValues ? toFormValues(null) : defaultFormState(formFields)
    setInitialFormState(nextFormState)
    setFormState(nextFormState)
    setFormErrors({})
    setIsFormOpen(true)

    if (renderCustomForm && !session) {
      void refreshFormSession().then((nextSession) => {
        if (!nextSession) {
          toast.error("Sesi belum siap. Silakan coba muat ulang sesi.")
        }
      })
    }
  }

  const openEdit = useCallback((row: T) => {
    if (!canMutateRow(row)) {
      toast.error("Anda hanya bisa mengedit data yang dibuat atau ditag ke Anda.")
      return
    }

    setFocusReturnId(`management-row-${getRowId(row)}`)
    setMode("edit")
    setSelectedRow(row)
    const nextFormState = toFormValues ? toFormValues(row) : defaultFormState(formFields)
    setInitialFormState(nextFormState)
    setFormState(nextFormState)
    setFormErrors({})
    setIsFormOpen(true)
  }, [canMutateRow, formFields, getRowId, toFormValues])

  const isFormDirty = isFormOpen && JSON.stringify(formState) !== JSON.stringify(initialFormState)

  const updateFormField = (key: string, value: EntityFormValue) => {
    setFormState((current) => ({ ...current, [key]: value }))
    setFormErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const validateForm = () => {
    const nextErrors = formFields.reduce<Record<string, string>>((errors, field) => {
      if (!field.required) return errors

      const value = formState[field.key]
      const isEmpty = field.type === "checkbox"
        ? !value
        : value === null || value === undefined || String(value).trim() === ""

      if (isEmpty) {
        errors[field.key] = `${field.label} wajib diisi.`
      }

      return errors
    }, {})

    setFormErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstErrorKey = Object.keys(nextErrors)[0]
      window.setTimeout(() => {
        const field = Array.from(formDialogRef.current?.querySelectorAll<HTMLElement>("[data-form-field]") || [])
          .find((element) => element.dataset.formField === firstErrorKey)
        field?.focus()
      }, 0)
    }

    return nextErrors
  }

  const closeForm = useCallback((force = false) => {
    if (!force && isFormDirty && !window.confirm("Perubahan belum disimpan. Tutup form dan buang perubahan?")) return

    setIsFormOpen(false)
    setSelectedRow(null)
    if (focusReturnId) window.setTimeout(() => document.getElementById(focusReturnId)?.focus(), 0)
  }, [focusReturnId, isFormDirty])

  const formDialogRef = useModalA11y<HTMLFormElement>(closeForm, {
    enabled: isFormOpen,
    initialFocusSelector: 'input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
  })

  const completeCustomForm = useCallback(async () => {
    closeForm(true)
    setFormErrors({})
    await loadRows()
  }, [closeForm, loadRows])

  useEffect(() => {
    if (typeof window === "undefined" || rows.length === 0) return

    const params = new URLSearchParams(window.location.search)
    const editId = params.get("edit")
    const detailId = params.get("detail")
    const action = editId ? "edit" : detailId ? "detail" : ""
    const id = editId || detailId

    if (!action || !id) return

    const key = `${action}:${id}`
    if (handledRouteAction === key) return

    const timer = window.setTimeout(() => {
      const applyRouteAction = (row: T) => {
        if (action === "edit" && canUpdate && canMutateRow(row)) {
          openEdit(row)
        } else if (action === "detail" && renderDetail) {
          setDetailRow(row)
        }
      }

      const row = rows.find((candidate) => getRowId(candidate) === id)
      if (row) {
        setHandledRouteAction(key)
        applyRouteAction(row)
        return
      }

      if (!service.getById) return

      setHandledRouteAction(key)
      service.getById(id)
        .then((loadedRow) => {
          if (loadedRow) {
            applyRouteAction(loadedRow)
          }
        })
        .catch((routeError) => {
          toast.error(routeError instanceof Error ? routeError.message : "Gagal membuka data dari tautan.")
        })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [canMutateRow, canUpdate, getRowId, handledRouteAction, openEdit, renderDetail, rows, service])

  const saveRow = async (event: React.FormEvent) => {
    event.preventDefault()

    if (saveInFlightRef.current) return
    if (Object.keys(validateForm()).length > 0) return

    if (!fromFormValues) {
      toast.error("Form mapping belum dikonfigurasi.")
      return
    }

    saveInFlightRef.current = true
    setIsSaving(true)
    try {
      if (mode === "create") {
        if (!service.create || !createEntity) {
          throw new Error("Create belum tersedia untuk entitas ini.")
        }
        const created = await service.create(applyCreateOwnership(createEntity(formState)))
        await afterCreate?.(created, formState)
        toast.success(`${title} berhasil dibuat`)
      } else if (selectedRow) {
        if (!service.update) {
          throw new Error("Update belum tersedia untuk entitas ini.")
        }
        const updated = await service.update(getRowId(selectedRow), fromFormValues(formState, selectedRow))
        await afterUpdate?.(updated || selectedRow, formState, selectedRow)
        toast.success(`${title} berhasil diperbarui`)
      }

      closeForm(true)
      setSelectedRow(null)
      setFormErrors({})
      await loadRows()
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Gagal menyimpan data.")
    } finally {
      saveInFlightRef.current = false
      setIsSaving(false)
    }
  }

  const requestDelete = (row: T) => {
    if (!service.delete) return
    if (adminOnlyDelete && session?.user.role !== "admin") {
      toast.error("Hanya admin yang dapat menghapus marker.")
      return
    }
    if (!canMutateRow(row)) {
      toast.error("Anda hanya bisa menghapus data yang dibuat atau ditag ke Anda.")
      return
    }

    setFocusReturnId(`management-row-${getRowId(row)}`)
    setDeleteTarget(row)
  }

  const cancelDelete = useCallback(() => {
    setDeleteTarget(null)
    if (focusReturnId) window.setTimeout(() => document.getElementById(focusReturnId)?.focus(), 0)
  }, [focusReturnId])

  const confirmDelete = async () => {
    if (!deleteTarget || (!service.delete && !bulkDeleteRecords)) return
    if (deleteInFlightRef.current) return

    const label = getRowTitle?.(deleteTarget) || getRowId(deleteTarget)
    deleteInFlightRef.current = true
    setIsDeleting(true)

    try {
      const targetId = getRowId(deleteTarget)
      if (adminOnlyDelete && bulkDeleteRecords) {
        await bulkDeleteRecords([targetId])
      } else if (service.delete) {
        await service.delete(targetId)
      }
      toast.success(adminOnlyDelete ? `${label} dipindahkan ke Sampah` : `${label} berhasil dihapus`)
      setDeleteTarget(null)
      setSelectedRowIds((current) => {
        const next = new Set(current)
        next.delete(targetId)
        return next
      })
      await loadRows()
      window.setTimeout(() => {
        const visibleRow = Array.from(document.querySelectorAll<HTMLElement>("[data-management-row]"))
          .find((element) => element.getClientRects().length > 0)
        ;(visibleRow || document.getElementById("management-create-trigger"))?.focus()
      }, 0)
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Gagal menghapus data.")
    } finally {
      deleteInFlightRef.current = false
      setIsDeleting(false)
    }
  }

  const detailDialogRef = useModalA11y<HTMLDivElement>(
    () => setDetailRow(null),
    { enabled: Boolean(detailRow) },
  )
  const deleteDialogRef = useModalA11y<HTMLDivElement>(
    cancelDelete,
    { enabled: Boolean(deleteTarget) },
  )

  const canGoPrevious = meta.page > 1 && !isLoading
  const canGoNext = meta.limit !== "all" && meta.page < meta.totalPages && !isLoading
  const showActions = renderDetail || canUpdate || canDelete
  const canBulkDelete = enableBulkDelete && canDelete && Boolean(bulkDeleteRecords) && session?.user.role === "admin"
  const canBulkUpdateStatus = Boolean(bulkUpdateStatus && bulkStatusOptions?.length) && session?.user.role === "admin"
  const canBulkSelect = canBulkDelete || canBulkUpdateStatus
  const isBulkBusy = isBulkDeleting || isBulkUpdatingStatus
  const allRowsSelected = rows.length > 0 && rows.every((row) => selectedRowIds.has(getRowId(row)))
  const activeFilterCount = Object.keys(requestFilters).length + (searchInput.trim() ? 1 : 0)

  const toggleRowSelection = (id: string, checked: boolean) => {
    if (checked && !selectedRowIds.has(id) && selectedRowIds.size >= 500) {
      toast.error("Pilih maksimal 500 record sekaligus.")
      return
    }
    setSelectedRowIds((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleAllRows = (checked: boolean) => {
    const additionalRows = rows.filter((row) => !selectedRowIds.has(getRowId(row)))
    if (checked && selectedRowIds.size + additionalRows.length > 500) {
      toast.error("Batas pilihan 500 record. Hapus pilihan yang ada sebelum memilih lebih banyak.")
    }
    setSelectedRowIds((current) => {
      const next = new Set(current)
      rows.forEach((row) => {
        const id = getRowId(row)
        if (checked) {
          if (!next.has(id) && next.size < 500) next.add(id)
        } else {
          next.delete(id)
        }
      })
      return next
    })
  }

  const confirmBulkDelete = async () => {
    if (!canBulkDelete || !bulkDeleteRecords || isBulkBusy || selectedRowIds.size === 0) return
    const ids = Array.from(selectedRowIds)
    if (!window.confirm(`Pindahkan ${ids.length} record terpilih ke Sampah? Admin dapat memulihkannya atau menghapusnya permanen dari menu Sampah marker.`)) return

    setIsBulkDeleting(true)
    try {
      const deletedCount = await bulkDeleteRecords(ids)
      setSelectedRowIds(new Set())
      toast.success(`${deletedCount} record dipindahkan ke Sampah.`)
      await loadRows()
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Record terpilih gagal dipindahkan ke Sampah.")
    } finally {
      setIsBulkDeleting(false)
    }
  }

  const confirmBulkStatusUpdate = async () => {
    if (!canBulkUpdateStatus || !bulkUpdateStatus || !bulkStatusOptions?.length || isBulkBusy || selectedRowIds.size === 0) return
    const targetStatus = bulkStatusTarget || bulkStatusOptions[0].value
    const targetLabel = bulkStatusOptions.find((option) => option.value === targetStatus)?.label || targetStatus
    const ids = Array.from(selectedRowIds)
    if (!window.confirm(`Ubah status ${ids.length} data terpilih menjadi "${targetLabel}"?`)) return

    setIsBulkUpdatingStatus(true)
    try {
      const updatedCount = await bulkUpdateStatus(ids, targetStatus)
      setSelectedRowIds(new Set())
      toast.success(`Status ${updatedCount} data diubah menjadi ${targetLabel}.`)
      await loadRows()
    } catch (updateError) {
      toast.error(updateError instanceof Error ? updateError.message : "Status data terpilih gagal diperbarui.")
    } finally {
      setIsBulkUpdatingStatus(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {canBulkUpdateStatus && selectedRowIds.size > 0 && bulkStatusOptions && (
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Pilih status massal"
                value={bulkStatusTarget || bulkStatusOptions[0]?.value || ""}
                onChange={(event) => setBulkStatusTarget(event.target.value)}
                disabled={isBulkBusy || isLoading}
                className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
              >
                {bulkStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void confirmBulkStatusUpdate()}
                disabled={isBulkBusy || isLoading}
                className="flex h-9 items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:opacity-50"
              >
                {isBulkUpdatingStatus && <Loader2 className="size-4 animate-spin" />}
                Ubah status ({selectedRowIds.size})
              </button>
            </div>
          )}
          {canBulkDelete && selectedRowIds.size > 0 && (
            <button
              type="button"
              onClick={() => void confirmBulkDelete()}
              disabled={isBulkBusy || isLoading}
              className="flex h-9 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
            >
              {isBulkDeleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Hapus pilihan ({selectedRowIds.size})
            </button>
          )}
          <button
            type="button"
            onClick={loadRows}
            disabled={isLoading}
            className="flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {isLoading && hasLoadedOnce ? "Memperbarui..." : "Perbarui data"}
          </button>
          {canCreate && (
            <button
              type="button"
              onClick={openCreate}
              id="management-create-trigger"
              className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              {createLabel}
            </button>
          )}
        </div>
      </div>

      <div className="border-b border-border bg-card px-4 py-3 lg:px-6">
        <div className="grid gap-2 lg:grid-cols-[minmax(220px,1fr)_auto] lg:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="grid grid-cols-[1fr_96px] gap-2 lg:flex lg:items-center">
            {filters.length > 0 && (
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen((value) => !value)}
                aria-expanded={isMobileFiltersOpen}
                aria-controls="management-filters"
                className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter{activeFilterCount > 0 ? ` ${activeFilterCount}` : ""}
              </button>
            )}
            <select
              value={String(limit)}
              onChange={(event) => setLimit((event.target.value === "all" ? "all" : Number(event.target.value)) as ListLimit)}
              className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {LIST_LIMIT_OPTIONS.map((option) => (
                <option key={String(option.value)} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div id="management-filters" className={cn("grid grid-cols-1 gap-2 lg:contents", !isMobileFiltersOpen && "hidden lg:contents")}>
              {filters.map((filter) => {
                if (filter.type === "date-range") {
                  const draft = dateDraftValues[filter.key] || emptyDateRange()
                  const isApplied = Boolean(filterValues[filter.key])

                  return (
                    <div key={filter.key} className="flex flex-wrap items-end gap-2 rounded-lg border border-border bg-muted/20 p-2 lg:flex-nowrap lg:border-0 lg:bg-transparent lg:p-0">
                      <label className="min-w-[132px] flex-1 text-[11px] font-semibold text-muted-foreground">
                        {filter.label} mulai
                        <input
                          type="date"
                          aria-label={`${filter.label} mulai`}
                          value={draft.from}
                          onChange={(event) => updateDateDraft(filter.key, "from", event.target.value)}
                          className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-normal text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                        />
                      </label>
                      <label className="min-w-[132px] flex-1 text-[11px] font-semibold text-muted-foreground">
                        {filter.label} akhir
                        <input
                          type="date"
                          aria-label={`${filter.label} akhir`}
                          value={draft.to}
                          min={draft.from || undefined}
                          onChange={(event) => updateDateDraft(filter.key, "to", event.target.value)}
                          className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-normal text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => applyDateFilter(filter)}
                        disabled={!dateRangeIsComplete(draft)}
                        className="h-9 rounded-lg border border-primary/30 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Terapkan
                      </button>
                      {isApplied && (
                        <button
                          type="button"
                          onClick={() => clearDateFilter(filter)}
                          className="h-9 rounded-lg px-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  )
                }

                return (
                  <select
                    key={filter.key}
                    value={filterValues[filter.key] || "all"}
                    onChange={(event) => updateFilter(filter.key, event.target.value)}
                    className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="all">{filter.label}</option>
                    {filter.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive lg:mx-6" role="alert">
          <span>Gagal memperbarui data: {error}</span>
          <button type="button" onClick={loadRows} className="shrink-0 font-semibold underline">Coba lagi</button>
        </div>
      )}

      {isLoading && hasLoadedOnce && (
        <p className="px-4 pt-3 text-xs text-muted-foreground lg:px-6" role="status">Memperbarui daftar. Filter dan hasil terakhir tetap tersedia.</p>
      )}

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <div className={cn("overflow-hidden rounded-lg border border-border bg-card", renderMobileRow && "hidden md:block")}>
          <table className="w-full min-w-[900px] text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="bg-muted/70 text-xs uppercase text-muted-foreground">
              <tr>
                {canBulkSelect && (
                  <th className="w-12 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua record di halaman ini"
                      checked={allRowsSelected}
                      onChange={(event) => toggleAllRows(event.target.checked)}
                      disabled={rows.length === 0 || isBulkBusy}
                    />
                  </th>
                )}
                {columns.map((column) => (
                  <th key={column.key} className={cn("px-4 py-3 font-semibold", column.className)}>
                    {column.label}
                  </th>
                ))}
                {showActions && <th className="px-4 py-3 text-right font-semibold">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && !hasLoadedOnce ? (
                [1, 2, 3, 4].map((item) => (
                  <tr key={item}>
                    <td colSpan={columns.length + (showActions ? 1 : 0) + (canBulkSelect ? 1 : 0)} className="px-4 py-4">
                      <div className="h-10 animate-pulse rounded bg-muted" />
                    </td>
                  </tr>
                ))
              ) : error && rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (showActions ? 1 : 0) + (canBulkSelect ? 1 : 0)} className="px-4 py-14 text-center">
                    <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-500" />
                    <p className="text-sm font-medium text-red-600">{error}</p>
                    <button
                      type="button"
                      onClick={loadRows}
                      className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Coba lagi
                    </button>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (showActions ? 1 : 0) + (canBulkSelect ? 1 : 0)} className="px-4 py-14 text-center">
                    <p className="text-sm font-medium text-foreground">{emptyMessage}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Ubah pencarian/filter atau buat data baru bila diperlukan.</p>
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={getRowId(row)} id={`management-row-${getRowId(row)}`} data-management-row tabIndex={-1} className="hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-ring">
                    {canBulkSelect && (
                      <td className="px-4 py-3 align-top">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${getRowTitle?.(row) || getRowId(row)}`}
                          checked={selectedRowIds.has(getRowId(row))}
                          onChange={(event) => toggleRowSelection(getRowId(row), event.target.checked)}
                          disabled={isBulkBusy}
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td key={column.key} className={cn("px-4 py-3 align-top", column.className)}>
                        {column.render(row)}
                      </td>
                    ))}
                    {showActions && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {(() => {
                            const canMutate = canMutateRow(row)

                            return (
                              <>
                          {renderDetail && (
                            <button
                              type="button"
                              onClick={() => setDetailRow(row)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                              title="Detail"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          )}
                          {canUpdate && canMutate && (
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                              title={updateLabel}
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          )}
                          {canDelete && canMutate && (!adminOnlyDelete || session?.user.role === "admin") && (
                            <button
                              type="button"
                              onClick={() => requestDelete(row)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                              </>
                            )
                          })()}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {renderMobileRow && (
          <div className="space-y-3 md:hidden">
            {canBulkSelect && rows.length > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua record di halaman ini (mobile)"
                    checked={allRowsSelected}
                    onChange={(event) => toggleAllRows(event.target.checked)}
                    disabled={rows.length === 0 || isBulkBusy}
                  />
                  Pilih semua di halaman ini ({rows.length})
                </label>
                {selectedRowIds.size > 0 && (
                  <span className="text-xs font-medium text-primary">{selectedRowIds.size} dipilih</span>
                )}
              </div>
            )}
            {isLoading && !hasLoadedOnce ? (
              [1, 2, 3].map((item) => (
                <div key={item} className="rounded-lg border border-border bg-card p-4">
                  <div className="h-5 animate-pulse rounded bg-muted" />
                  <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="mt-3 h-8 animate-pulse rounded bg-muted" />
                </div>
              ))
            ) : error && rows.length === 0 ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-10 text-center">
                <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-500" />
                <p className="text-sm font-medium text-red-700">{error}</p>
                <button
                  type="button"
                  onClick={loadRows}
                  className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground hover:bg-muted"
                >
                  <RefreshCw className="h-4 w-4" />
                  Coba lagi
                </button>
              </div>
            ) : rows.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-card px-4 py-12 text-center">
                <p className="text-sm font-medium text-foreground">{emptyMessage}</p>
                <p className="mt-1 text-sm text-muted-foreground">Ubah pencarian/filter atau buat data baru bila diperlukan.</p>
              </div>
            ) : (
              rows.map((row) => {
                const canMutate = canMutateRow(row)

                return (
                  <article id={`management-row-${getRowId(row)}`} data-management-row key={getRowId(row)} tabIndex={-1} className="rounded-lg border border-border bg-card p-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {canBulkSelect && (
                      <label className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${getRowTitle?.(row) || getRowId(row)}`}
                          checked={selectedRowIds.has(getRowId(row))}
                          onChange={(event) => toggleRowSelection(getRowId(row), event.target.checked)}
                          disabled={isBulkBusy}
                        />
                        Pilih record
                      </label>
                    )}
                    {renderMobileRow(row, {
                      canMutate,
                      canDelete: canMutate && (!adminOnlyDelete || session?.user.role === "admin"),
                      openDetail: () => setDetailRow(row),
                      openEdit: () => openEdit(row),
                      deleteRow: async () => requestDelete(row),
                    })}
                  </article>
                )
              })
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
          {formatMeta(meta)}
          {meta.limit === "all" && meta.allLimitedTo ? `, dibatasi ${meta.allLimitedTo} baris` : ""}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage(meta.page - 1)}
            disabled={!canGoPrevious}
            className="flex h-8 items-center gap-1 rounded-lg border border-border px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => setPage(meta.page + 1)}
            disabled={!canGoNext}
            className="flex h-8 items-center gap-1 rounded-lg border border-border px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isFormOpen && renderCustomForm ? session ? renderCustomForm({
        mode,
        row: selectedRow,
        session,
        onClose: () => closeForm(true),
        onSubmitted: completeCustomForm,
      }) : (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="management-session-title"
            className="w-full max-w-md rounded-xl bg-card p-6 shadow-2xl"
          >
            <h2 id="management-session-title" className="text-base font-bold text-foreground">
              Menyiapkan sesi
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Form ini membutuhkan sesi pengguna yang aktif. Muat ulang sesi sebelum melanjutkan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => closeForm(true)}
                className="h-9 rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  void refreshFormSession().then((nextSession) => {
                    if (!nextSession) toast.error("Sesi belum dapat dimuat. Silakan masuk kembali.")
                  })
                }}
                className="h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Muat ulang sesi
              </button>
            </div>
          </section>
        </div>
      ) : isFormOpen && (
        <div className="fixed inset-0 z-[1100] flex items-start justify-center bg-foreground/50 p-0 backdrop-blur-sm md:items-center md:p-4">
          <form
            ref={formDialogRef}
            onSubmit={saveRow}
            noValidate
            role="dialog"
            aria-modal="true"
            aria-labelledby="management-form-title"
            className="flex max-h-[100dvh] min-h-full w-full max-w-3xl flex-col overflow-hidden bg-card shadow-2xl md:min-h-0 md:max-h-[90vh] md:rounded-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 id="management-form-title" className="text-base font-bold text-foreground">
                  {mode === "create" ? createLabel : updateLabel}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {mode === "create" ? `Buat data ${title.toLowerCase()} baru.` : getRowTitle?.(selectedRow as T) || getRowId(selectedRow as T)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => closeForm()}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Tutup form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {Object.keys(formErrors).length > 0 && (
                <div role="alert" aria-live="assertive" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  <p className="font-semibold">Periksa kolom berikut sebelum menyimpan:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {formFields.filter((field) => formErrors[field.key]).map((field) => (
                      <li key={field.key}>
                        <button
                          type="button"
                          className="underline underline-offset-2"
                          onClick={() => {
                            const target = Array.from(formDialogRef.current?.querySelectorAll<HTMLElement>("[data-form-field]") || [])
                              .find((element) => element.dataset.formField === field.key)
                            target?.focus()
                          }}
                        >
                          {formErrors[field.key]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                {formFields.map((field) => {
                  const value = formState[field.key]
                  const fieldClassName = cn(field.type === "textarea" && "md:col-span-2", field.className)

                  if (field.type === "textarea") {
                    return (
                      <label key={field.key} className={cn("block", fieldClassName)}>
                        <span className="mb-1 block text-xs font-semibold text-foreground">{field.label}</span>
                        <textarea
                          data-form-field={field.key}
                          value={String(value ?? "")}
                          onChange={(event) => updateFormField(field.key, event.target.value)}
                          placeholder={field.placeholder}
                          aria-invalid={Boolean(formErrors[field.key])}
                          aria-describedby={formErrors[field.key] ? `${field.key}-error` : undefined}
                          rows={4}
                          className={cn("w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring", formErrors[field.key] ? "border-destructive" : "border-input")}
                        />
                        {formErrors[field.key] && <span id={`${field.key}-error`} className="mt-1 block text-xs text-destructive">{formErrors[field.key]}</span>}
                      </label>
                    )
                  }

                  if (field.type === "select") {
                    return (
                      <label key={field.key} className={cn("block", fieldClassName)}>
                        <span className="mb-1 block text-xs font-semibold text-foreground">{field.label}</span>
                        <select
                          data-form-field={field.key}
                          value={String(value ?? "")}
                          onChange={(event) => updateFormField(field.key, event.target.value)}
                          aria-invalid={Boolean(formErrors[field.key])}
                          aria-describedby={formErrors[field.key] ? `${field.key}-error` : undefined}
                          className={cn("h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring", formErrors[field.key] ? "border-destructive" : "border-input")}
                        >
                          <option value="">Pilih {field.label}</option>
                          {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {formErrors[field.key] && <span id={`${field.key}-error`} className="mt-1 block text-xs text-destructive">{formErrors[field.key]}</span>}
                      </label>
                    )
                  }

                  if (field.type === "member-select") {
                    return (
                      <label key={field.key} className={cn("block", fieldClassName)}>
                        <span className="mb-1 block text-xs font-semibold text-foreground">{field.label}</span>
                        <SearchableMemberSelect
                          value={String(value ?? "")}
                          selected={formMemberOption(formState, field.key)}
                          placeholder={field.placeholder}
                          onChange={(option) => {
                            setFormState((current) => {
                              const next = {
                                ...current,
                                [field.key]: option?.id || "",
                                [`${field.key}Label`]: option?.name || option?.label || "",
                                [`${field.key}Callsign`]: option?.code || "",
                                [`${field.key}Phone`]: option?.phone || "",
                              }

                              return field.onMemberSelect ? field.onMemberSelect(option, next) : next
                            })
                          }}
                        />
                        {field.helperText && <span className="mt-1 block text-[11px] text-muted-foreground">{field.helperText}</span>}
                      </label>
                    )
                  }

                  if (field.type === "checkbox") {
                    return (
                      <label key={field.key} className={cn("flex items-center gap-2 self-end text-sm text-foreground", fieldClassName)}>
                        <input
                          type="checkbox"
                          checked={Boolean(value)}
                          onChange={(event) => setFormState((current) => ({ ...current, [field.key]: event.target.checked }))}
                          className="h-4 w-4 rounded border-input accent-primary"
                        />
                        {field.label}
                      </label>
                    )
                  }

                  return (
                    <label key={field.key} className={cn("block", fieldClassName)}>
                      <span className="mb-1 block text-xs font-semibold text-foreground">{field.label}</span>
                        <input
                          data-form-field={field.key}
                          type={field.type || "text"}
                          value={String(value ?? "")}
                        onChange={(event) => updateFormField(field.key, event.target.value)}
                        placeholder={field.placeholder}
                        aria-invalid={Boolean(formErrors[field.key])}
                        aria-describedby={formErrors[field.key] ? `${field.key}-error` : undefined}
                        className={cn("h-9 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring", formErrors[field.key] ? "border-destructive" : "border-input")}
                        />
                        {field.helperText && <span className="mt-1 block text-[11px] text-muted-foreground">{field.helperText}</span>}
                        {formErrors[field.key] && <span id={`${field.key}-error`} className="mt-1 block text-xs text-destructive">{formErrors[field.key]}</span>}
                    </label>
                  )
                })}
              </div>
              {renderFormExtra?.({
                values: formState,
                setValues: setFormState,
                mode,
                row: selectedRow,
              })}
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
              <button
                type="button"
                onClick={() => closeForm()}
                className="h-9 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {isSaving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {detailRow && renderDetail && (
        <div className="fixed inset-0 z-[1050] flex items-start justify-end bg-foreground/40 p-0 backdrop-blur-sm md:items-center md:p-4">
          <div ref={detailDialogRef} className="relative flex h-full max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden bg-card shadow-2xl md:max-h-[92vh] md:rounded-xl" role="dialog" aria-modal="true" aria-label="Detail data">
            <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-2.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Detail data</span>
              <button
                type="button"
                onClick={() => setDetailRow(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Tutup detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {renderDetail(detailRow, () => setDetailRow(null), loadRows)}
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[1150] flex items-center justify-center bg-foreground/50 p-4" role="presentation">
          <div
            ref={deleteDialogRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="management-delete-title"
            aria-describedby="management-delete-description"
            className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl"
          >
            <h2 id="management-delete-title" className="text-base font-bold text-foreground">Hapus data ini?</h2>
            <p id="management-delete-description" className="mt-2 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{getRowTitle?.(deleteTarget) || getRowId(deleteTarget)}</span>{adminOnlyDelete
                ? " akan dipindahkan ke Sampah. Admin dapat memulihkannya atau menghapusnya permanen dari menu Sampah marker."
                : " akan dihapus."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={cancelDelete}
                disabled={isDeleting}
                className="h-9 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={isDeleting}
                className="flex h-9 items-center gap-2 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isDeleting ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
