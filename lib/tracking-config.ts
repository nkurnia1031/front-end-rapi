export const TRACKING_POLL_INTERVAL_MS = 10_000
export const TRACKING_OFFLINE_AFTER_MS = 30_000

export function isTrackingEnabled(): boolean {
  const value = (process.env.NEXT_PUBLIC_TRACKING_ENABLED || "false").trim().toLowerCase()
  return ["1", "true", "yes", "on"].includes(value)
}

export function isTrackingStale(lastReceivedAt: string | null | undefined, now = Date.now()): boolean {
  if (!lastReceivedAt) return true
  const timestamp = Date.parse(lastReceivedAt)
  return !Number.isFinite(timestamp) || now - timestamp >= TRACKING_OFFLINE_AFTER_MS
}
