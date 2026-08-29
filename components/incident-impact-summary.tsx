import type React from "react"
import { History, Landmark, Sprout } from "lucide-react"
import type { Incident } from "@/types/entities"
import { INCIDENT_STATUS_LABELS } from "@/types/entities"
import {
  EMPTY_INCIDENT_IMPACT_LABEL,
  getImpactItemLabel,
  getIncidentImpactData,
} from "@/lib/incident-impact"
import { cn } from "@/lib/utils"

interface IncidentImpactSummaryProps {
  incident: Incident
  compact?: boolean
  className?: string
}

function formatConditionUpdateDate(value?: string) {
  if (!value) return "Waktu belum tercatat"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function IncidentImpactSummary({ incident, compact = false, className }: IncidentImpactSummaryProps) {
  const impact = getIncidentImpactData(incident)
  const hasData = impact.damagedFacilities.length + impact.impactedLivelihoods.length + impact.conditionUpdates.length > 0

  if (compact) {
    return (
      <div className={cn("grid gap-2 text-xs text-muted-foreground sm:grid-cols-3", className)}>
        <CompactImpactGroup title="Fasilitas rusak" items={impact.damagedFacilities.map(getImpactItemLabel)} />
        <CompactImpactGroup title="Mata pencaharian" items={impact.impactedLivelihoods.map(getImpactItemLabel)} />
        <CompactImpactGroup
          title="Update kondisi"
          items={impact.conditionUpdates
            .slice()
            .sort((a, b) => String(b.occurredAt || "").localeCompare(String(a.occurredAt || "")))
            .map((update) => INCIDENT_STATUS_LABELS[update.status] || update.status)}
        />
      </div>
    )
  }

  return (
    <section className={cn("rounded-lg border border-border bg-card p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Dampak dan perkembangan</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Fasilitas rusak, mata pencaharian terdampak, dan pembaruan kondisi kejadian.
          </p>
        </div>
        {!hasData && <span className="text-xs text-muted-foreground">{EMPTY_INCIDENT_IMPACT_LABEL}</span>}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <ImpactGroup icon={<Landmark className="h-4 w-4" />} title="Fasilitas rusak" items={impact.damagedFacilities.map(getImpactItemLabel)} />
        <ImpactGroup icon={<Sprout className="h-4 w-4" />} title="Mata pencaharian" items={impact.impactedLivelihoods.map(getImpactItemLabel)} />
        <ImpactGroup
          icon={<History className="h-4 w-4" />}
          title="Update kondisi"
          items={impact.conditionUpdates
            .slice()
            .sort((a, b) => String(b.occurredAt || "").localeCompare(String(a.occurredAt || "")))
            .map((update) => {
              const status = INCIDENT_STATUS_LABELS[update.status] || update.status
              const actorLabel = update.actor?.label || update.updatedBy
              const actorCallsign = update.actor?.callsign ? ` (${update.actor.callsign})` : ""
              const actor = actorLabel ? ` oleh ${actorLabel}${actorCallsign}` : ""
              const notes = update.notes ? `: ${update.notes}` : ""
              return `${status} - ${formatConditionUpdateDate(update.occurredAt)}${actor}${notes}`
            })}
        />
      </div>
    </section>
  )
}

function CompactImpactGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-md bg-muted/30 px-2 py-1.5">
      <span className="font-semibold text-foreground">{title}</span>
      {items.length === 0 ? (
        <span className="ml-1">{EMPTY_INCIDENT_IMPACT_LABEL}</span>
      ) : (
        <span className="ml-1">{items.slice(0, 2).join(", ")}{items.length > 2 ? ` +${items.length - 2}` : ""}</span>
      )}
    </div>
  )
}

function ImpactGroup({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-border bg-muted/20 p-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="text-primary">{icon}</span>
        {title}
      </div>
      {items.length === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">{EMPTY_INCIDENT_IMPACT_LABEL}</p>
      ) : (
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          {items.slice(0, 4).map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          {items.length > 4 && <li>+{items.length - 4} data lainnya</li>}
        </ul>
      )}
    </div>
  )
}
