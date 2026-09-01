"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import IncidentReport from "@/components/incident-report"
import { toast } from "sonner"

export default function KejadianPage() {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()
  const [activeMenu] = useState("dashboard")

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/")
  }

  if (!session || session.user.role === "viewer") {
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
        <main id="main-content" className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Akun admin atau anggota diperlukan.</p>
        </main>
      </div>
    )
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
      <main id="main-content" className="flex flex-1 flex-col overflow-hidden">
        <IncidentReport session={session} />
      </main>
    </div>
  )
}
