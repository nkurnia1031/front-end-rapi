"use client"

import { DashboardPageShell } from "@/components/dashboard-page-shell"
import { GuidesPage } from "@/components/guides-page"

export default function DashboardGuidesPage() {
  return (
    <DashboardPageShell activeMenu="panduan" requireAdmin={false}>
      <GuidesPage />
    </DashboardPageShell>
  )
}
