"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { SheltersManagement } from "@/components/entity-management-configs"

export default function DashboardSheltersPage() {
  return (
    <DashboardPageShell activeMenu="dashboard" requireAdmin={false} allowedRoles={["admin", "member"]}>
      <SheltersManagement />
    </DashboardPageShell>
  )
}
