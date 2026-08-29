"use client"

import { useState, useEffect } from "react"
import {
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Activity,
} from "lucide-react"
import type { AuthSession, Incident } from "@/types/entities"
import { getIncidentService } from "@/api/IncidentApi"
import {
  INCIDENT_STATUS_LABELS,
  INCIDENT_CATEGORY_LABELS,
} from "@/types/entities"

interface DashboardOverviewProps {
  session: AuthSession
}

function StatCard({
  icon,
  label,
  value,
  bgColor,
  textColor,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  bgColor: string
  textColor: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bgColor} ${textColor}`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  )
}

export default function DashboardOverview({ session }: DashboardOverviewProps) {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)

  const isAdmin = session.user.role === "admin"

  useEffect(() => {
    async function load() {
      setLoading(true)
      const i = await getIncidentService().getAll()
      setIncidents(i)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  const activeIncidents = incidents.filter((i) => i.status !== "completed")
  const completedIncidents = incidents.filter((i) => i.status === "completed")

  // Recent incidents (last 5)
  const recentIncidents = [...incidents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">
            {isAdmin ? "Dashboard Administrator" : "Dashboard Anggota"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Selamat datang, {session.user.display_label || session.user.name || session.user.email}
          </p>
        </div>

        {/* Stats Cards */}
        {isAdmin ? (
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <StatCard
              icon={<FileText className="h-5 w-5" />}
              label="Total Kejadian"
              value={incidents.length}
              bgColor="bg-primary/10"
              textColor="text-primary"
            />
            <StatCard
              icon={<Clock className="h-5 w-5" />}
              label="Kejadian Selesai"
              value={completedIncidents.length}
              bgColor="bg-amber-100"
              textColor="text-amber-700"
            />
            <StatCard
              icon={<AlertTriangle className="h-5 w-5" />}
              label="Kejadian Aktif"
              value={activeIncidents.length}
              bgColor="bg-red-100"
              textColor="text-red-700"
            />
            <StatCard
              icon={<CheckCircle2 className="h-5 w-5" />}
              label="Selesai Ditangani"
              value={completedIncidents.length}
              bgColor="bg-emerald-100"
              textColor="text-emerald-700"
            />
          </div>
        ) : (
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-2">
            <StatCard
              icon={<FileText className="h-5 w-5" />}
              label="Total Kejadian"
              value={incidents.length}
              bgColor="bg-primary/10"
              textColor="text-primary"
            />
            <StatCard
              icon={<Activity className="h-5 w-5" />}
              label="Kejadian Aktif"
              value={activeIncidents.length}
              bgColor="bg-amber-100"
              textColor="text-amber-700"
            />
          </div>
        )}

        {/* Content Grids */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent Incidents */}
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-bold text-foreground">Kejadian Terkini</h2>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {incidents.length} total
              </span>
            </div>
            <div className="divide-y divide-border">
              {recentIncidents.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">Belum ada kejadian.</div>
              ) : (
                recentIncidents.map((inc) => (
                  <div key={inc.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="truncate text-sm font-medium text-foreground">{inc.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {INCIDENT_CATEGORY_LABELS[inc.category]} &middot; {INCIDENT_STATUS_LABELS[inc.status]}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      {new Date(inc.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-3">
              <h2 className="text-sm font-bold text-foreground">Info User</h2>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <div className="grid grid-cols-2 gap-3">
                <InfoItem label="Email" value={session.user.email} />
                <InfoItem label="Role" value={session.user.role === "admin" ? "Administrator" : "User"} />
                <InfoItem label="Nama" value={session.user.name || "-"} />
                <InfoItem label="Status" value={session.user.isActive ? "Aktif" : "Nonaktif"} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  )
}
