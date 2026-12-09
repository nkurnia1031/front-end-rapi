import { normalizeUserRole, type User, type AuthSession, type Member } from "@/types/entities"
import { apiFetch, getAuthToken, getLoginApiPath, setAuthToken, subscribeAuthInvalidation } from "./BaseApi"
import { getMemberService } from "./MemberApi"

const SESSION_STORAGE_KEY = "rapi.auth.session"
const AUTH_REFRESH_TIMEOUT_MS = 10_000

interface LoginPayload {
  token: string
  user: User
  member?: Member | null
}

interface LegacyLoginPayload {
  jwt?: string
  token?: string
  user?: Partial<User> & { nama?: string; name?: string; display_label?: string; displayLabel?: string }
  member?: Member | null
  msg?: string
}

function decodeJwtPayload(token: string): Record<string, any> {
  if (typeof window === "undefined") return {}

  try {
    const payload = token.split(".")[1]
    if (!payload) return {}

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/")
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")
    return JSON.parse(window.atob(padded))
  } catch {
    return {}
  }
}

function normalizeLoginPayload(payload: LoginPayload | LegacyLoginPayload, fallbackEmail: string): LoginPayload {
  if ("token" in payload && payload.token && payload.user?.id && payload.user?.role) {
    const typedPayload = payload as LoginPayload
    return {
      ...typedPayload,
      user: {
        ...typedPayload.user,
        role: normalizeUserRole(typedPayload.user.role),
      },
    }
  }

  const token = (payload as LegacyLoginPayload).token || (payload as LegacyLoginPayload).jwt
  if (!token) {
    throw new Error((payload as LegacyLoginPayload).msg || "Login gagal.")
  }

  const decodedUser = decodeJwtPayload(token).sub || {}
  const rawUser = (payload as LegacyLoginPayload).user || {}
  const role = normalizeUserRole(rawUser.role || decodedUser.role)
  const now = new Date().toISOString()

  return {
    token,
    user: {
      id: String(rawUser.id || decodedUser.id || fallbackEmail),
      email: String(rawUser.email || decodedUser.email || fallbackEmail),
      password: "",
      role,
      name: String(rawUser.name || rawUser.nama || decodedUser.name || decodedUser.email || fallbackEmail),
      avatar: rawUser.avatar || decodedUser.avatar || null,
      display_label: String(rawUser.display_label || rawUser.displayLabel || decodedUser.display_label || rawUser.name || rawUser.nama || fallbackEmail),
      displayLabel: String(rawUser.displayLabel || rawUser.display_label || decodedUser.displayLabel || decodedUser.display_label || rawUser.name || rawUser.nama || fallbackEmail),
      memberId: rawUser.memberId || decodedUser.memberId,
      isActive: true,
      createdAt: String(rawUser.createdAt || decodedUser.createdAt || now),
      updatedAt: String(rawUser.updatedAt || decodedUser.updatedAt || now),
    },
    member: (payload as LegacyLoginPayload).member,
  }
}

class AuthService {
  private currentSession: AuthSession | null = null
  private listeners: Array<(session: AuthSession | null) => void> = []

  constructor() {
    this.currentSession = this.readStoredSession()
    subscribeAuthInvalidation(() => {
      if (this.currentSession !== null) {
        this.setSession(null)
      }
    })
  }

  subscribe(listener: (session: AuthSession | null) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.currentSession)
    }
  }

  private readStoredSession(): AuthSession | null {
    if (typeof window === "undefined" || !getAuthToken()) return null

    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)
      if (!raw) return null
      const stored = JSON.parse(raw) as AuthSession
      return stored?.user ? {
        ...stored,
        user: {
          ...stored.user,
          role: normalizeUserRole(stored.user.role),
        },
      } : null
    } catch {
      return null
    }
  }

  private setSession(payload: LoginPayload | null) {
    if (!payload) {
      this.currentSession = null
      setAuthToken(null)
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(SESSION_STORAGE_KEY)
      }
      this.notify()
      return
    }

    this.currentSession = {
      user: payload.user,
      member: payload.member || undefined,
    }
    setAuthToken(payload.token)

    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(this.currentSession))
    }

    this.notify()
  }

  async refreshSession(): Promise<AuthSession | null> {
    if (!getAuthToken()) {
      this.setSession(null)
      return null
    }

    const controller = new AbortController()
    let timeoutId: number | undefined
    const timeout = new Promise<never>((_, reject) => {
      timeoutId = window.setTimeout(() => {
        controller.abort()
        reject(new Error("Verifikasi sesi melewati batas waktu."))
      }, AUTH_REFRESH_TIMEOUT_MS)
    })

    try {
      const envelope = await Promise.race([
        apiFetch<{ status: boolean; data: LoginPayload }>(getLoginApiPath(), {
          method: "GET",
          signal: controller.signal,
        }),
        timeout,
      ])
      this.setSession(await this.withLinkedMember(envelope.data))
      return this.currentSession
    } catch {
      this.setSession(null)
      return null
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }

  async login(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const envelope = await apiFetch<{ status: boolean; data: LoginPayload | LegacyLoginPayload }>(getLoginApiPath(), {
        method: "POST",
        body: JSON.stringify({ username, email: username, password }),
      })

      const payload = normalizeLoginPayload(envelope.data, username)
      setAuthToken(payload.token)
      this.setSession(await this.withLinkedMember(payload))
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "username atau kata sandi tidak valid.",
      }
    }
  }

  async logout() {
    try {
      await apiFetch("Logout", { method: "POST" })
    } catch {
      // Local logout should still complete even if the token has already expired.
    } finally {
      this.setSession(null)
    }
  }

  getSession(): AuthSession | null {
    return this.currentSession
  }

  isLoggedIn(): boolean {
    return this.currentSession !== null
  }

  isAdmin(): boolean {
    return this.currentSession?.user.role === "admin"
  }

  isMember(): boolean {
    return this.currentSession?.user.role === "member"
  }

  getCurrentUser(): User | null {
    return this.currentSession?.user ?? null
  }

  getCurrentMember(): Member | null {
    return this.currentSession?.member ?? null
  }

  private async withLinkedMember(payload: LoginPayload): Promise<LoginPayload> {
    if (!payload.user.memberId || payload.member) {
      return payload
    }

    try {
      const member = await getMemberService().getById(String(payload.user.memberId))
      return {
        ...payload,
        member: member || null,
      }
    } catch {
      return {
        ...payload,
        member: null,
      }
    }
  }

  isUsingDefaultSession(): boolean {
    return false
  }

  isDefaultSessionEnabled(): boolean {
    return false
  }

  async registerUser(email: string, password: string, memberId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const now = new Date().toISOString()
      await apiFetch("Users-CRUD", {
        method: "POST",
        body: JSON.stringify({
          input: {
            email,
            password,
            role: "member",
            memberId,
            isActive: false,
            createdAt: now,
            updatedAt: now,
          },
        }),
      })
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Registrasi user gagal.",
      }
    }
  }

  async getAllMembers(): Promise<Member[]> {
    return getMemberService().getApprovedMembers()
  }
}

let instance: AuthService | null = null

export function getAuthService(): AuthService {
  if (!instance) {
    instance = new AuthService()
  }
  return instance
}
