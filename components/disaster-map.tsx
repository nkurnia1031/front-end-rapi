"use client"

import { useEffect, useRef, useCallback, useMemo, useState } from "react"
import type {
  Incident,
  Shelter,
  EvacuationPoint,
  CustomMarker,
  CustomMarkerType,
  IncidentCategory,
  SeverityLevel,
  ShelterStatus,
  EvacuationPointStatus,
  TrackingUnit,
  TrackingUnitType,
} from "@/types/entities"
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LABELS,
  SHELTER_TYPE_LABELS,
  SHELTER_STATUS_LABELS,
  EVACUATION_POINT_TYPE_LABELS,
  EVACUATION_POINT_STATUS_LABELS,
  CUSTOM_MARKER_STATUS_LABELS,
  TRACKING_UNIT_TYPE_LABELS,
  TRACKING_UNIT_STATUS_LABELS,
} from "@/types/entities"
import { getImpactItemLabel, getIncidentImpactData, getIncidentImpactSummary } from "@/lib/incident-impact"

// Dumai city center
export const DUMAI_CENTER: [number, number] = [1.6667, 101.45]
export const DEFAULT_ZOOM = 13

const DEFAULT_OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const DEFAULT_SATELLITE_TILE_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
const ESRI_ATTRIBUTION = 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri</a>'
const OSM_TILE_URL = process.env.NEXT_PUBLIC_BASEMAP_OSM_TILE_URL?.trim() || DEFAULT_OSM_TILE_URL
const SATELLITE_TILE_URL = process.env.NEXT_PUBLIC_BASEMAP_SATELLITE_TILE_URL?.trim() || DEFAULT_SATELLITE_TILE_URL

type BasemapConfig = {
  url: string
  attribution: string
}

function getMapAnimationDuration(): number {
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0
  return 0.8
}

let L: typeof import("leaflet") | null = null

function getValidCoordinates(location: { latitude?: unknown; longitude?: unknown } | null | undefined): [number, number] | null {
  const latitude = Number(location?.latitude)
  const longitude = Number(location?.longitude)

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null

  return [latitude, longitude]
}

type MarkerOffset = { x: number; y: number }

function getCoordinateKey(location: { latitude?: unknown; longitude?: unknown } | null | undefined): string | null {
  const coordinates = getValidCoordinates(location)
  return coordinates ? `${coordinates[0].toFixed(5)}:${coordinates[1].toFixed(5)}` : null
}

function markerOffsetStyle(offset: MarkerOffset): string {
  return `transform:translate(${offset.x.toFixed(1)}px,${offset.y.toFixed(1)}px);`
}

function markerAccessibleName(kind: string, title: string, status: string, address: string): string {
  return `${kind}: ${title}, status ${status}, lokasi ${address || "alamat belum tercatat"}`
}

function applyMarkerAccessibility(marker: L.Marker, accessibleName: string): void {
  const element = marker.getElement()
  if (!element) return
  element.setAttribute("aria-label", accessibleName)
  element.setAttribute("title", accessibleName)
}

// =============================================
// INCIDENT MARKER HELPERS
// =============================================

function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case "high": return "#dc2626"
    case "medium": return "#f59e0b"
    case "low": return "#16a34a"
    default: return "#6b7280"
  }
}

function getStatusBadge(status: string, labels: Record<string, string>): string {
  const label = labels[status] || status
  const colors: Record<string, string> = {
    reported: "#dc2626", urgent: "#dc2626", verified: "#2563eb", on_progress: "#f59e0b", completed: "#16a34a",
    active: "#16a34a", inactive: "#6b7280", archived: "#6b7280", full: "#dc2626",
    operational: "#16a34a", closed: "#6b7280", under_construction: "#f59e0b",
  }
  const bg = colors[status] || "#6b7280"
  return `<span style="background:${bg};color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">${label}</span>`
}

function getTypeIconHtml(type: IncidentCategory): string {
  switch (type) {
    case "flood": return "&#x1F4A7;"
    case "fire": return "&#x1F525;"
    case "earthquake": return "&#x1F30D;"
    case "landslide": return "&#x26F0;&#xFE0F;"
    case "accident": return "&#x1F6A8;"
    case "medical": return "&#x1F3E5;"
    default: return "&#x26A0;&#xFE0F;"
  }
}

function createIncidentMarkerIcon(severity: SeverityLevel, type: IncidentCategory, pulse = false, selected = false, offset: MarkerOffset = { x: 0, y: 0 }): L.DivIcon | null {
  if (!L) return null
  const color = getSeverityColor(severity)
  const icon = getTypeIconHtml(type)
  return L.divIcon({
    className: "custom-marker",
    html: `
      ${pulse ? `
        <style>
          @keyframes rapi-pulse-marker {
            0% { transform: scale(0.75); opacity: 0.75; }
            70% { transform: scale(1.75); opacity: 0; }
            100% { transform: scale(1.75); opacity: 0; }
          }
        </style>
      ` : ""}
      <div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;${markerOffsetStyle(offset)}">
        ${pulse ? `<div class="rapi-marker-pulse" style="position:absolute;width:38px;height:38px;border-radius:9999px;background:${color};animation:rapi-pulse-marker 1.4s infinite;"></div>` : ""}
        <div style="width:36px;height:36px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);${selected ? "outline:3px solid #124d36;outline-offset:2px;" : ""}"></div>
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-55%);font-size:16px;line-height:1;filter:brightness(0) invert(1);">${icon}</div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  })
}

function isIncidentUnhandledCritical(incident: Incident): boolean {
  const status = String(incident.status)
  return status !== "completed" && (status === "urgent" || incident.severityLevel === "high")
}

// =============================================
// SHELTER MARKER HELPERS
// =============================================

function getShelterStatusColor(status: ShelterStatus): string {
  switch (status) {
    case "active": return "#2563eb"
    case "inactive": return "#6b7280"
    case "full": return "#dc2626"
    default: return "#6b7280"
  }
}

function createShelterMarkerIcon(status: ShelterStatus, selected = false, offset: MarkerOffset = { x: 0, y: 0 }): L.DivIcon | null {
  if (!L) return null
  const color = getShelterStatusColor(status)
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;${markerOffsetStyle(offset)}">
        <div style="width:34px;height:34px;background:${color};border-radius:6px;border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;${selected ? "outline:3px solid #124d36;outline-offset:2px;" : ""}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  })
}

// =============================================
// EVACUATION POINT MARKER HELPERS
// =============================================

function getEvacuationStatusColor(status: EvacuationPointStatus): string {
  switch (status) {
    case "operational": return "#059669"
    case "closed": return "#6b7280"
    case "under_construction": return "#f59e0b"
    default: return "#6b7280"
  }
}

function createEvacuationMarkerIcon(status: EvacuationPointStatus, selected = false, offset: MarkerOffset = { x: 0, y: 0 }): L.DivIcon | null {
  if (!L) return null
  const color = getEvacuationStatusColor(status)
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;${markerOffsetStyle(offset)}">
        <div style="width:34px;height:34px;background:${color};border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;${selected ? "outline:3px solid #124d36;outline-offset:2px;" : ""}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
          </svg>
        </div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  })
}

// =============================================
// CUSTOM MARKER HELPERS
// =============================================

function safeCustomMarkerColor(value: unknown): string {
  const color = String(value ?? "")
  return /^#[0-9a-f]{3,8}$/i.test(color) ? color : "#64748b"
}

function customMarkerIconText(markerType?: CustomMarkerType): string {
  if (markerType?.iconType === "emoji" && markerType.icon) return markerType.icon
  if (markerType?.iconType === "color") return "•"
  return "◇"
}

function createCustomMarkerIcon(markerType?: CustomMarkerType, selected = false, offset: MarkerOffset = { x: 0, y: 0 }): L.DivIcon | null {
  if (!L) return null
  const color = safeCustomMarkerColor(markerType?.color)
  const icon = escapeHtml(customMarkerIconText(markerType))
  const radius = markerType?.markerShape === "square" ? "7px" : markerType?.markerShape === "teardrop" ? "50% 50% 50% 0" : "50%"
  const rotate = markerType?.markerShape === "teardrop" ? "rotate(-45deg)" : "none"
  const iconRotate = markerType?.markerShape === "teardrop" ? "translate(-50%,-50%) rotate(45deg)" : "translate(-50%,-50%)"

  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;${markerOffsetStyle(offset)}">
        <div style="width:34px;height:34px;background:${color};border-radius:${radius};transform:${rotate};border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);${selected ? "outline:3px solid #124d36;outline-offset:2px;" : ""}"></div>
        <div style="position:absolute;top:50%;left:50%;transform:${iconRotate};font-size:15px;line-height:1;color:white;font-weight:700;">${icon}</div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  })
}

function trackingUnitColor(unit: TrackingUnit): string {
  if (!unit.isOnline || unit.status === "offline") return "#64748b"
  if (unit.status === "responding" || unit.status === "dispatched") return "#dc2626"
  if (unit.status === "on_scene") return "#f59e0b"
  if (unit.status === "returning") return "#2563eb"
  return "#059669"
}

const TRACKING_UNIT_MARKER_ICONS: Record<TrackingUnitType, string> = {
  fire_truck: "🚒",
  fire_personnel: "🧑‍🚒",
  ambulance: "🚑",
  sar: "🛟",
  rapi: "📻",
  police: "🚓",
  other: "🚐",
}

function getTrackingUnitMarkerIcon(type: string): { icon: string; label: string } {
  const knownType = Object.prototype.hasOwnProperty.call(TRACKING_UNIT_MARKER_ICONS, type)
    ? (type as TrackingUnitType)
    : "other"
  return {
    icon: TRACKING_UNIT_MARKER_ICONS[knownType],
    label: TRACKING_UNIT_TYPE_LABELS[knownType],
  }
}

function createTrackingUnitMarkerIcon(unit: TrackingUnit, selected = false, offset: MarkerOffset = { x: 0, y: 0 }): L.DivIcon | null {
  if (!L) return null
  const color = trackingUnitColor(unit)
  const code = escapeHtml(unit.code.slice(0, 6))
  const typeIcon = getTrackingUnitMarkerIcon(unit.type)
  const typeLabel = escapeHtml(typeIcon.label)
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position:relative;width:42px;height:42px;display:flex;align-items:center;justify-content:center;${markerOffsetStyle(offset)}">
        <div class="tracking-unit-marker-body" style="width:38px;height:38px;background:${color};border-radius:11px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;${selected ? "outline:3px solid #124d36;outline-offset:2px;" : ""}">
          <span class="tracking-unit-type-icon" role="img" aria-label="${typeLabel}" style="font-size:17px;line-height:17px;">${typeIcon.icon}</span>
          <span style="color:white;font:700 8px/1 system-ui,sans-serif;letter-spacing:.02em;text-align:center;max-width:31px;overflow:hidden;text-overflow:ellipsis;">${code}</span>
        </div>
        ${unit.isOnline ? "<span class=\"tracking-unit-online-indicator\" style=\"position:absolute;right:0;top:0;width:10px;height:10px;border-radius:9999px;background:#22c55e;border:2px solid white;\"></span>" : ""}
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -21],
  })
}

function buildTrackingUnitPopup(unit: TrackingUnit): string {
  const position = unit.latestPosition
  const coordinates = position ? `${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}` : "Belum ada posisi"
  const lastSeen = unit.lastSeenAt ? new Date(unit.lastSeenAt).toLocaleString("id-ID") : "Belum ada heartbeat"
  return `
    <div style="min-width:220px;font-family:system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <strong style="font-size:14px;color:#124d36;">${escapeHtml(unit.code)}</strong>
        <span style="background:${trackingUnitColor(unit)};color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">${escapeHtml(TRACKING_UNIT_STATUS_LABELS[unit.status] || unit.status)}</span>
      </div>
      <div style="font-size:12px;color:#555;line-height:1.6;">
        <div>${escapeHtml(unit.name)}</div>
        <div>GPS: ${escapeHtml(coordinates)}</div>
        <div>Update: ${escapeHtml(lastSeen)}</div>
        ${position?.speedKph != null ? `<div>Kecepatan: ${position.speedKph.toFixed(1)} km/jam</div>` : ""}
      </div>
      <button onclick="window.dispatchEvent(new CustomEvent('select-tracking-unit', { detail: '${escapeHtml(unit.id)}' }))"
        style="margin-top:8px;width:100%;padding:6px;background:#124d36;color:white;border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
        Lihat Unit
      </button>
    </div>
  `
}

// =============================================
// POPUP BUILDERS
// =============================================

function getPreviewText(value: unknown, maxLength = 100): string {
  const text = typeof value === "string" ? value : value == null ? "" : String(value)
  return `${text.slice(0, maxLength)}${text.length > maxLength ? "..." : ""}`
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;")
}

function buildIncidentPopup(incident: Incident): string {
  const severityColor = getSeverityColor(incident.severityLevel)
  const description = escapeHtml(getPreviewText(incident.description))
  const title = escapeHtml(incident.title)
  const address = escapeHtml(incident.location?.fullAddress || "Alamat belum tercatat")
  const coordinates = incident.location
    ? `${incident.location.latitude}, ${incident.location.longitude}`
    : "Koordinat belum tercatat"
  const victimsSummary = incident.victimsSummary || { totalDeceased: 0, totalInjured: 0 }
  const impactSummary = getIncidentImpactSummary(incident)
  const impactData = getIncidentImpactData(incident)
  const facilities = impactData.damagedFacilities.map(getImpactItemLabel).join(", ")
  const livelihoods = impactData.impactedLivelihoods.map(getImpactItemLabel).join(", ")
  const conditionUpdates = impactData.conditionUpdates
    .slice()
    .sort((a, b) => String(b.occurredAt || "").localeCompare(String(a.occurredAt || "")))
    .map((update) => INCIDENT_STATUS_LABELS[update.status] || update.status)
    .join(", ")
  return `
    <div style="min-width:220px;font-family:system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-size:18px;">${getTypeIconHtml(incident.category)}</span>
        <strong style="font-size:14px;color:#124d36;">${title}</strong>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        ${getStatusBadge(incident.status, INCIDENT_STATUS_LABELS as unknown as Record<string, string>)}
        <span style="background:${severityColor}22;color:${severityColor};padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">
          ${SEVERITY_LABELS[incident.severityLevel]}
        </span>
      </div>
      <div style="font-size:11px;color:#666;margin-bottom:6px;">
        <div>${address}</div>
        <div style="font-family:monospace;margin-top:2px;">GPS: ${escapeHtml(coordinates)}</div>
      </div>
      ${description ? `<p style="font-size:12px;color:#555;margin:0 0 6px;">${description}</p>` : ""}
      <div style="display:flex;gap:12px;font-size:11px;color:#777;">
        ${victimsSummary.totalDeceased > 0 ? `<span style="color:#dc2626;font-weight:600;">Meninggal: ${victimsSummary.totalDeceased}</span>` : ""}
        ${victimsSummary.totalInjured > 0 ? `<span style="color:#f59e0b;font-weight:600;">Luka: ${victimsSummary.totalInjured}</span>` : ""}
      </div>
      <div style="margin-top:6px;padding-top:6px;border-top:1px solid #e5e7eb;font-size:11px;color:#666;line-height:1.5;">
        <div>Pelapor: ${escapeHtml(incident.reporterName || "Belum ada data")}</div>
        <div>Telepon: ${escapeHtml(incident.reporterManualPhone || "Belum ada data")}</div>
        <div>Fasilitas rusak: ${escapeHtml(facilities || "Belum ada data")}</div>
        <div>Mata pencaharian: ${escapeHtml(livelihoods || "Belum ada data")}</div>
        <div>Update kondisi: ${escapeHtml(conditionUpdates || "Belum ada data")}</div>
      </div>
      <button onclick="window.dispatchEvent(new CustomEvent('select-incident', { detail: '${incident.id}' }))"
        style="margin-top:8px;width:100%;padding:6px;background:#124d36;color:white;border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
        Lihat Detail
      </button>
    </div>
  `
}

function buildShelterPopup(shelter: Shelter): string {
  const description = getPreviewText(shelter.description)
  const facilitiesList = [
    shelter.facilities.hasWater && "Air",
    shelter.facilities.hasElectricity && "Listrik",
    shelter.facilities.hasMedical && "Medis",
    shelter.facilities.hasKitchen && "Dapur",
    shelter.facilities.hasToilet && "MCK",
    shelter.facilities.hasGenerator && "Genset",
    shelter.facilities.hasRadio && "Radio",
  ].filter(Boolean).join(", ")

  return `
    <div style="min-width:220px;font-family:system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-size:16px;background:#2563eb;color:white;width:24px;height:24px;display:flex;align-items:center;justify-content:center;border-radius:4px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          </svg>
        </span>
        <strong style="font-size:14px;color:#1e40af;">Posko: ${shelter.name}</strong>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        ${getStatusBadge(shelter.status, SHELTER_STATUS_LABELS as unknown as Record<string, string>)}
        <span style="background:#eff6ff;color:#2563eb;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">
          ${SHELTER_TYPE_LABELS[shelter.type]}
        </span>
      </div>
      ${description ? `<p style="font-size:12px;color:#555;margin:0 0 6px;">${description}</p>` : ""}
      <div style="font-size:11px;color:#555;margin-bottom:4px;">
        <strong>Kapasitas:</strong> ${shelter.capacity.occupied}/${shelter.capacity.total} (${shelter.capacity.available} tersedia)
      </div>
      ${facilitiesList ? `<div style="font-size:11px;color:#555;margin-bottom:4px;"><strong>Fasilitas:</strong> ${facilitiesList}</div>` : ""}
      <div style="font-size:11px;color:#555;">
        <strong>Koordinator:</strong> ${shelter.contact.coordinatorName} (${shelter.contact.phone})
      </div>
      <button onclick="window.dispatchEvent(new CustomEvent('select-shelter', { detail: '${shelter.id}' }))"
        style="margin-top:8px;width:100%;padding:6px;background:#2563eb;color:white;border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
        Lihat Detail
      </button>
    </div>
  `
}

function buildEvacuationPopup(point: EvacuationPoint): string {
  const description = getPreviewText(point.description)
  const capacity = point.capacity ?? { estimatedCapacity: 0, currentOccupancy: 0 }
  const facilities = Array.isArray(point.facilities) ? point.facilities : []

  return `
    <div style="min-width:220px;font-family:system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-size:16px;background:#059669;color:white;width:24px;height:24px;display:flex;align-items:center;justify-content:center;border-radius:50%;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
          </svg>
        </span>
        <strong style="font-size:14px;color:#065f46;">Evakuasi: ${point.name}</strong>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        ${getStatusBadge(point.status, EVACUATION_POINT_STATUS_LABELS as unknown as Record<string, string>)}
        <span style="background:#ecfdf5;color:#059669;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">
          ${EVACUATION_POINT_TYPE_LABELS[point.type]}
        </span>
      </div>
      ${description ? `<p style="font-size:12px;color:#555;margin:0 0 6px;">${description}</p>` : ""}
      <div style="font-size:11px;color:#555;margin-bottom:4px;">
        <strong>Kapasitas:</strong> ~${capacity.estimatedCapacity} orang (${capacity.currentOccupancy} saat ini)
      </div>
      ${facilities.length > 0 ? `<div style="font-size:11px;color:#555;margin-bottom:4px;"><strong>Fasilitas:</strong> ${facilities.join(", ")}</div>` : ""}
      ${point.contactPerson ? `<div style="font-size:11px;color:#555;"><strong>Kontak:</strong> ${point.contactPerson} (${point.contactPhone || "-"})</div>` : ""}
      <button onclick="window.dispatchEvent(new CustomEvent('select-evacuation', { detail: '${point.id}' }))"
        style="margin-top:8px;width:100%;padding:6px;background:#059669;color:white;border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
        Lihat Detail
      </button>
    </div>
  `
}

function buildCustomMarkerPopup(marker: CustomMarker, markerType?: CustomMarkerType): string {
  const color = safeCustomMarkerColor(markerType?.color)
  const icon = escapeHtml(customMarkerIconText(markerType))
  const title = escapeHtml(marker.title)
  const description = escapeHtml(getPreviewText(marker.description))
  const typeName = escapeHtml(markerType?.name || "Jenis marker tidak tersedia")
  const eventDetail = escapeHtml(JSON.stringify(String(marker.id)))
  const attributes = Object.entries(marker.attributeValues || {})
    .slice(0, 4)
    .map(([key, value]) => {
      const textValue = value === undefined || value === null || value === "" ? "Belum ada data" : String(value)
      return `<div style="font-size:11px;color:#555;"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(textValue)}</div>`
    })
    .join("")

  return `
    <div style="min-width:220px;font-family:system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-size:16px;background:${color};color:white;width:24px;height:24px;display:flex;align-items:center;justify-content:center;border-radius:6px;">
          ${icon}
        </span>
        <strong style="font-size:14px;color:#4c1d95;">${title}</strong>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        ${getStatusBadge(marker.status, CUSTOM_MARKER_STATUS_LABELS as unknown as Record<string, string>)}
        <span style="background:#f3e8ff;color:#6d28d9;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">
          ${typeName}
        </span>
      </div>
      ${description ? `<p style="font-size:12px;color:#555;margin:0 0 6px;">${description}</p>` : ""}
      ${attributes}
      <button onclick="window.dispatchEvent(new CustomEvent('select-custom-marker', { detail: ${eventDetail} }))"
        style="margin-top:8px;width:100%;padding:6px;background:#6d28d9;color:white;border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;">
        Lihat Marker
      </button>
    </div>
  `
}

// =============================================
// COMPONENT PROPS
// =============================================

export interface MapControlMethods {
  zoomIn: () => void
  zoomOut: () => void
  goToMyLocation: () => Promise<boolean>
  changeLayer: (layer: string) => void
  flyTo: (lat: number, lng: number, zoom?: number) => void
}

interface DisasterMapProps {
  incidents: Incident[]
  shelters: Shelter[]
  evacuationPoints: EvacuationPoint[]
  customMarkers?: CustomMarker[]
  customMarkerTypes?: CustomMarkerType[]
  selectedIncident: Incident | null
  selectedShelter: Shelter | null
  selectedEvacuationPoint: EvacuationPoint | null
  selectedCustomMarker?: CustomMarker | null
  trackingUnits?: TrackingUnit[]
  selectedTrackingUnitId?: string | null
  onSelectIncident: (incident: Incident) => void
  onSelectShelter: (shelter: Shelter) => void
  onSelectEvacuationPoint: (point: EvacuationPoint) => void
  onSelectCustomMarker?: (marker: CustomMarker) => void
  onSelectTrackingUnit?: (unit: TrackingUnit) => void
  onMapClick?: (lat: number, lng: number) => void
  onMapReady?: (controls: MapControlMethods) => void
  currentLayer?: string
  visibleLayers?: { incidents: boolean; shelters: boolean; evacuation: boolean; customMarkers?: boolean; tracking?: boolean }
}

// =============================================
// COMPONENT
// =============================================

export default function DisasterMap({
  incidents,
  shelters,
  evacuationPoints,
  customMarkers = [],
  customMarkerTypes = [],
  selectedIncident,
  selectedShelter,
  selectedEvacuationPoint,
  selectedCustomMarker,
  trackingUnits = [],
  selectedTrackingUnitId = null,
  onSelectIncident,
  onSelectShelter,
  onSelectEvacuationPoint,
  onSelectCustomMarker,
  onSelectTrackingUnit,
  onMapClick,
  onMapReady,
  currentLayer = "light",
  visibleLayers = { incidents: true, shelters: true, evacuation: true, customMarkers: true, tracking: true },
}: DisasterMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const incidentLayerRef = useRef<L.LayerGroup | null>(null)
  const shelterLayerRef = useRef<L.LayerGroup | null>(null)
  const evacuationLayerRef = useRef<L.LayerGroup | null>(null)
  const customMarkerLayerRef = useRef<L.LayerGroup | null>(null)
  const trackingLayerRef = useRef<L.LayerGroup | null>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)
  const currentLayerRef = useRef(currentLayer)
  const isInitializing = useRef(false)
  const [isMapReady, setIsMapReady] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)
  const [tileError, setTileError] = useState(false)

  const overlapOffsets = useMemo(() => {
    const groups = new Map<string, string[]>()
    const add = (kind: string, id: string, location: { latitude?: unknown; longitude?: unknown } | null | undefined) => {
      const key = getCoordinateKey(location)
      if (!key) return
      const ids = groups.get(key) || []
      ids.push(`${kind}:${id}`)
      groups.set(key, ids)
    }

    incidents.forEach((item) => add("incident", item.id, item.location))
    shelters.forEach((item) => add("shelter", item.id, item.location))
    evacuationPoints.forEach((item) => add("evacuation", item.id, item.location))
    const activeCustomMarkerTypeIds = new Set(customMarkerTypes.filter((type) => type.isActive).map((type) => type.id))
    customMarkers
      .filter((item) => item.status === "active" && activeCustomMarkerTypeIds.has(item.markerTypeId))
      .forEach((item) => add("custom-marker", item.id, item.location))
    trackingUnits
      .filter((item) => item.isActive === true && item.isOnline === true)
      .forEach((item) => add("tracking", item.id, item.latestPosition || undefined))

    const offsets = new Map<string, MarkerOffset>()
    groups.forEach((ids) => {
      ids.forEach((id, index) => {
        if (ids.length === 1) {
          offsets.set(id, { x: 0, y: 0 })
          return
        }
        const angle = -Math.PI / 2 + (index * Math.PI * 2) / ids.length
        offsets.set(id, { x: Math.cos(angle) * 14, y: Math.sin(angle) * 14 })
      })
    })
    return offsets
  }, [customMarkerTypes, customMarkers, evacuationPoints, incidents, shelters, trackingUnits])

  const getLayerConfig = useCallback((layer: string): BasemapConfig => {
    const layers: Record<string, BasemapConfig> = {
      light: { url: OSM_TILE_URL, attribution: OSM_ATTRIBUTION },
      // OSM raster has one standard style; retain this option for state compatibility.
      dark: { url: OSM_TILE_URL, attribution: OSM_ATTRIBUTION },
      satellite: { url: SATELLITE_TILE_URL, attribution: ESRI_ATTRIBUTION },
      streets: { url: OSM_TILE_URL, attribution: OSM_ATTRIBUTION },
    }
    return layers[layer] || layers.light
  }, [])

  const applyTileLayerConfig = useCallback((layer: string) => {
    const tileLayer = tileLayerRef.current
    if (!tileLayer) return

    const config = getLayerConfig(layer)
    const map = mapInstanceRef.current
    const previousAttribution = tileLayer.options.attribution

    if (map && previousAttribution && previousAttribution !== config.attribution) {
      map.attributionControl.removeAttribution(previousAttribution)
    }

    tileLayer.options.attribution = config.attribution
    if (map && previousAttribution !== config.attribution) {
      map.attributionControl.addAttribution(config.attribution)
    }
    tileLayer.setUrl(config.url)
  }, [getLayerConfig])

  const handleTileError = useCallback(() => {
    setTileError(true)
  }, [])

  const handleTileLoad = useCallback(() => {
    setTileError(false)
  }, [])

  // Render incident markers
  const renderIncidents = useCallback(() => {
    if (!L || !incidentLayerRef.current) return
    incidentLayerRef.current.clearLayers()
    if (!visibleLayers.incidents) return

    incidents.forEach((incident) => {
      const coordinates = getValidCoordinates(incident.location)
      if (!coordinates) return
      const icon = createIncidentMarkerIcon(
        incident.severityLevel,
        incident.category,
        isIncidentUnhandledCritical(incident),
        selectedIncident?.id === incident.id,
        overlapOffsets.get(`incident:${incident.id}`),
      )
      if (!icon || !L) return
      const accessibleName = markerAccessibleName("Kejadian", incident.title, INCIDENT_STATUS_LABELS[incident.status], incident.location.fullAddress)
      const marker = L.marker(coordinates, { icon, title: accessibleName, alt: accessibleName })
      marker.bindPopup(buildIncidentPopup(incident), { maxWidth: 300, className: "custom-popup" })
      marker.on("click", () => onSelectIncident(incident))
      incidentLayerRef.current?.addLayer(marker)
      applyMarkerAccessibility(marker, accessibleName)
    })
  }, [incidents, onSelectIncident, overlapOffsets, selectedIncident, visibleLayers.incidents])

  // Render shelter markers
  const renderShelters = useCallback(() => {
    if (!L || !shelterLayerRef.current) return
    shelterLayerRef.current.clearLayers()
    if (!visibleLayers.shelters) return

    shelters.forEach((shelter) => {
      const coordinates = getValidCoordinates(shelter.location)
      if (!coordinates) return
      const icon = createShelterMarkerIcon(shelter.status, selectedShelter?.id === shelter.id, overlapOffsets.get(`shelter:${shelter.id}`))
      if (!icon || !L) return
      const accessibleName = markerAccessibleName("Posko", shelter.name, SHELTER_STATUS_LABELS[shelter.status], shelter.location.fullAddress)
      const marker = L.marker(coordinates, { icon, title: accessibleName, alt: accessibleName })
      marker.bindPopup(buildShelterPopup(shelter), { maxWidth: 300, className: "custom-popup" })
      shelterLayerRef.current?.addLayer(marker)
      applyMarkerAccessibility(marker, accessibleName)
    })
  }, [overlapOffsets, selectedShelter, shelters, visibleLayers.shelters])

  // Render evacuation point markers
  const renderEvacuationPoints = useCallback(() => {
    if (!L || !evacuationLayerRef.current) return
    evacuationLayerRef.current.clearLayers()
    if (!visibleLayers.evacuation) return

    evacuationPoints.forEach((point) => {
      const coordinates = getValidCoordinates(point.location)
      if (!coordinates) return
      const icon = createEvacuationMarkerIcon(point.status, selectedEvacuationPoint?.id === point.id, overlapOffsets.get(`evacuation:${point.id}`))
      if (!icon || !L) return
      const accessibleName = markerAccessibleName("Titik evakuasi", point.name, EVACUATION_POINT_STATUS_LABELS[point.status], point.location.fullAddress)
      const marker = L.marker(coordinates, { icon, title: accessibleName, alt: accessibleName })
      marker.bindPopup(buildEvacuationPopup(point), { maxWidth: 300, className: "custom-popup" })
      evacuationLayerRef.current?.addLayer(marker)
      applyMarkerAccessibility(marker, accessibleName)
    })
  }, [evacuationPoints, overlapOffsets, selectedEvacuationPoint, visibleLayers.evacuation])

  // Render custom markers
  const renderCustomMarkers = useCallback(() => {
    if (!L || !customMarkerLayerRef.current) return
    customMarkerLayerRef.current.clearLayers()
    if (visibleLayers.customMarkers === false) return

    customMarkers
      .filter((marker) => marker.status === "active" && getValidCoordinates(marker.location))
      .forEach((marker) => {
        const markerType = customMarkerTypes.find((type) => type.id === marker.markerTypeId)
        if (!markerType?.isActive) return
        const icon = createCustomMarkerIcon(markerType, selectedCustomMarker?.id === marker.id, overlapOffsets.get(`custom-marker:${marker.id}`))
        if (!icon || !L) return
        const coordinates = getValidCoordinates(marker.location)
        if (!coordinates) return
        const accessibleName = markerAccessibleName("Marker kustom", marker.title, CUSTOM_MARKER_STATUS_LABELS[marker.status], marker.location.fullAddress)
        const markerInstance = L.marker(coordinates, { icon, title: accessibleName, alt: accessibleName })
        markerInstance.bindPopup(buildCustomMarkerPopup(marker, markerType), { maxWidth: 300, className: "custom-popup" })
        markerInstance.on("click", () => onSelectCustomMarker?.(marker))
        customMarkerLayerRef.current?.addLayer(markerInstance)
        applyMarkerAccessibility(markerInstance, accessibleName)
      })
  }, [customMarkerTypes, customMarkers, onSelectCustomMarker, overlapOffsets, selectedCustomMarker, visibleLayers.customMarkers])

  const renderTrackingUnits = useCallback(() => {
    if (!L || !trackingLayerRef.current) return
    trackingLayerRef.current.clearLayers()
    if (visibleLayers.tracking === false) return

    trackingUnits.filter((unit) => unit.isActive === true && unit.isOnline === true).forEach((unit) => {
      const coordinates = getValidCoordinates(unit.latestPosition)
      if (!coordinates) return
      const icon = createTrackingUnitMarkerIcon(unit, selectedTrackingUnitId === unit.id, overlapOffsets.get(`tracking:${unit.id}`))
      if (!icon || !L) return
      const status = TRACKING_UNIT_STATUS_LABELS[unit.status] || unit.status
      const typeLabel = getTrackingUnitMarkerIcon(unit.type).label
      const accessibleName = markerAccessibleName("Unit tracking", `${unit.code} ${unit.name} ${typeLabel}`, status, `${coordinates[0]}, ${coordinates[1]}`)
      const marker = L.marker(coordinates, { icon, title: accessibleName, alt: accessibleName })
      marker.bindPopup(buildTrackingUnitPopup(unit), { maxWidth: 300, className: "custom-popup" })
      marker.on("click", () => onSelectTrackingUnit?.(unit))
      trackingLayerRef.current?.addLayer(marker)
      applyMarkerAccessibility(marker, accessibleName)
    })
  }, [onSelectTrackingUnit, overlapOffsets, selectedTrackingUnitId, trackingUnits, visibleLayers.tracking])

  // Basemap changes must not recreate the Leaflet map or its marker layer groups.
  useEffect(() => {
    currentLayerRef.current = currentLayer
    applyTileLayerConfig(currentLayer)
  }, [applyTileLayerConfig, currentLayer])

  // Initialize the map
  const initMap = useCallback(async () => {
    if (!mapRef.current || mapInstanceRef.current || isInitializing.current) return
    isInitializing.current = true

    setMapError(null)
    setTileError(false)
    try {
      const leafletModule = await import("leaflet")
      L = leafletModule.default

      const map = L.map(mapRef.current, {
        center: DUMAI_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: false,
      })

      const initialLayerConfig = getLayerConfig(currentLayerRef.current)
      tileLayerRef.current = L.tileLayer(initialLayerConfig.url, {
        attribution: initialLayerConfig.attribution,
        maxZoom: 19,
      })
        .on("tileerror", handleTileError)
        .on("tileload", handleTileLoad)
        .addTo(map)

      incidentLayerRef.current = L.layerGroup().addTo(map)
      shelterLayerRef.current = L.layerGroup().addTo(map)
      evacuationLayerRef.current = L.layerGroup().addTo(map)
      customMarkerLayerRef.current = L.layerGroup().addTo(map)
      trackingLayerRef.current = L.layerGroup().addTo(map)

      if (onMapClick) {
        map.on("click", (e: L.LeafletMouseEvent) => {
          onMapClick(e.latlng.lat, e.latlng.lng)
        })
      }

      mapInstanceRef.current = map
      setIsMapReady(true)

      if (onMapReady) {
        onMapReady({
          zoomIn: () => map.zoomIn(),
          zoomOut: () => map.zoomOut(),
          goToMyLocation: () => new Promise<boolean>((resolve) => {
            if (!navigator.geolocation) {
              resolve(false)
              return
            }

            navigator.geolocation.getCurrentPosition(
              (pos) => {
                map.flyTo([pos.coords.latitude, pos.coords.longitude], 15, { duration: getMapAnimationDuration() })
                resolve(true)
              },
              () => resolve(false),
              { enableHighAccuracy: false, maximumAge: 300000, timeout: 5000 }
            )
          }),
          changeLayer: (layer: string) => {
            currentLayerRef.current = layer
            applyTileLayerConfig(layer)
          },
          flyTo: (lat: number, lng: number, zoom = 15) => {
            map.flyTo([lat, lng], zoom, { duration: getMapAnimationDuration() })
          },
        })
      }
    } catch {
      setMapError("Peta tidak dapat dimuat. Daftar data tetap dapat digunakan.")
    } finally {
      isInitializing.current = false
    }
  }, [applyTileLayerConfig, getLayerConfig, handleTileError, handleTileLoad, onMapClick, onMapReady])

  // Initialize map once
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void initMap()
    })
    return () => {
      window.cancelAnimationFrame(frame)
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [initMap])

  // Update markers when data/visibility changes
// Update markers when data/visibility or map readiness changes
useEffect(() => {
  if (isMapReady) renderIncidents()
}, [renderIncidents, isMapReady]) // <--- Tambahkan isMapReady

useEffect(() => {
  if (isMapReady) renderShelters()
}, [renderShelters, isMapReady]) // <--- Tambahkan isMapReady

useEffect(() => {
  if (isMapReady) renderEvacuationPoints()
}, [renderEvacuationPoints, isMapReady]) // <--- Tambahkan isMapReady

useEffect(() => {
  if (isMapReady) renderCustomMarkers()
}, [renderCustomMarkers, isMapReady])

useEffect(() => {
  if (isMapReady) renderTrackingUnits()
}, [renderTrackingUnits, isMapReady])

  // Fly to selected entities
  useEffect(() => {
    const coordinates = getValidCoordinates(selectedIncident?.location)
    if (!mapInstanceRef.current || !coordinates) return
    mapInstanceRef.current.flyTo(coordinates, 15, { duration: getMapAnimationDuration() })
  }, [selectedIncident])

  useEffect(() => {
    const coordinates = getValidCoordinates(selectedShelter?.location)
    if (!mapInstanceRef.current || !coordinates) return
    mapInstanceRef.current.flyTo(coordinates, 15, { duration: getMapAnimationDuration() })
  }, [selectedShelter])

  useEffect(() => {
    const coordinates = getValidCoordinates(selectedEvacuationPoint?.location)
    if (!mapInstanceRef.current || !coordinates) return
    mapInstanceRef.current.flyTo(coordinates, 15, { duration: getMapAnimationDuration() })
  }, [selectedEvacuationPoint])

  useEffect(() => {
    const coordinates = getValidCoordinates(selectedCustomMarker?.location)
    if (!mapInstanceRef.current || !coordinates) return
    mapInstanceRef.current.flyTo(coordinates, 15, { duration: getMapAnimationDuration() })
  }, [selectedCustomMarker])

  useEffect(() => {
    const unit = trackingUnits.find((item) => item.id === selectedTrackingUnitId)
    const coordinates = getValidCoordinates(unit?.latestPosition)
    if (!mapInstanceRef.current || !coordinates) return
    mapInstanceRef.current.flyTo(coordinates, 15, { duration: getMapAnimationDuration() })
  }, [selectedTrackingUnitId, trackingUnits])

  return (
    <div className="relative h-full w-full">
      <div
        ref={mapRef}
        role="region"
        aria-label="Peta data bencana"
        className="absolute inset-0"
        style={{ zIndex: 0 }}
      />
      {tileError && !mapError && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex justify-center sm:justify-start">
          <div role="status" className="rounded-full border border-amber-200 bg-amber-50/95 px-3 py-2 text-center text-xs font-medium text-amber-900 shadow-sm">
            Background peta sebagian gagal dimuat. Marker dan data tetap tersedia.
          </div>
        </div>
      )}
      {mapError && (
        <div className="layer-map-panel absolute inset-0 flex items-center justify-center bg-surface-subtle/95 p-6 text-center">
          <div role="alert" className="max-w-sm rounded-xl border border-border bg-card p-5 shadow-overlay">
            <p className="text-sm font-semibold text-foreground">Peta tidak tersedia</p>
            <p className="mt-1 text-sm text-muted-foreground">Daftar data tetap dapat digunakan.</p>
            <button
              type="button"
              className="focus-ring mt-4 min-h-10 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              onClick={() => {
                mapInstanceRef.current?.remove()
                mapInstanceRef.current = null
                setIsMapReady(false)
                setMapError(null)
                void initMap()
              }}
            >
              Coba lagi
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
