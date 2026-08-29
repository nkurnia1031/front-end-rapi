"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { OperationsOverview } from "@/components/operations-overview"

export default function DashboardOperationsPage() {
  return (
    <DashboardPageShell activeMenu="dashboard">
      <OperationsOverview />
    </DashboardPageShell>
  )
}
