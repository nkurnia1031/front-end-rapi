"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { LogsManagement } from "@/components/entity-management-configs"

export default function DashboardLogsPage() {
  return (
    <DashboardPageShell activeMenu="dashboard" requireAdmin>
      <LogsManagement />
    </DashboardPageShell>
  )
}
