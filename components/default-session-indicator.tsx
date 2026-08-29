"use client"

import { useAuth } from "@/hooks/use-auth"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function DefaultSessionIndicator() {
  const { isDefaultSession, isDefaultSessionEnabled, user } = useAuth()
  const [isDismissed, setIsDismissed] = useState(false)

  if (!isDefaultSessionEnabled || !isDefaultSession || isDismissed) {
    return null
  }

  return (
    <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
      <Shield className="h-4 w-4 text-orange-600 dark:text-orange-400" />
      <AlertDescription className="flex items-center justify-between gap-4">
        <span className="text-orange-800 dark:text-orange-200">
          <strong>Mode Development:</strong> Menggunakan sesi admin default ({user?.email}). Tidak memerlukan login.
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsDismissed(true)}
          className="h-6 w-6 p-0 text-orange-600 hover:text-orange-800 hover:bg-orange-100 dark:text-orange-400 dark:hover:text-orange-200"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Tutup</span>
        </Button>
      </AlertDescription>
    </Alert>
  )
}
