"use client"

import { useEffect, useId, useRef, useState } from "react"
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
  ariaLabel,
}: {
  value: string
  selected: MemberOption | null
  onChange: (option: MemberOption | null) => void
  placeholder?: string
  ariaLabel?: string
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
        aria-label={ariaLabel}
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
        placeholder={placeholder}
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
