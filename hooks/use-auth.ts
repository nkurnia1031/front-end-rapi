"use client"

import { useState, useEffect, useCallback, useSyncExternalStore } from "react"
import { getAuthService } from "@/api/AuthService"
import type { AuthSession } from "@/types/entities"

export function useAuth() {
  const authService = getAuthService()

  const session = useSyncExternalStore(
    (callback) => authService.subscribe(callback),
    () => authService.getSession(),
    () => null
  )

  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const login = useCallback(async (email: string, password: string) => {
    setIsLoggingIn(true)
    const result = await authService.login(email, password)
    setIsLoggingIn(false)
    return result
  }, [authService])

  const logout = useCallback(() => {
    void authService.logout()
  }, [authService])

  const refreshSession = useCallback(async () => {
    return authService.refreshSession()
  }, [authService])

  return {
    session,
    isLoggedIn: session !== null,
    isAdmin: session?.user.role === "admin",
    isMember: session?.user.role === "member",
    isViewer: session?.user.role === "viewer",
    user: session?.user ?? null,
    member: session?.member ?? null,
    login,
    logout,
    refreshSession,
    isLoggingIn,
    isDefaultSession: authService.isUsingDefaultSession(),
    isDefaultSessionEnabled: authService.isDefaultSessionEnabled(),
  }
}
