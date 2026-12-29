export function statusTone(status: string, online = true) {
  if (!online || status === "offline") return "border-slate-200 bg-slate-50 text-slate-700"
  if (status === "responding" || status === "dispatched") return "border-red-200 bg-red-50 text-red-700"
  if (status === "on_scene") return "border-amber-200 bg-amber-50 text-amber-800"
  if (status === "returning") return "border-blue-200 bg-blue-50 text-blue-700"
  return "border-emerald-200 bg-emerald-50 text-emerald-700"
}

export function formatTime(value?: string | null) {
  if (!value) return "Belum ada"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Waktu tidak valid"
  return `${new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date)} WIB`
}

export function formatDateTime(value?: string | null) {
  if (!value) return "Belum ada"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Waktu tidak valid"
  return `${new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date)} WIB`
}

export function formatDistance(value?: number | null) {
  if (value == null) return "Jarak belum tersedia"
  return value >= 1000 ? `${(value / 1000).toFixed(1)} km` : `${Math.round(value)} m`
}

export function formatEta(value?: number | null) {
  if (value == null) return "ETA tidak tersedia"
  const minutes = Math.max(1, Math.round(value / 60))
  return `${minutes} menit`
}
