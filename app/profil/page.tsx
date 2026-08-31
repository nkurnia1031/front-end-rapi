"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import { USER_ROLE_LABELS } from "@/types/entities"
import { toast } from "sonner"

export default function ProfilPage() {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()
  const [activeMenu] = useState("profil")

  const handleLogout = () => {
    logout()
    toast.success("Berhasil keluar")
    router.push("/")
  }

  if (!session) {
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
          <p className="text-muted-foreground">Silakan masuk untuk melihat profil Anda.</p>
        </main>
      </div>
    )
  }

  if (session.user.role === "viewer") {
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
        <main id="main-content" className="flex flex-1 items-center justify-center p-6">
          <section aria-labelledby="viewer-profile-title" className="w-full max-w-xl rounded-lg border border-border bg-card p-6 text-center">
            <h1 id="viewer-profile-title" className="text-xl font-bold text-foreground">Profil Saya</h1>
            <p className="mt-2 text-sm text-muted-foreground">Akun viewer hanya dapat melihat peta dan detail kejadian.</p>
          </section>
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
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-xl rounded-lg border border-border bg-card p-6">
            <div className="mb-5">
              <h1 className="text-xl font-bold text-foreground">Profil Saya</h1>
              <p className="text-sm text-muted-foreground">
                Informasi akun login dan relasi anggota. Data anggota dikelola melalui Manajemen Pengguna.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Nama</p>
                <p className="text-sm font-semibold text-foreground">
                  {session.user.display_label || session.user.displayLabel || session.user.name || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-semibold text-foreground">{session.user.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Peran</p>
                <p className="text-sm font-semibold text-foreground">{USER_ROLE_LABELS[session.user.role]}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ID Anggota</p>
                <p className="text-sm font-semibold text-foreground">{session.user.memberId || "-"}</p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Buka Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
