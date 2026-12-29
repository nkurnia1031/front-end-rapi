"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ArchiveRestore, Loader2, RefreshCw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  getMapMarkerTrash,
  permanentlyDeleteMapMarkers,
  restoreMapMarkers,
  type MapMarkerTrashRecord,
} from "@/api/MapMarkersTrashApi"

function formatDate(value: string | null): string {
  if (!value) return "-"
  const date = new Date(value.replace(" ", "T"))
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date)
}

export function MapMarkerTrash() {
  const [records, setRecords] = useState<MapMarkerTrashRecord[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setRecords(await getMapMarkerTrash())
      setSelectedIds(new Set())
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Sampah marker belum dapat dimuat."
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getMapMarkerTrash()
      .then((items) => {
        if (cancelled) return
        setRecords(items)
        setSelectedIds(new Set())
        setError(null)
      })
      .catch((loadError) => {
        if (cancelled) return
        const message = loadError instanceof Error ? loadError.message : "Sampah marker belum dapat dimuat."
        setError(message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filteredRecords = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return records.filter((record) =>
      !needle || `${record.title} ${record.id} ${record.typeLabel}`.toLowerCase().includes(needle)
    )
  }, [records, search])

  const selectedRecords = filteredRecords.filter((record) => selectedIds.has(`${record.type}:${record.id}`))
  const allVisibleSelected = filteredRecords.length > 0 && filteredRecords.every((record) => selectedIds.has(`${record.type}:${record.id}`))

  const toggleRecord = (record: MapMarkerTrashRecord, checked: boolean) => {
    const key = `${record.type}:${record.id}`
    setSelectedIds((current) => {
      const next = new Set(current)
      if (checked) next.add(key)
      else next.delete(key)
      return next
    })
  }

  const toggleVisible = (checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current)
      filteredRecords.forEach((record) => {
        const key = `${record.type}:${record.id}`
        if (checked) next.add(key)
        else next.delete(key)
      })
      return next
    })
  }

  const runAction = async (action: "restore" | "permanent-delete") => {
    if (isWorking || selectedRecords.length === 0) return
    if (action === "permanent-delete" && !window.confirm(
      `Hapus permanen ${selectedRecords.length} record terpilih? Data record tidak dapat dipulihkan. Catatan tindakan akan tersimpan di Log Aktivitas.`
    )) return

    setIsWorking(true)
    const groups = new Map<MapMarkerTrashRecord["type"], string[]>()
    selectedRecords.forEach((record) => groups.set(record.type, [...(groups.get(record.type) || []), record.id]))

    let affected = 0
    let failures = 0
    try {
      for (const [type, ids] of groups) {
        for (let start = 0; start < ids.length; start += 500) {
          const chunk = ids.slice(start, start + 500)
          try {
            const result = action === "restore"
              ? await restoreMapMarkers(type, chunk)
              : await permanentlyDeleteMapMarkers(type, chunk)
            affected += Number(result.affected || 0)
          } catch {
            failures += 1
          }
        }
      }

      if (failures > 0) toast.error(`${affected} record diproses; ${failures} kelompok gagal diproses.`)
      else toast.success(action === "restore" ? `${affected} record dipulihkan.` : `${affected} record dihapus permanen.`)
      await refresh()
    } finally {
      setIsWorking(false)
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="flex flex-col gap-3 border-b border-border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <div>
          <h1 className="text-lg font-bold text-foreground">Sampah marker</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Record yang dihapus dapat dipulihkan. Penghapusan permanen dicatat di Log Aktivitas.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => void refresh()} disabled={isLoading || isWorking} className="gap-2">
          {isLoading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          Perbarui
        </Button>
      </header>

      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3 md:flex-row md:items-center lg:px-6">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari judul, ID, atau jenis marker..."
          aria-label="Cari di Sampah marker"
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-muted-foreground" role="status">{selectedRecords.length} dipilih · {records.length} di Sampah</span>
          <Button type="button" variant="outline" onClick={() => void runAction("restore")} disabled={isWorking || selectedRecords.length === 0} className="gap-2">
            {isWorking ? <Loader2 className="size-4 animate-spin" /> : <ArchiveRestore className="size-4" />}
            Pulihkan pilihan
          </Button>
          <Button type="button" variant="destructive" onClick={() => void runAction("permanent-delete")} disabled={isWorking || selectedRecords.length === 0} className="gap-2">
            <Trash2 className="size-4" />
            Hapus permanen
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        {error ? (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">Record marker di Sampah</caption>
              <thead className="bg-muted/70 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="w-12 px-4 py-3">
                    <input type="checkbox" aria-label="Pilih semua hasil" checked={allVisibleSelected} onChange={(event) => toggleVisible(event.target.checked)} disabled={filteredRecords.length === 0 || isWorking} />
                  </th>
                  <th className="px-4 py-3 font-semibold">Record</th>
                  <th className="px-4 py-3 font-semibold">Jenis</th>
                  <th className="px-4 py-3 font-semibold">Dihapus pada</th>
                  <th className="px-4 py-3 font-semibold">Dibuat pada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading && records.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Memuat Sampah marker...</td></tr>
                ) : filteredRecords.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">{search ? "Tidak ada record yang cocok." : "Sampah marker kosong."}</td></tr>
                ) : filteredRecords.map((record) => {
                  const key = `${record.type}:${record.id}`
                  return (
                    <tr key={key} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <input type="checkbox" aria-label={`Pilih ${record.title}`} checked={selectedIds.has(key)} onChange={(event) => toggleRecord(record, event.target.checked)} disabled={isWorking} />
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{record.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{record.id}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{record.typeLabel}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(record.deletedAt)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(record.createdAt)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
