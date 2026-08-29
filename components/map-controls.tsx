"use client"

import { useState } from "react"
import { Check, Layers, Map as MapIcon, Minus, Moon, Navigation, Plus, Satellite, Sun, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface MapControlsProps {
  onZoomIn?: () => void
  onZoomOut?: () => void
  onMyLocation?: () => void | Promise<boolean>
  onLayerChange?: (layer: string) => void
  currentLayer?: string
  className?: string
}

const MAP_LAYERS: Array<{ id: string; label: string; icon: LucideIcon }> = [
  { id: "light", label: "Terang", icon: Sun },
  { id: "dark", label: "Gelap", icon: Moon },
  { id: "satellite", label: "Satelit", icon: Satellite },
  { id: "streets", label: "Jalan", icon: MapIcon },
]

export function MapControls({
  onZoomIn,
  onZoomOut,
  onMyLocation,
  onLayerChange,
  currentLayer = "light",
  className,
}: MapControlsProps) {
  const [isLocating, setIsLocating] = useState(false)
  const [locationError, setLocationError] = useState(false)

  const handleMyLocation = async () => {
    if (!onMyLocation) return
    setIsLocating(true)
    try {
      const located = await onMyLocation()
      setLocationError(located === false)
    } finally {
      setTimeout(() => setIsLocating(false), 1000)
    }
  }

  const currentLayerData = MAP_LAYERS.find((l) => l.id === currentLayer) || MAP_LAYERS[0]

  return (
    <div
      className={cn(
        "relative flex flex-col gap-1 rounded-lg bg-background/95 p-1 shadow-lg backdrop-blur-sm ring-1 ring-border",
        className
      )}
    >
      {/* Zoom Controls */}
      <div className="flex flex-col gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 hover:bg-primary/10 hover:text-primary"
          onClick={onZoomIn}
          aria-label="Perbesar peta"
        >
          <Plus className="h-4 w-4" />
        </Button>
        <div className="h-px bg-border" />
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 hover:bg-primary/10 hover:text-primary"
          onClick={onZoomOut}
          aria-label="Perkecil peta"
        >
          <Minus className="h-4 w-4" />
        </Button>
      </div>

      <div className="h-px bg-border" />

      {/* My Location */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-9 w-9 hover:bg-primary/10 hover:text-primary",
          isLocating && "text-primary animate-pulse"
        )}
        onClick={handleMyLocation}
        aria-label="Lokasi saya"
        disabled={isLocating}
      >
        <Navigation className={cn("h-4 w-4", isLocating && "animate-spin")} />
      </Button>

      <div className="h-px bg-border" />

      {/* Layer Control */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 hover:bg-primary/10 hover:text-primary"
            aria-label="Ubah tampilan peta"
          >
            <Layers className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="flex items-center gap-2">
            <MapIcon className="h-4 w-4" />
            Jenis Peta
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {MAP_LAYERS.map((layer) => (
            <DropdownMenuItem
              key={layer.id}
              onClick={() => onLayerChange?.(layer.id)}
              className={cn(
                "flex items-center gap-2 cursor-pointer",
                currentLayer === layer.id && "bg-primary/10 text-primary font-medium"
              )}
            >
              <layer.icon className="h-4 w-4" />
              <span>{layer.label}</span>
              {currentLayer === layer.id && (
                <span className="ml-auto text-xs">✓</span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {locationError && (
        <p role="status" aria-live="polite" className="mt-2 w-56 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs font-medium text-danger-strong">
          Lokasi tidak diizinkan. Peta tetap dapat digunakan.
        </p>
      )}
    </div>
  )
}

// Compact horizontal version for mobile
export function MapControlsHorizontal({
  onZoomIn,
  onZoomOut,
  onMyLocation,
  onLayerChange,
  currentLayer = "light",
  className,
}: MapControlsProps) {
  const [isLocating, setIsLocating] = useState(false)
  const [locationError, setLocationError] = useState(false)

  const handleMyLocation = async () => {
    if (!onMyLocation) return
    setIsLocating(true)
    try {
      const located = await onMyLocation()
      setLocationError(located === false)
    } finally {
      setTimeout(() => setIsLocating(false), 1000)
    }
  }

  return (
    <div
      className={cn(
        "relative flex items-center gap-1 rounded-full bg-background/95 p-1 shadow-lg backdrop-blur-sm ring-1 ring-border",
        className
      )}
    >
      {/* Zoom In */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary"
        onClick={onZoomIn}
        aria-label="Perbesar"
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>

      {/* Zoom Out */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary"
        onClick={onZoomOut}
        aria-label="Perkecil"
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>

      <div className="w-px h-6 bg-border" />

      {/* My Location */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary",
          isLocating && "text-primary"
        )}
        onClick={handleMyLocation}
        aria-label="Lokasi saya"
        disabled={isLocating}
      >
        <Navigation className={cn("h-3.5 w-3.5", isLocating && "animate-spin")} />
      </Button>

      <div className="w-px h-6 bg-border" />

      {/* Layer Control */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary"
            aria-label="Ubah tampilan"
          >
            <Layers className="h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel className="text-xs">Jenis Peta</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {MAP_LAYERS.map((layer) => (
            <DropdownMenuItem
              key={layer.id}
              onClick={() => onLayerChange?.(layer.id)}
              className={cn(
                "flex items-center gap-2 text-sm cursor-pointer",
                currentLayer === layer.id && "bg-primary/10 text-primary font-medium"
              )}
            >
              <layer.icon className="h-4 w-4" />
              <span>{layer.label}</span>
              {currentLayer === layer.id && <span className="ml-auto text-xs">✓</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {locationError && (
        <p role="status" aria-live="polite" className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs font-medium text-danger-strong">
          Lokasi tidak diizinkan. Peta tetap dapat digunakan.
        </p>
      )}
    </div>
  )
}
