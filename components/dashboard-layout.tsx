"use client"

import type { AuthSession } from "@/types/entities"

export type DashboardView =
  | "overview"
  | "manage-members"
  | "reports"
  | "incident-report"
  | "my-profile"
  | "custom-markers"

interface DashboardLayoutProps {
  session: AuthSession
  activeView: DashboardView
  onViewChange: (view: DashboardView) => void
  onLogout: () => void
  children: React.ReactNode
}

export default function DashboardLayout({
  session,
  activeView,
  onViewChange,
  onLogout,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-background">
      {/* Main Content Area - Full Width */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </div>
  )
}
