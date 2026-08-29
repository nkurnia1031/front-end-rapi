"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import UserManagement from "@/components/user-management"
import { toast } from "sonner"

export default function AnggotaPage() {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()
  const [activeMenu] = useState("dashboard")

  const handleLogout = () => {
    logout()
    toast.success("Berhasil keluar")
    router.push("/")
  }

  if (!session || session.user.role !== "admin") {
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
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Akses admin diperlukan.</p>
        </div>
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
      <div className="flex flex-1 flex-col overflow-hidden">
        <UserManagement session={session} />
      </div>
    </div>
  )
}
