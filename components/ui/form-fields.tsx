"use client"

import Image from "next/image"
import { cn } from "@/lib/utils"
import { FileCheck, Upload, Eye, Trash2 } from "lucide-react"

export function FieldInput({ label, value, onChange, placeholder, required, error, type = "text", maxLength }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string
  required?: boolean; error?: string; type?: string; maxLength?: number
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className={cn(
          "h-10 rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-1",
          error ? "border-destructive focus:ring-destructive" : "border-input focus:border-primary focus:ring-ring"
        )}
      />
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  )
}

export function FieldSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground transition-colors focus:outline-none focus:ring-1 focus:border-primary focus:ring-ring"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function FieldTextarea({ label, value, onChange, placeholder, rows = 3 }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
      />
    </div>
  )
}

export function FileUploadField({ label, file, onUpload, onRemove, accept }: {
  label: string; file: { name: string; previewUrl: string } | null
  onUpload: (f: File) => void; onRemove: () => void; accept?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      {file ? (
        <div className="flex items-center gap-3 rounded-lg border border-input bg-muted/30 p-3">
          {file.previewUrl && accept?.includes("image") ? (
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={file.previewUrl}
                alt={file.name}
                fill
                sizes="48px"
                className="object-cover"
                unoptimized
                loader={({ src }) => src}
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <FileCheck className="h-5 w-5 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
            <button type="button" onClick={() => window.open(file.previewUrl, "_blank")} className="text-xs text-primary hover:underline flex items-center gap-1">
              <Eye className="h-3 w-3" /> Lihat
            </button>
          </div>
          <button type="button" onClick={onRemove} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input p-6 transition-colors hover:border-primary/50 hover:bg-muted/20">
          <Upload className="h-6 w-6 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Klik untuk upload</span>
          <input type="file" accept={accept} className="sr-only" onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onUpload(f)
            e.target.value = ""
          }} />
        </label>
      )}
    </div>
  )
}
