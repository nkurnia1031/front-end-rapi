"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import {
  AlertCircle,
  Bell,
  BookOpen,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardList,
  FileSpreadsheet,
  House,
  Info,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  MapPinned,
  Menu,
  Radio,
  ScrollText,
  Signpost,
  Trash2,
  User,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { DashboardView } from "@/components/dashboard-layout"
import type { AuthSession } from "@/types/entities"

interface NavItem {
  label: string
  displayLabel?: string
  href: string
  icon: LucideIcon
}

interface NavGroup {
  label?: string
  items: NavItem[]
}

interface NavbarProps {
  activeMenu?: string
  onMenuChange?: (menu: string) => void
  session: AuthSession | null
  onLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  onLogout: () => void
  isLoggingIn: boolean
  forceShowLogin?: boolean
  onForceShowLoginHandled?: () => void
  currentDashboardView?: DashboardView
  onDashboardViewChange?: (view: DashboardView) => void
}

const dashboardItem: NavItem = {
  label: "Dashboard",
  href: "/dashboard",
  icon: LayoutDashboard,
}

const aboutItem: NavItem = {
  label: "Tentang",
  href: "/tentang",
  icon: Info,
}

const guideItem: NavItem = {
  label: "Panduan",
  href: "/dashboard/panduan",
  icon: BookOpen,
}

const reportItem: NavItem = { label: "LAPORAN", href: "/dashboard/kejadian", icon: FileSpreadsheet, displayLabel: "Laporan" }

const incidentItem: NavItem = {
  label: "Kejadian",
  href: "/dashboard/incidents",
  icon: ClipboardList,
}

const operationsItem: NavItem = {
  label: "Ringkasan operasional",
  href: "/dashboard/operations",
  icon: ChartNoAxesCombined,
}

const trackingItem: NavItem = {
  label: "Live tracking",
  href: "/dashboard/tracking",
  icon: Radio,
}

const shelterItem: NavItem = {
  label: "Posko",
  href: "/dashboard/shelters",
  icon: House,
}

const evacuationItem: NavItem = {
  label: "Titik evakuasi",
  href: "/dashboard/evacuation-points",
  icon: Signpost,
}

const logsItem: NavItem = {
  label: "Log aktivitas",
  href: "/dashboard/logs",
  icon: ScrollText,
}

const usersItem: NavItem = {
  label: "Manajemen pengguna",
  href: "/dashboard/anggota",
  icon: Users,
}

const markersItem: NavItem = {
  label: "Kelola marker kustom",
  href: "/custom-marker",
  icon: MapPinned,
}

const trashItem: NavItem = {
  label: "Sampah marker",
  href: "/dashboard/trash",
  icon: Trash2,
}

function isRouteActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && href !== "/dashboard" && pathname.startsWith(`${href}/`))
}

function navigationItemClass(active: boolean, compact = false) {
  return cn(
    "focus-ring flex items-center gap-3 rounded-sm font-medium transition-colors duration-[var(--motion-fast)] ease-[var(--motion-ease)]",
    compact ? "min-h-10 px-3 py-2 text-sm" : "min-h-11 px-3 py-2.5 text-sm",
    active
      ? "bg-surface-selected text-primary"
      : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
  )
}

function DesktopNavMenu({
  label,
  groups,
  pathname,
}: {
  label: ReactNode
  groups: NavGroup[]
  pathname: string
}) {
  const allItems = groups.flatMap((group) => group.items)
  const active = allItems.some((item) => isRouteActive(pathname, item.href))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "focus-ring flex min-h-10 items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium transition-colors duration-[var(--motion-fast)] ease-[var(--motion-ease)]",
            active
              ? "bg-surface-selected text-primary"
              : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
          )}
        >
          {label}
          <ChevronDown className="size-4" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {groups.map((group, groupIndex) => (
          <div key={group.label ?? `group-${groupIndex}`}>
            {groupIndex > 0 && <DropdownMenuSeparator />}
            {group.label && <DropdownMenuLabel>{group.label}</DropdownMenuLabel>}
            {group.items.map((item) => {
              const Icon = item.icon
              const itemActive = isRouteActive(pathname, item.href)

              return (
                <DropdownMenuItem key={item.href} asChild>
                  <Link
                    href={item.href}
                    aria-current={itemActive ? "page" : undefined}
                    className={cn(itemActive && "bg-surface-selected text-primary")}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.displayLabel ?? item.label}
                  </Link>
                </DropdownMenuItem>
              )
            })}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MobileNavGroup({
  label,
  items,
  pathname,
  onNavigate,
}: {
  label: string
  items: NavItem[]
  pathname: string
  onNavigate: () => void
}) {
  if (items.length === 0) return null

  const groupId = `mobile-nav-${label.toLowerCase().replaceAll(" ", "-")}`

  return (
    <section aria-labelledby={groupId}>
      <h2 id={groupId} className="px-3 pb-1 pt-3 text-xs font-semibold text-muted-foreground">
        {label}
      </h2>
      <div className="grid gap-1">
        {items.map((item) => {
          const Icon = item.icon
          const active = isRouteActive(pathname, item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={navigationItemClass(active)}
            >
              <Icon className="size-5" aria-hidden="true" />
              {item.displayLabel ?? item.label}
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default function Navbar({
  onMenuChange,
  session,
  onLogin,
  onLogout,
  isLoggingIn,
  forceShowLogin,
  onForceShowLoginHandled,
}: NavbarProps) {
  const pathname = usePathname()
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [loginError, setLoginError] = useState("")

  useEffect(() => {
    if (!forceShowLogin || session) return

    const timeoutId = window.setTimeout(() => {
      setShowLoginModal(true)
      onForceShowLoginHandled?.()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [forceShowLogin, session, onForceShowLoginHandled])

  const isLoggedIn = session !== null
  const isAdmin = session?.user.role === "admin"
  const isViewer = session?.user.role === "viewer"

  const mainItems = isLoggedIn ? [dashboardItem, guideItem, aboutItem] : [aboutItem]
  const reportItems = isLoggedIn && !isViewer ? [reportItem] : []
  const operationalItems = isLoggedIn
    ? [trackingItem, ...(isViewer ? [] : [incidentItem, ...(isAdmin ? [operationsItem] : []), shelterItem, evacuationItem, markersItem])]
    : []
  const administrationItems = isAdmin ? [logsItem, usersItem, trashItem] : []
  const managementGroups: NavGroup[] = [
    { label: "Operasional", items: operationalItems },
    ...(administrationItems.length > 0
      ? [{ label: "Administrasi", items: administrationItems }]
      : []),
  ]

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoginError("")
    const result = await onLogin(loginEmail, loginPassword)
    if (result.success) {
      setShowLoginModal(false)
      setLoginEmail("")
      setLoginPassword("")
      onMenuChange?.("dashboard")
      return
    }

    setLoginError(result.error || "Login gagal. Periksa email atau callsign dan kata sandi.")
  }

  const handleLoginOpenChange = (open: boolean) => {
    setShowLoginModal(open)
    if (!open) setLoginError("")
  }

  const handleLogout = () => {
    setShowMobileMenu(false)
    onLogout()
    onMenuChange?.("dashboard")
  }

  const displayName = session?.member?.fullName || session?.user.email || "Akun RAPI"
  const displayCallsign = session?.member?.membership.callsign || ""
  const displayRole = isAdmin ? "Administrator" : isViewer ? "Viewer" : "Anggota"
  const displayShortName = session?.member?.fullName?.split(" ")[0] || displayRole
  const displayInitials = displayName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <>
      <nav
        aria-label="Navigasi utama"
        className="layer-header relative flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 shadow-operational md:h-16 md:px-6"
      >
        <Link href={isLoggedIn ? "/dashboard" : "/login"} className="focus-ring flex min-w-0 items-center gap-3 rounded-sm">
          <Image
            src="/RAPI KOTA DUMAI (4).png"
            alt="RAPI Kota Dumai"
            width={970}
            height={250}
            priority
            className="h-7 w-auto sm:h-9"
          />
          <span className="hidden border-l border-border pl-3 text-xs text-muted-foreground xl:inline">
            Sistem Manajemen Bencana
          </span>
        </Link>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex">
          {mainItems.map((item) => {
            const Icon = item.icon
            const active = isRouteActive(pathname, item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-ring flex min-h-10 items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium transition-colors duration-[var(--motion-fast)] ease-[var(--motion-ease)]",
                  active
                    ? "bg-surface-selected text-primary"
                    : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}

          {reportItems.length > 0 && (
            <DesktopNavMenu label={<span>Menu</span>} groups={[{ items: reportItems }]} pathname={pathname} />
          )}

          {managementGroups.some((group) => group.items.length > 0) && (
            <DesktopNavMenu label={<span>Kelola</span>} groups={managementGroups} pathname={pathname} />
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            role="status"
            aria-label="Sistem operasional"
            className="hidden items-center gap-1.5 rounded-sm bg-success-bg px-2 py-1 text-success-text sm:flex"
          >
            <Radio className="size-3.5" aria-hidden="true" />
            <span className="text-xs font-semibold">LIVE</span>
          </div>

          {isLoggedIn && (
            <button
              type="button"
              disabled
              title="Notifikasi belum tersedia"
              aria-label="Notifikasi belum tersedia"
              className="flex size-10 items-center justify-center rounded-sm text-muted-foreground opacity-70"
            >
              <Bell className="size-5" aria-hidden="true" />
            </button>
          )}

          {isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="focus-ring flex min-h-10 items-center gap-2 rounded-sm px-1.5 py-1 transition-colors duration-[var(--motion-fast)] hover:bg-surface-subtle sm:px-2"
                  aria-label="Buka menu akun"
                >
                  <span className="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                    {displayInitials}
                  </span>
                  <span className="hidden text-left sm:block">
                    <span className="block max-w-28 truncate text-xs font-semibold leading-4 text-foreground">
                      {displayShortName}
                    </span>
                    <span className="block text-xs leading-4 text-muted-foreground">
                      {displayCallsign || displayRole}
                    </span>
                  </span>
                  <ChevronDown className="hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="py-3">
                  <span className="block truncate text-sm font-semibold text-foreground">{displayName}</span>
                  <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                    {session.user.email}
                  </span>
                  <span className="mt-2 inline-flex rounded-sm bg-surface-selected px-2 py-1 text-xs font-medium text-primary">
                    {displayRole}
                  </span>
                </DropdownMenuLabel>
                {!isViewer && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profil">
                        <User className="size-4" aria-hidden="true" />
                        Profil saya
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
                  <LogOut className="size-4" aria-hidden="true" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="focus-ring flex min-h-10 items-center gap-2 rounded-sm bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-operational transition-colors duration-[var(--motion-fast)] hover:bg-brand-hover"
            >
              <LogIn className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Masuk</span>
            </button>
          )}

          <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
            <SheetTrigger asChild>
              <button
                type="button"
                ref={mobileMenuTriggerRef}
                className="focus-ring flex size-10 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-[var(--motion-fast)] hover:bg-surface-subtle hover:text-foreground lg:hidden"
                aria-label="Buka navigasi"
                aria-controls={showMobileMenu ? "mobile-navigation-sheet" : undefined}
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              id="mobile-navigation-sheet"
              className="gap-0 p-0 lg:hidden"
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                mobileMenuTriggerRef.current?.focus()
              }}
            >
              <SheetHeader className="border-b border-border px-5 py-4 pr-14 text-left">
                <SheetTitle>Navigasi</SheetTitle>
                <SheetDescription>Pilih area kerja sesuai akses akun.</SheetDescription>
              </SheetHeader>
              <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">
                <MobileNavGroup label="Utama" items={mainItems} pathname={pathname} onNavigate={() => setShowMobileMenu(false)} />
                <MobileNavGroup label="Menu" items={reportItems} pathname={pathname} onNavigate={() => setShowMobileMenu(false)} />
                <MobileNavGroup label="Operasional" items={operationalItems} pathname={pathname} onNavigate={() => setShowMobileMenu(false)} />
                <MobileNavGroup label="Administrasi" items={administrationItems} pathname={pathname} onNavigate={() => setShowMobileMenu(false)} />

                {isLoggedIn && (
                  <section aria-labelledby="mobile-nav-account">
                    <h2 id="mobile-nav-account" className="px-3 pb-1 pt-3 text-xs font-semibold text-muted-foreground">
                      Akun
                    </h2>
                    <div className="mb-2 rounded-sm bg-surface-subtle px-3 py-3">
                      <p className="truncate text-sm font-semibold text-foreground">{displayShortName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{displayCallsign || displayRole}</p>
                    </div>
                    <div className="grid gap-1">
                      {!isViewer && (
                        <Link
                          href="/profil"
                          onClick={() => setShowMobileMenu(false)}
                          className={navigationItemClass(isRouteActive(pathname, "/profil"))}
                        >
                          <User className="size-5" aria-hidden="true" />
                          Profil saya
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="focus-ring flex min-h-11 items-center gap-3 rounded-sm px-3 py-2.5 text-left text-sm font-medium text-destructive transition-colors duration-[var(--motion-fast)] hover:bg-danger-bg"
                      >
                        <LogOut className="size-5" aria-hidden="true" />
                        Keluar
                      </button>
                    </div>
                  </section>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      <Dialog open={showLoginModal} onOpenChange={handleLoginOpenChange}>
        <DialogContent showCloseButton={false} className="overflow-hidden p-0 sm:max-w-sm">
          <DialogHeader className="flex-row items-center justify-between gap-3 bg-primary px-5 py-4 text-left">
            <div className="flex items-center gap-3">
              <Image
                src="/RAPI KOTA DUMAI (4).png"
                alt="RAPI Kota Dumai"
                width={970}
                height={250}
                className="h-8 w-auto brightness-200"
              />
              <div>
                <DialogTitle className="text-base text-primary-foreground">Masuk</DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-primary-foreground/75">
                  Gunakan akun RAPI yang aktif.
                </DialogDescription>
              </div>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                className="focus-ring flex size-10 items-center justify-center rounded-sm text-primary-foreground/80 transition-colors duration-[var(--motion-fast)] hover:bg-primary-foreground/10 hover:text-primary-foreground"
                aria-label="Tutup form masuk"
              >
                <span aria-hidden="true" className="text-xl leading-none">×</span>
              </button>
            </DialogClose>
          </DialogHeader>

          <form onSubmit={handleLogin} className="grid gap-4 p-5">
            {loginError && (
              <div role="alert" className="flex items-start gap-2 rounded-sm border border-destructive/30 bg-danger-bg p-3 text-sm text-danger-text">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}
            <div className="grid gap-2">
              <label htmlFor="navbar-login-identity" className="text-sm font-medium text-foreground">
                Email atau callsign
              </label>
              <input
                id="navbar-login-identity"
                type="text"
                value={loginEmail}
                onChange={(event) => {
                  setLoginEmail(event.target.value)
                  setLoginError("")
                }}
                placeholder="Masukkan email atau callsign"
                autoComplete="username"
                className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] duration-[var(--motion-fast)] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/35"
                required
                autoFocus
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="navbar-login-password" className="text-sm font-medium text-foreground">
                Kata sandi
              </label>
              <input
                id="navbar-login-password"
                type="password"
                value={loginPassword}
                onChange={(event) => {
                  setLoginPassword(event.target.value)
                  setLoginError("")
                }}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] duration-[var(--motion-fast)] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/35"
                required
              />
            </div>
            <p className="text-xs leading-4 text-muted-foreground">
              Jika lupa kata sandi, hubungi Administrator RAPI.
            </p>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="focus-ring flex h-10 w-full items-center justify-center gap-2 rounded-sm bg-primary text-sm font-semibold text-primary-foreground shadow-operational transition-[background-color,transform] duration-[var(--motion-fast)] hover:bg-brand-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingIn ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="size-4" aria-hidden="true" />
              )}
              {isLoggingIn ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
