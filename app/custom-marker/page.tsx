"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import { CustomMarkerManagement } from "@/components/custom-marker-management"
import { toast } from "sonner"

export default function CustomMarkerPage() {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()
  const [activeMenu] = useState("custom-marker")

  const handleLogout = () => {
    logout()
    toast.success("Berhasil keluar")
    router.push("/")
  }

  // Redirect if not admin
  if (session && session.user.role !== "admin") {
    router.push("/")
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <p className="text-muted-foreground">Akses ditolak. Hanya admin.</p>
      </div>
    )
  }

  if (!session) {
    router.push("/")
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <p className="text-muted-foreground">Silakan masuk untuk membuka halaman ini.</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-hidden bg-background">
      {/* Top Navbar */}
      <Navbar
        activeMenu={activeMenu}
        onMenuChange={() => {}}
        session={session}
        onLogin={login}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
      />

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden p-6">
        <div className="mb-4">
          <h1 className="text-3xl font-bold text-foreground">Kelola Marker Kustom</h1>
          <p className="text-sm text-muted-foreground">
            Buat dan kelola marker peta dengan atribut yang fleksibel.
          </p>
        </div>
        <div className="flex-1 overflow-auto">
          <CustomMarkerManagement />
        </div>
      </div>
    </div>
  )
}
