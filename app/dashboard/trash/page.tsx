"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { MapMarkerTrash } from "@/components/map-marker-trash"

export default function DashboardMarkerTrashPage() {
  return (
    <DashboardPageShell activeMenu="dashboard" allowedRoles={["admin"]}>
      <MapMarkerTrash />
    </DashboardPageShell>
  )
}
