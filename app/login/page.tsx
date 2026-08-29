"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import LoginPage from "@/components/login-page"

function getSafeCallbackUrl(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard"
  if (value === "/login" || value.startsWith("/login?")) {
    return "/dashboard"
  }
  return value
}

export default function LoginRoute() {
  const router = useRouter()
  const { isLoggedIn, refreshSession } = useAuth()

  useEffect(() => {
    void refreshSession()
  }, [refreshSession])

  useEffect(() => {
    if (isLoggedIn) {
      const searchParams = new URLSearchParams(window.location.search)
      router.replace(getSafeCallbackUrl(searchParams.get("callbackUrl")))
    }
  }, [isLoggedIn, router])

  if (isLoggedIn) {
    return null
  }

  return <LoginPage />
}
