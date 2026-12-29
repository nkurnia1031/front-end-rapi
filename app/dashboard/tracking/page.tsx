"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { TrackingDashboard } from "@/components/tracking-dashboard"

export default function DashboardTrackingPage() {
  return (
    <DashboardPageShell activeMenu="tracking" requireAdmin={false} allowedRoles={["admin", "member", "viewer"]} scrollable>
      <TrackingDashboard />
    </DashboardPageShell>
  )
}
