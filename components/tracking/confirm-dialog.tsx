"use client"

import { useEffect } from "react"
import { AlertTriangle, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: "danger" | "warning" | "default"
  busy?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [busy, onCancel, open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-confirm-dialog-title"
      aria-describedby="tracking-confirm-dialog-desc"
    >
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg",
                tone === "danger"
                  ? "bg-red-100 text-red-700"
                  : tone === "warning"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-primary/10 text-primary"
              )}
            >
              <AlertTriangle className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h3 id="tracking-confirm-dialog-title" className="text-base font-semibold text-foreground">
                {title}
              </h3>
              <p id="tracking-confirm-dialog-desc" className="mt-1.5 text-sm leading-5 text-muted-foreground">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-md p-1 text-muted-foreground hover:bg-surface-subtle hover:text-foreground disabled:opacity-50"
            aria-label="Tutup dialog"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-3.5 text-sm font-medium text-foreground hover:bg-surface-subtle disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={busy}
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-md px-3.5 text-sm font-semibold text-white disabled:opacity-50",
              tone === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : tone === "warning"
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-primary hover:bg-brand-hover"
            )}
          >
            {busy ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
