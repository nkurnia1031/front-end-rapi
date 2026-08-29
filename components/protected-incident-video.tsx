"use client"

import { useEffect, useState } from "react"
import type { IncidentPhoto } from "@/types/entities"
import { getIncidentMediaBlob } from "@/api/PhotoApi"

interface ProtectedIncidentVideoProps {
  photo: IncidentPhoto
  className?: string
  autoPlay?: boolean
  muted?: boolean
  preload?: "none" | "metadata" | "auto"
}

export function ProtectedIncidentVideo({ photo, className, autoPlay, muted, preload = "metadata" }: ProtectedIncidentVideoProps) {
  const [src, setSrc] = useState<string | null>(null)
  const [poster, setPoster] = useState<string | undefined>()

  useEffect(() => {
    let disposed = false
    let mediaUrl: string | undefined
    let posterUrl: string | undefined

    void Promise.all([
      getIncidentMediaBlob(photo.id),
      photo.thumbnailUrl ? getIncidentMediaBlob(photo.id, "thumbnail").catch(() => null) : Promise.resolve(null),
    ]).then(([media, thumbnail]) => {
      if (disposed) return
      mediaUrl = URL.createObjectURL(media)
      if (thumbnail) posterUrl = URL.createObjectURL(thumbnail)
      setSrc(mediaUrl)
      setPoster(posterUrl)
    }).catch(() => {
      if (!disposed) setSrc(null)
    })

    return () => {
      disposed = true
      if (mediaUrl) URL.revokeObjectURL(mediaUrl)
      if (posterUrl) URL.revokeObjectURL(posterUrl)
    }
  }, [photo.id, photo.thumbnailUrl])

  if (!src) return <div className={className} role="status">Memuat video...</div>

  return <video src={src} poster={poster} controls autoPlay={autoPlay} muted={muted} preload={preload} className={className} aria-label={photo.caption || "Video kejadian"} />
}
