"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, ExternalLink, Link2Off, Loader2, Plus, RefreshCw, Save, Search, Shield, SlidersHorizontal, UserCog, Users, X } from "lucide-react"
import { toast } from "sonner"
import type { AuthSession, Member, User, UserRole } from "@/types/entities"
import { USER_ROLE_LABELS } from "@/types/entities"
import { getUserService, type UserCreateInput } from "@/api/UserApi"
import { getMemberPanelUrl, memberToOption, searchPanelMembers, type MemberOption } from "@/api/MemberPanelApi"
import { LIST_LIMIT_OPTIONS, useListQuery } from "@/hooks/use-list-query"
import { cn } from "@/lib/utils"
import type { ListLimit } from "@/api/BaseApi"

type EnrichedUser = User & {
  member?: Member | null
  memberDisplayLabel?: string
  memberCallsign?: string
  memberKtaNumber?: string
  memberRadioDevice?: string
}

interface UserManagementProps {
  session: AuthSession
}

type UserForm = {
  name: string
  display_label: string
  email: string
  role: UserRole
  avatar: string
  memberId: string
  isActive: boolean
  password: string
}

const emptyForm: UserForm = {
  name: "",
  display_label: "",
  email: "",
  role: "member",
  avatar: "",
  memberId: "",
  isActive: true,
  password: "",
}

function userLabel(user: EnrichedUser) {
  return user.display_label || user.displayLabel || user.name || user.email
}

function initials(value: string) {
  return value
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function statusStyle(isActive: boolean) {
  return isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
}

function memberFallbackOption(user: EnrichedUser): MemberOption | null {
  if (user.member) {
    return memberToOption(user.member)
  }

  if (!user.memberId) {
    return null
  }

  const name = user.memberDisplayLabel && user.memberDisplayLabel !== "-" ? user.memberDisplayLabel : `Member ${user.memberId}`
  const details = [user.memberCallsign, user.memberKtaNumber].filter((value) => value && value !== "-").join(" / ")

  return {
    id: String(user.memberId),
    label: details ? `${name} - ${details}` : name,
    name,
    code: user.memberCallsign,
  }
}

function SearchableMemberSelect({
  value,
  selected,
  onChange,
}: {
  value: string
  selected: MemberOption | null
  onChange: (option: MemberOption | null) => void
}) {
  const listboxId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const [options, setOptions] = useState<MemberOption[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  useEffect(() => {
    let isMounted = true
    const keyword = query.trim()

    if (!isOpen || keyword.length < 2) {
      const resetTimer = window.setTimeout(() => {
        if (!isMounted) return
        setOptions([])
        setError("")
        setIsLoading(false)
      }, 0)

      return () => {
        isMounted = false
        window.clearTimeout(resetTimer)
      }
    }

    const loadingTimer = window.setTimeout(() => {
      if (isMounted) setIsLoading(true)
    }, 0)
    const timer = window.setTimeout(() => {
      if (!isMounted) return

      searchPanelMembers(keyword, 10)
        .then((results) => {
          if (isMounted) {
            setOptions(results)
            setError("")
          }
        })
        .catch((err) => {
          if (isMounted) {
            setOptions([])
            setError(err instanceof Error ? err.message : "Gagal mencari anggota")
          }
        })
        .finally(() => {
          if (isMounted) {
            setIsLoading(false)
          }
        })
    }, 350)

    return () => {
      isMounted = false
      window.clearTimeout(loadingTimer)
      window.clearTimeout(timer)
    }
  }, [isOpen, query])

  const displayValue = isOpen ? query : selected?.label || (value ? `Member ${value}` : "")
  const selectOption = (option: MemberOption) => {
    onChange(option)
    setIsOpen(false)
    setQuery("")
    setHighlightedIndex(-1)
  }

  return (
    <div ref={rootRef} className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        role="combobox"
        aria-label="Anggota yang terhubung"
        aria-autocomplete="list"
        aria-controls={isOpen ? listboxId : undefined}
        aria-expanded={isOpen}
        aria-activedescendant={highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : undefined}
        data-modal-escape-boundary={isOpen ? "true" : undefined}
        value={displayValue}
        onFocus={() => {
          setIsOpen(true)
          setQuery("")
          setHighlightedIndex(-1)
        }}
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
            setIsOpen(false)
            setQuery("")
            setHighlightedIndex(-1)
          }
        }}
        onChange={(event) => {
          setIsOpen(true)
          setQuery(event.target.value)
          setHighlightedIndex(-1)
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            setIsOpen(false)
            setQuery("")
            setHighlightedIndex(-1)
            return
          }

          if (!isOpen && (event.key === "ArrowDown" || event.key === "Enter")) {
            event.preventDefault()
            setIsOpen(true)
            setQuery("")
            return
          }

          if (options.length === 0) return

          if (event.key === "ArrowDown") {
            event.preventDefault()
            setHighlightedIndex((current) => (current + 1) % options.length)
          } else if (event.key === "ArrowUp") {
            event.preventDefault()
            setHighlightedIndex((current) => (current <= 0 ? options.length - 1 : current - 1))
          } else if (event.key === "Enter" && highlightedIndex >= 0) {
            event.preventDefault()
            selectOption(options[highlightedIndex])
          }
        }}
        placeholder="Cari nama, callsign, KTA, email, atau telepon..."
        className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
      />
      {(selected || value) && (
        <button
          type="button"
          onClick={() => {
            onChange(null)
            setIsOpen(false)
            setQuery("")
            setOptions([])
            setHighlightedIndex(-1)
          }}
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Lepas relasi anggota"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {isOpen && (
        <div id={listboxId} role="listbox" aria-label="Hasil pencarian anggota" aria-busy={isLoading} className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg">
          {query.trim().length < 2 ? (
            <div role="status" className="px-3 py-2 text-xs text-muted-foreground">Ketik minimal 2 karakter untuk mencari anggota.</div>
          ) : isLoading ? (
            <div role="status" className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Mencari anggota...
            </div>
          ) : error ? (
            <div role="alert" className="px-3 py-2 text-xs text-red-600">{error}</div>
          ) : options.length === 0 ? (
            <div role="status" className="px-3 py-2 text-xs text-muted-foreground">Tidak ada anggota ditemukan.</div>
          ) : (
            options.map((option, index) => (
              <button
                key={option.id}
                type="button"
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={index === highlightedIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectOption(option)}
                className={`flex w-full flex-col rounded-md px-3 py-2 text-left text-sm ${index === highlightedIndex ? "bg-muted" : "hover:bg-muted"}`}
              >
                <span className="font-medium text-foreground">{option.name || option.label}</span>
                <span className="text-xs text-muted-foreground">
                  {[option.id, option.code, option.phone].filter(Boolean).join(" / ") || option.label}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default function UserManagement({ session: _session }: UserManagementProps) {
  const listQuery = useListQuery({ initialLimit: 10, sortBy: "id", sortWith: "DESC" })
  const { limit, meta, queryParams, setLimit, setMeta, setPage, setSearch } = listQuery
  const [users, setUsers] = useState<EnrichedUser[]>([])
  const [selectedUser, setSelectedUser] = useState<EnrichedUser | null>(null)
  const [selectedMemberOption, setSelectedMemberOption] = useState<MemberOption | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all")
  const [mode, setMode] = useState<"create" | "edit">("create")
  const [mobileView, setMobileView] = useState<"list" | "form">("list")
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [form, setForm] = useState<UserForm>(emptyForm)
  const [initialForm, setInitialForm] = useState<UserForm>(emptyForm)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [searchInput, setSearch])

  const requestFilters = useMemo(
    () => ({
      role: roleFilter === "all" ? undefined : roleFilter,
      isActive: statusFilter === "all" ? undefined : statusFilter === "active" ? 1 : 0,
    }),
    [roleFilter, statusFilter]
  )

  const loadUsers = useCallback(async (isActive: () => boolean = () => true) => {
    if (!isActive()) return

    setIsLoading(true)
    setLoadError("")
    try {
      const result = await getUserService().listUsers({
        ...queryParams,
        filters: requestFilters,
      })
      const rows = result.data as EnrichedUser[]
      if (!isActive()) return

      setUsers(rows)
      setMeta(result.meta)
      setHasLoadedOnce(true)
    } catch (error) {
      if (isActive()) {
        const message = error instanceof Error ? error.message : "Gagal memuat data user"
        setLoadError(message)
        toast.error(message)
      }
    } finally {
      if (isActive()) setIsLoading(false)
    }
  }, [queryParams, requestFilters, setMeta])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadUsers(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [loadUsers])

  const isFormDirty = JSON.stringify(form) !== JSON.stringify(initialForm)

  const closeUserForm = useCallback(() => {
    if (isFormDirty && !window.confirm("Perubahan belum disimpan. Tutup form dan buang perubahan?")) return

    setMode("create")
    setSelectedUser(null)
    setSelectedMemberOption(null)
    setForm(emptyForm)
    setInitialForm(emptyForm)
    setMobileView("list")
  }, [isFormDirty])

  const startCreate = () => {
    if (isFormDirty && !window.confirm("Perubahan belum disimpan. Mulai form baru dan buang perubahan?")) return

    setMode("create")
    setMobileView("form")
    setSelectedUser(null)
    setSelectedMemberOption(null)
    setForm(emptyForm)
    setInitialForm(emptyForm)
  }

  const startEdit = (user: EnrichedUser) => {
    if (isFormDirty && !window.confirm("Perubahan belum disimpan. Beralih ke user lain dan buang perubahan?")) return
    setMode("edit")
    setMobileView("form")
    setSelectedUser(user)
    setSelectedMemberOption(memberFallbackOption(user))
    const nextForm: UserForm = {
      name: user.name || "",
      display_label: user.display_label || user.displayLabel || "",
      email: user.email || "",
      role: user.role,
      avatar: user.avatar || "",
      memberId: user.memberId ? String(user.memberId) : "",
      isActive: Boolean(user.isActive),
      password: "",
    }
    setForm(nextForm)
    setInitialForm(nextForm)
  }

  const setRoleAndReset = (value: UserRole | "all") => {
    setRoleFilter(value)
    setPage(1)
  }

  const setStatusAndReset = (value: "all" | "active" | "inactive") => {
    setStatusFilter(value)
    setPage(1)
  }

  const validateForm = () => {
    if (!form.email.trim()) return "Email wajib diisi."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Format email tidak valid."
    if (mode === "create" && !form.password.trim()) return "Password wajib diisi untuk user baru."
    if (form.password.trim() && form.password.trim().length < 6) return "Password minimal 6 karakter."
    return ""
  }

  const saveUser = async (event: React.FormEvent) => {
    event.preventDefault()
    const validationError = validateForm()

    if (validationError) {
      toast.error(validationError)
      return
    }

    if (mode === "edit" && selectedUser) {
      const changes: string[] = []
      if (selectedUser.role !== form.role) {
        changes.push(`role menjadi ${USER_ROLE_LABELS[form.role]}`)
      }
      if (Boolean(selectedUser.isActive) !== form.isActive) {
        changes.push(form.isActive ? "mengaktifkan user" : "menonaktifkan user")
      }

      if (changes.length > 0 && !window.confirm(`Konfirmasi perubahan akses: ${changes.join(" dan ")}. Lanjutkan?`)) {
        return
      }
    }

    setIsSaving(true)
    try {
      const trimmedMemberId = form.memberId.trim()
      const payload: Partial<User> = {
        name: form.name.trim(),
        display_label: form.display_label.trim(),
        email: form.email.trim(),
        role: form.role,
        avatar: form.avatar.trim() || null,
        memberId: (trimmedMemberId || null) as unknown as string | undefined,
        isActive: form.isActive,
      }

      if (form.password.trim()) {
        payload.password = form.password.trim()
      }

      if (mode === "create") {
        await getUserService().createUser(payload as UserCreateInput)
        toast.success("User baru berhasil dibuat")
        setMode("create")
        setSelectedUser(null)
        setSelectedMemberOption(null)
        setForm(emptyForm)
        setInitialForm(emptyForm)
        setMobileView("list")
      } else if (selectedUser) {
        const updated = await getUserService().update(selectedUser.id, payload)
        toast.success("Data user berhasil diperbarui")
        const savedForm: UserForm = {
          ...form,
          memberId: trimmedMemberId,
          password: "",
        }
        setForm(savedForm)
        setInitialForm(savedForm)
        setSelectedUser({
          ...selectedUser,
          ...(updated || {}),
          name: savedForm.name,
          display_label: savedForm.display_label,
          email: savedForm.email,
          role: savedForm.role,
          avatar: savedForm.avatar || null,
          memberId: trimmedMemberId || undefined,
          isActive: savedForm.isActive,
        })
      }

      await loadUsers()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan data user")
    } finally {
      setIsSaving(false)
    }
  }

  const canGoPrevious = meta.page > 1 && !isLoading
  const canGoNext = meta.limit !== "all" && meta.page < meta.totalPages && !isLoading
  const formTitle = mode === "create" ? "Tambah User" : "Edit User"

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-2 lg:px-6 lg:py-4">
        <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-foreground lg:text-lg">Pengelolaan User</h1>
          <p className="hidden text-xs text-muted-foreground lg:block lg:text-sm">
            {meta.total} user ditemukan. Data anggota tetap dikelola lewat panel.rapi.
          </p>
        </div>
        <div className="flex shrink-0 justify-end gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => void loadUsers()}
            disabled={isLoading}
            className="flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} />
            {isLoading && hasLoadedOnce ? "Memperbarui..." : "Perbarui data"}
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="flex h-7 items-center gap-1 rounded-lg bg-primary px-2 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-3 w-3" />
            Tambah
          </button>
        </div>
        <div className="hidden gap-2 lg:flex">
          <button
            type="button"
            onClick={() => void loadUsers()}
            disabled={isLoading}
            className="flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            {isLoading && hasLoadedOnce ? "Memperbarui..." : "Perbarui data"}
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Tambah User
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-b border-border bg-card px-4 py-3 lg:flex-row lg:items-center lg:gap-3 lg:px-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari email, nama, atau member ID..."
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="grid grid-cols-[1fr_96px] gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileFiltersOpen((value) => !value)}
            aria-expanded={isMobileFiltersOpen}
            aria-controls="user-management-filters"
            className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
          </button>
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
        </div>
        <div id="user-management-filters" className={cn("grid gap-2 lg:contents", !isMobileFiltersOpen && "hidden lg:contents")}>
        <select
          value={roleFilter}
          onChange={(event) => setRoleAndReset(event.target.value as UserRole | "all")}
          className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">Semua Role</option>
          <option value="admin">{USER_ROLE_LABELS.admin}</option>
          <option value="member">{USER_ROLE_LABELS.member}</option>
          <option value="viewer">{USER_ROLE_LABELS.viewer}</option>
        </select>
        <select
          value={statusFilter}
          onChange={(event) => setStatusAndReset(event.target.value as "all" | "active" | "inactive")}
          className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
        <select
          value={String(limit)}
          onChange={(event) => setLimit((event.target.value === "all" ? "all" : Number(event.target.value)) as ListLimit)}
          className="hidden h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring lg:block"
        >
          {LIST_LIMIT_OPTIONS.map((option) => (
            <option key={String(option.value)} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        </div>
      </div>

      {loadError && (
        <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive lg:mx-6" role="alert">
          <span>Gagal memperbarui daftar user: {loadError}</span>
          <button type="button" onClick={() => void loadUsers()} className="shrink-0 font-semibold underline">Coba lagi</button>
        </div>
      )}
      {isLoading && hasLoadedOnce && <p className="px-4 pt-3 text-xs text-muted-foreground lg:px-6" role="status">Memperbarui daftar user. Hasil terakhir tetap tersedia.</p>}

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(420px,0.9fr)]">
        <div className={cn("flex min-h-0 flex-col border-r border-border", mobileView === "form" && "hidden lg:flex")}>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {isLoading && !hasLoadedOnce ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : loadError && users.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 px-4 text-center" role="alert">
                <p className="text-sm font-medium text-destructive">Gagal memuat daftar user.</p>
                <p className="text-xs text-muted-foreground">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void loadUsers()}
                  className="mt-1 inline-flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Coba lagi
                </button>
              </div>
            ) : users.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2">
                <Users className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Tidak ada user ditemukan.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => startEdit(user)}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 lg:gap-4 lg:px-6 lg:py-4",
                      selectedUser?.id === user.id && mode === "edit" && "bg-primary/5"
                    )}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <span className="text-sm font-bold">{initials(userLabel(user))}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{userLabel(user)}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                  Anggota: {user.memberDisplayLabel || "-"} / {user.memberCallsign || "-"}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        {USER_ROLE_LABELS[user.role]}
                      </span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", statusStyle(user.isActive))}>
                        {user.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-6">
            <p className="text-xs text-muted-foreground">
              Halaman {meta.page} dari {meta.totalPages}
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
        </div>

        <div className={cn("min-h-0 overflow-y-auto bg-background p-4 lg:p-6", mobileView === "list" && "hidden lg:block")}>
          <form onSubmit={saveUser} className="space-y-5 rounded-lg border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={closeUserForm}
                className="flex h-8 items-center gap-1 rounded-lg border border-border px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted lg:hidden"
              >
                <ChevronLeft className="h-4 w-4" />
                Daftar
              </button>
              <div>
              <p className="text-sm font-bold text-foreground">{formTitle}</p>
                <p className="text-xs text-muted-foreground">
                  {mode === "create" ? "Buat akun login baru di tabel users." : `${selectedUser?.id} - update atribut tabel users.`}
                </p>
              </div>
              <UserCog className="h-5 w-5 text-primary" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Nama</label>
                <input
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Label tampilan</label>
                <input
                  value={form.display_label}
                  onChange={(event) => setForm((prev) => ({ ...prev, display_label: event.target.value }))}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Role</label>
                <select
                  value={form.role}
                  onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value as UserRole }))}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="admin">{USER_ROLE_LABELS.admin}</option>
                  <option value="member">{USER_ROLE_LABELS.member}</option>
                  <option value="viewer">{USER_ROLE_LABELS.viewer}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Avatar URL</label>
                <input
                  value={form.avatar}
                  onChange={(event) => setForm((prev) => ({ ...prev, avatar: event.target.value }))}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  {mode === "create" ? "Password" : "Password Baru"}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  placeholder={mode === "create" ? "Minimal 6 karakter" : "Kosongkan jika tidak diubah"}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                  required={mode === "create"}
                  minLength={6}
                />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Relasi Anggota</p>
                  <p className="text-sm text-foreground">{selectedMemberOption?.label || "Belum terhubung"}</p>
                </div>
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-2">
                <SearchableMemberSelect
                  value={form.memberId}
                  selected={selectedMemberOption}
                  onChange={(option) => {
                    setSelectedMemberOption(option)
                    setForm((prev) => ({ ...prev, memberId: option?.id || "" }))
                  }}
                />
                <div className="flex flex-col gap-2 sm:flex-row">
                  {form.memberId ? (
                    <a
                      href={getMemberPanelUrl(form.memberId)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Perbarui data anggota
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-muted-foreground opacity-60"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Perbarui data anggota
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMemberOption(null)
                      setForm((prev) => ({ ...prev, memberId: "" }))
                    }}
                    className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Link2Off className="h-4 w-4" />
                    Lepas Relasi
                  </button>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              User aktif
            </label>

            <div className="flex justify-end gap-2">
              {mode === "edit" && (
                <button
                  type="button"
                  onClick={closeUserForm}
                  className="h-9 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                disabled={isSaving}
                className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {isSaving ? "Menyimpan..." : mode === "create" ? "Tambah User" : "Simpan User"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
