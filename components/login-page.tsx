"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Lock, Mail, Eye, EyeOff, AlertCircle, LogIn } from "lucide-react"
import { getAuthService } from "@/api/AuthService"
import { Button } from "@/components/ui/button"

function getSafeCallbackUrl(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard"
  if (value === "/login" || value.startsWith("/login?")) {
    return "/dashboard"
  }
  return value
}

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const nextFieldErrors: typeof fieldErrors = {}
    if (!email.trim()) nextFieldErrors.email = "Email wajib diisi."
    if (!password) nextFieldErrors.password = "Kata sandi wajib diisi."
    setFieldErrors(nextFieldErrors)
    if (Object.keys(nextFieldErrors).length > 0) return

    setIsLoading(true)

    try {
      const result = await getAuthService().login(email, password)
      if (result.success) {
        const searchParams = new URLSearchParams(window.location.search)
        router.push(getSafeCallbackUrl(searchParams.get("callbackUrl")))
      } else {
        setError(result.error || "Masuk gagal. Periksa email dan kata sandi Anda.")
      }
    } catch {
      setError("Layanan masuk tidak tersedia. Periksa koneksi lalu coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main id="main-content" className="flex min-h-[100dvh] items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="mb-8 text-center">
          {/* <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">RAPI Dumai</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sistem Manajemen Bencana</p> */}
          <Image
            src="/RAPI KOTA DUMAI (4).png"
            alt="RAPI Logo"
            width={970}
            height={250}
            className="h-30 w-auto"
          />

        </div>

        {/* Login Card */}
        <div className="rounded-xl border border-border bg-card p-8 shadow-lg">
          <h1 className="mb-2 text-xl font-semibold text-foreground">Masuk ke akun</h1>
          <p className="mb-6 text-sm text-muted-foreground">Gunakan akun RAPI untuk melanjutkan ke aplikasi.</p>

          {/* Error Message */}
          {error && (
            <div role="alert" aria-live="assertive" className="mb-4 flex gap-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} noValidate className="space-y-4">
            {/* Email Input */}
            <div>
              <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setFieldErrors((current) => ({ ...current, email: undefined }))
                  }}
                  placeholder="email@domain.tld"
                  autoComplete="username"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
                  className={`h-10 w-full rounded-lg border bg-background pl-10 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${fieldErrors.email ? "border-destructive" : "border-input"}`}
                />
              </div>
              {fieldErrors.email && <p id="login-email-error" className="mt-1 text-xs text-destructive">{fieldErrors.email}</p>}
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-foreground">Kata sandi</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setFieldErrors((current) => ({ ...current, password: undefined }))
                  }}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                  className={`h-10 w-full rounded-lg border bg-background pl-10 pr-10 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${fieldErrors.password ? "border-destructive" : "border-input"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p id="login-password-error" className="mt-1 text-xs text-destructive">{fieldErrors.password}</p>}
            </div>


            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="h-10 w-full gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <LogIn className="h-4 w-4" />
              {isLoading ? "Memproses..." : "Masuk"}
            </Button>
          </form>

          {/* Footer Note */}
          {/* <div className="mt-4 rounded-lg bg-blue-50 p-3 text-center text-xs text-blue-900 border border-blue-200">
            <p>Sistem ini adalah demo untuk manajemen bencana di Kota Dumai.</p>
            <p className="mt-1">Gunakan akun demo untuk mencoba semua fitur.</p>
          </div> */}
        </div>

        {/* Security Note */}
        <div className="mt-6 text-center text-xs text-muted-foreground">
          <p>Akses dan sesi Anda diproses melalui layanan autentikasi aplikasi.</p>
        </div>
      </div>
    </main>
  )
}
