"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { EvacuationPointsManagement } from "@/components/entity-management-configs"

export default function DashboardEvacuationPointsPage() {
  return (
    <DashboardPageShell activeMenu="dashboard" requireAdmin={false} allowedRoles={["admin", "member"]}>
      <EvacuationPointsManagement />
    </DashboardPageShell>
  )
}
