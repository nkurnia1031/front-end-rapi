"use client"

import type React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ShieldAlert } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"
import { Button } from "@/components/ui/button"
import type { UserRole } from "@/types/entities"

interface DashboardPageShellProps {
  children: React.ReactNode
  activeMenu?: string
  requireAdmin?: boolean
  allowedRoles?: UserRole[]
  scrollable?: boolean
}

export function DashboardPageShell({
  children,
  activeMenu = "dashboard",
  requireAdmin = true,
  allowedRoles,
  scrollable = false,
}: DashboardPageShellProps) {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()

  const handleLogout = () => {
    logout()
    toast.success("Berhasil keluar.")
    router.push("/")
  }

  const hasRoleAccess = Boolean(session && (!allowedRoles || allowedRoles.includes(session.user.role)))
  const hasAccess = Boolean(session && hasRoleAccess && (!requireAdmin || session.user.role === "admin"))

  if (!hasAccess) {
    const accessTitle = !session ? "Sesi diperlukan" : "Akses tidak diizinkan"
    const accessDescription = !session
      ? "Silakan masuk untuk membuka halaman ini."
      : !hasRoleAccess
        ? "Role akun ini tidak memiliki akses ke halaman tersebut."
        : "Halaman ini hanya dapat diakses oleh Administrator."

    return (
      <div className="app-viewport">
        <Navbar
          activeMenu={activeMenu}
          onMenuChange={() => {}}
          session={session}
          onLogin={login}
          onLogout={handleLogout}
          isLoggingIn={isLoggingIn}
        />
        <main id="main-content" className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-6">
          <section
            aria-labelledby="access-title"
            className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-center shadow-operational"
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-warning-bg text-warning-text">
              <ShieldAlert className="size-6" aria-hidden="true" />
            </div>
            <h1 id="access-title" className="mt-4 text-xl font-semibold text-foreground">
              {accessTitle}
            </h1>
            <p className="mt-2 text-sm leading-5 text-muted-foreground">{accessDescription}</p>
            <Button asChild className="mt-5">
              <Link href={session ? "/dashboard" : "/login"}>
                {session ? "Kembali ke dashboard" : "Masuk"}
              </Link>
            </Button>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="app-viewport">
      <Navbar
        activeMenu={activeMenu}
        onMenuChange={() => {}}
        session={session}
        onLogin={login}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
      />
      <main
        id="main-content"
        className={`app-shell-content${scrollable ? " overflow-y-auto overscroll-y-contain" : ""}`}
      >
        {children}
      </main>
    </div>
  )
}
