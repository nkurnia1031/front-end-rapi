import assert from "node:assert/strict"
import { test } from "node:test"
import fixture from "./fixtures/incident-api-envelope.json" with { type: "json" }
import {
  INCIDENT_CATEGORIES,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_LABELS,
  SEVERITY_LEVELS,
  SEVERITY_LABELS,
} from "../types/entities.ts"
import { buildListRequestParams, normalizeListMeta } from "../api/BaseApi.ts"
import { EntityFactory } from "../api/EntityFactory.ts"
import {
  incidentCountFromInput,
  aggregateIncidentVictims,
  incidentLocationFromInput,
  normalizeIncident,
  incidentVictimsSummaryFromInput,
} from "../lib/incident-contract.ts"
import {
  EMPTY_INCIDENT_IMPACT_LABEL,
  getIncidentImpactData,
  getIncidentImpactSummary,
} from "../lib/incident-impact.ts"
import {
  buildIncidentReportExportUrl,
  filenameFromContentDisposition,
} from "../lib/incident-report-export.ts"

test("incident contract exposes the approved category, status, and severity choices", () => {
  assert.deepEqual(INCIDENT_CATEGORIES, [
    "flood",
    "fire",
    "earthquake",
    "landslide",
    "accident",
    "medical",
    "other",
  ])
  assert.deepEqual(INCIDENT_STATUSES, ["reported", "urgent", "verified", "on_progress", "completed"])
  assert.deepEqual(SEVERITY_LEVELS, ["low", "medium", "high"])
  assert.equal(INCIDENT_CATEGORY_LABELS.flood, "Banjir")
  assert.equal(INCIDENT_STATUS_LABELS.reported, "Dilaporkan")
  assert.equal(SEVERITY_LABELS.high, "Tinggi")
})

test("list request parameters preserve current transport field names", () => {
  assert.deepEqual(buildListRequestParams({
    page: 2,
    limit: 10,
    search: "banjir",
    sortBy: "createdAt",
    sortWith: "desc",
    filters: { status: "reported" },
  }), {
    page: 2,
    limit: 10,
    q: "banjir",
    SortBy: "createdAt",
    SortWith: "desc",
    status: "reported",
  })
})

test("sanitized incident envelope preserves current pagination normalization", () => {
  const meta = normalizeListMeta(fixture, { page: 1, limit: 10 })

  assert.deepEqual(meta, {
    page: 2,
    limit: 10,
    total: 11,
    totalPages: 2,
    offset: 10,
    allLimitedTo: undefined,
  })
  assert.equal(fixture.data.data[0].id, "INC-FIXTURE-001")
})

test("incident builders preserve explicit zero coordinates and victim counts", () => {
  assert.deepEqual(incidentLocationFromInput({
    province: "Riau",
    city: "Dumai",
    district: "Dumai Kota",
    fullAddress: "Alamat fixture",
    latitude: 0,
    longitude: 0,
  }), {
    province: "Riau",
    city: "Dumai",
    district: "Dumai Kota",
    fullAddress: "Alamat fixture",
    latitude: 0,
    longitude: 0,
  })

  assert.deepEqual(incidentVictimsSummaryFromInput({
    totalAffected: 0,
    totalEvacuated: 0,
    totalInjured: 0,
    totalDeceased: 0,
  }), {
    totalAffected: 0,
    totalEvacuated: 0,
    totalInjured: 0,
    totalDeceased: 0,
  })
})

test("incident counts normalize runtime API values without losing zero", () => {
  assert.equal(incidentCountFromInput("3"), 3)
  assert.equal(incidentCountFromInput("10"), 10)
  assert.equal(incidentCountFromInput(0), 0)
  assert.equal(incidentCountFromInput(null), 0)
  assert.equal(incidentCountFromInput(""), 0)
  assert.equal(incidentCountFromInput("not-a-number"), 0)
  assert.equal(incidentCountFromInput(-4), 0)
  assert.equal(incidentCountFromInput(2.9), 2)

  assert.deepEqual(incidentVictimsSummaryFromInput({
    totalAffected: "3",
    totalEvacuated: "10",
    totalInjured: null,
  }), {
    totalAffected: 3,
    totalEvacuated: 10,
    totalInjured: 0,
    totalDeceased: 0,
  })
})

test("incident report victim aggregation uses a numeric oracle", () => {
  const incidents = [
    { victimsSummary: { totalAffected: "3", totalEvacuated: "10", totalInjured: 1, totalDeceased: 0 } },
    { victimsSummary: { totalAffected: "10", totalEvacuated: 0, totalInjured: "2", totalDeceased: "1" } },
    { victimsSummary: { totalAffected: null, totalEvacuated: undefined, totalInjured: "invalid", totalDeceased: 2 } },
  ]

  assert.deepEqual(aggregateIncidentVictims(incidents), {
    affected: 13,
    evacuated: 10,
    injured: 3,
    deceased: 3,
  })

  assert.deepEqual(
    aggregateIncidentVictims([...incidents].reverse()),
    aggregateIncidentVictims(incidents),
  )
})

test("incident payload normalization protects downstream report consumers", () => {
  const normalized = normalizeIncident({
    id: "INC-NUMERIC-FIXTURE",
    victimsSummary: {
      totalAffected: "3",
      totalEvacuated: "10",
      totalInjured: "2",
      totalDeceased: "1",
    },
  })

  assert.deepEqual(normalized.victimsSummary, {
    totalAffected: 3,
    totalEvacuated: 10,
    totalInjured: 2,
    totalDeceased: 1,
  })
})

test("shelter factory keeps the current safe defaults", () => {
  const shelter = EntityFactory.createShelter({})

  assert.match(shelter.id, /^SHL-[A-Za-z0-9-]+$/)
  assert.equal(shelter.name, "Posko Baru")
  assert.equal(shelter.type, "primary")
  assert.equal(shelter.status, "active")
  assert.deepEqual(shelter.location, {
    province: "Riau",
    city: "Dumai",
    district: "",
    fullAddress: "",
    latitude: 1.6667,
    longitude: 101.45,
  })
  assert.deepEqual(shelter.capacity, { total: 0, occupied: 0, available: 0 })
  assert.deepEqual(shelter.facilities, {
    hasWater: false,
    hasElectricity: false,
    hasMedical: false,
    hasKitchen: false,
    hasToilet: false,
    hasGenerator: false,
    hasRadio: false,
  })
})

test("incident impact contract is additive and defaults to empty arrays", () => {
  const incident = EntityFactory.createIncident({
    title: "Fixture dampak",
    category: "flood",
    description: "Fixture",
    fullAddress: "Alamat fixture",
    latitude: 0,
    longitude: 0,
    dateOccurred: "2026-08-23T00:00:00.000Z",
    severityLevel: "low",
    reporterCallsign: "JZ0TEST",
    reporterName: "Reporter Fixture",
  })

  assert.deepEqual(getIncidentImpactSummary(incident), {
    damagedFacilities: 0,
    impactedLivelihoods: 0,
    conditionUpdates: 0,
    hasData: false,
  })
  assert.deepEqual(getIncidentImpactData({}), {
    damagedFacilities: [],
    impactedLivelihoods: [],
    conditionUpdates: [],
  })
  assert.equal(EMPTY_INCIDENT_IMPACT_LABEL, "Belum ada data")
})

test("incident impact reader ignores missing or malformed arrays without inventing data", () => {
  assert.deepEqual(getIncidentImpactSummary({
    damagedFacilities: [{ category: "Jalan", name: "Jalan utama" }, null, "invalid"],
    impactedLivelihoods: "not-an-array",
    conditionUpdates: [null],
  }), {
    damagedFacilities: 1,
    impactedLivelihoods: 0,
    conditionUpdates: 0,
    hasData: true,
  })
})

test("incident report export preserves the visible filters and safe filename", () => {
  const url = buildIncidentReportExportUrl({
    dateFrom: "2026-02-16",
    dateTo: "2026-02-17",
    categories: "flood,fire",
    statuses: "reported",
    SortBy: "dateOccurred",
    SortWith: "DESC",
    limit: 1000,
  })

  assert.equal(url.pathname, "/api/bff/Incidents-Export")
  assert.equal(url.searchParams.get("dateFrom"), "2026-02-16")
  assert.equal(url.searchParams.get("categories"), "flood,fire")
  assert.equal(url.searchParams.get("limit"), "1000")
  assert.equal(
    filenameFromContentDisposition('attachment; filename="incidents-20260823-120000.xlsx"'),
    "incidents-20260823-120000.xlsx"
  )
  assert.equal(filenameFromContentDisposition('attachment; filename="..\\secret.xlsx"'), "..-secret.xlsx")
})
