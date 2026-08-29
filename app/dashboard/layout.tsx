"use client"

import { useAuth } from "@/hooks/use-auth"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { session } = useAuth()

  if (!session) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <p className="text-center text-muted-foreground">Silakan masuk untuk mengakses dashboard.</p>
      </div>
    )
  }

  return <>{children}</>
}
