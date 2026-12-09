"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Loader2 } from "lucide-react"

interface AuthGuardProps {
  children: React.ReactNode
}

const PUBLIC_ROUTES = ["/", "/login", "/tentang"]

function getSafeCallbackUrl(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard"
  if (value === "/login" || value.startsWith("/login?")) {
    return "/dashboard"
  }
  return value
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { isLoggedIn, refreshSession } = useAuth()
  const [isVerifyingAccess, setIsVerifyingAccess] = useState(true)

  const isPublicRoute = PUBLIC_ROUTES.includes(pathname)

  useEffect(() => {
    let isMounted = true

    void refreshSession().finally(() => {
      if (isMounted) {
        setIsVerifyingAccess(false)
      }
    })

    return () => {
      isMounted = false
    }
  }, [refreshSession])

  useEffect(() => {
    if (isVerifyingAccess) return

    if (!isLoggedIn && !isPublicRoute) {
      const query = window.location.search.replace(/^\?/, "")
      const currentUrl = `${pathname}${query ? `?${query}` : ""}`
      router.replace(`/login?callbackUrl=${encodeURIComponent(currentUrl)}`)
    }

    if (isLoggedIn && pathname === "/login") {
      const searchParams = new URLSearchParams(window.location.search)
      router.replace(getSafeCallbackUrl(searchParams.get("callbackUrl")))
    }
  }, [isLoggedIn, isPublicRoute, isVerifyingAccess, pathname, router])

  if (isVerifyingAccess || (!isLoggedIn && !isPublicRoute)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Memverifikasi akses...</p>
        </div>
      </div>
    )
  }

  if (isLoggedIn && pathname === "/login") {
    return null
  }

  return <>{children}</>
}
