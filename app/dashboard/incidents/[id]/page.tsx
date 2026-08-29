"use client"

import { useParams } from "next/navigation"
import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { IncidentDetailView } from "@/components/incident-detail-view"

export default function DashboardIncidentDetailPage() {
  const params = useParams<{ id: string }>()

  return (
    <DashboardPageShell activeMenu="dashboard" requireAdmin={false} allowedRoles={["admin", "member", "viewer"]}>
      <IncidentDetailView incidentId={params.id} />
    </DashboardPageShell>
  )
}
