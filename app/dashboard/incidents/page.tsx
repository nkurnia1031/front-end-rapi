"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { IncidentsManagement } from "@/components/entity-management-configs"

export default function DashboardIncidentsPage() {
  return (
    <DashboardPageShell activeMenu="dashboard" requireAdmin={false} allowedRoles={["admin", "member"]}>
      <IncidentsManagement />
    </DashboardPageShell>
  )
}
