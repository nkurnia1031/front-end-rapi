"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import IncidentListPage from "@/components/incident-list-page"

export default function KejadianPublicPage() {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()
  const [activeMenu] = useState("kejadian")

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/")
  }

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-hidden bg-background">
      <Navbar
        activeMenu={activeMenu}
        onMenuChange={() => {}}
        session={session}
        onLogin={login}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
      />
      {session && session.user.role !== "viewer" ? (
        <IncidentListPage session={session} />
      ) : session ? (
        <div className="flex flex-1 items-center justify-center p-6">
      <p className="text-sm text-muted-foreground">Akun viewer hanya dapat melihat peta dan detail kejadian.</p>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-md text-center">
            <h1 className="text-xl font-bold text-foreground">Daftar Kejadian</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Silakan masuk untuk melihat tabel kejadian terbaru dari server.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
