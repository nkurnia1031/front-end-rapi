"use client"

import { useEffect, useState } from "react"
import { Loader2, Search, X } from "lucide-react"
import { memberToOption, searchPanelMembers, type MemberOption } from "@/api/MemberPanelApi"
import type { Member } from "@/types/entities"

export function memberFallbackOption(input: {
  member?: Member | null
  memberId?: string | number | null
  label?: string | null
  callsign?: string | null
  ktaNumber?: string | null
}): MemberOption | null {
  if (input.member) {
    return memberToOption(input.member)
  }

  if (!input.memberId) {
    return null
  }

  const label = input.label && input.label !== "-" ? input.label : `Member ${input.memberId}`
  const details = [input.callsign, input.ktaNumber].filter((value) => value && value !== "-").join(" / ")

  return {
    id: String(input.memberId),
    label: details ? `${label} - ${details}` : label,
    name: label,
    code: input.callsign || undefined,
  }
}

export function SearchableMemberSelect({
  value,
  selected,
  onChange,
  placeholder = "Cari nama, callsign, KTA, email, atau telepon...",
}: {
  value: string
  selected: MemberOption | null
  onChange: (option: MemberOption | null) => void
  placeholder?: string
}) {
  const [query, setQuery] = useState("")
  const [options, setOptions] = useState<MemberOption[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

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

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={displayValue}
        onFocus={() => {
          setIsOpen(true)
          setQuery("")
        }}
        onChange={(event) => {
          setIsOpen(true)
          setQuery(event.target.value)
        }}
        placeholder={placeholder}
        className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
      />
      {(selected || value) && (
        <button
          type="button"
          onClick={() => {
            onChange(null)
            setQuery("")
            setOptions([])
          }}
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Lepas relasi anggota"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {isOpen && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg">
          {query.trim().length < 2 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">Ketik minimal 2 karakter untuk mencari anggota.</div>
          ) : isLoading ? (
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Mencari anggota...
            </div>
          ) : error ? (
            <div className="px-3 py-2 text-xs text-red-600">{error}</div>
          ) : options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">Tidak ada anggota ditemukan.</div>
          ) : (
            options.map((option) => (
              <button
                key={option.id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(option)
                  setIsOpen(false)
                  setQuery("")
                }}
                className="flex w-full flex-col rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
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
