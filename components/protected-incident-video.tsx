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

interface VideoState {
  key: string
  src: string | null
  poster?: string
  status: "loading" | "ready" | "error"
}

export function ProtectedIncidentVideo({ photo, className, autoPlay, muted, preload = "metadata" }: ProtectedIncidentVideoProps) {
  const mediaKey = `${photo.id}:${photo.thumbnailUrl ?? ""}`
  const [videoState, setVideoState] = useState<VideoState>(() => ({
    key: mediaKey,
    src: null,
    status: "loading",
  }))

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
      setVideoState({ key: mediaKey, src: mediaUrl, poster: posterUrl, status: "ready" })
    }).catch(() => {
      if (!disposed) {
        setVideoState({ key: mediaKey, src: null, status: "error" })
      }
    })

    return () => {
      disposed = true
      if (mediaUrl) URL.revokeObjectURL(mediaUrl)
      if (posterUrl) URL.revokeObjectURL(posterUrl)
    }
  }, [mediaKey, photo.id, photo.thumbnailUrl])

  const state = videoState.key === mediaKey
    ? videoState
    : { key: mediaKey, src: null, poster: undefined, status: "loading" as const }

  if (state.status === "loading") return <div className={className} role="status" aria-live="polite">Memuat video...</div>
  if (state.status === "error" || !state.src) return <div className={className} role="alert">Video tidak dapat dimuat. Coba refresh data atau periksa akses media.</div>

  return <video src={state.src} poster={state.poster} controls autoPlay={autoPlay} muted={muted} preload={preload} className={className} aria-label={photo.caption || "Video kejadian"} onError={() => setVideoState({ key: mediaKey, src: null, status: "error" })} />
}
