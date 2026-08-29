import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const DEFAULT_API_SERVER_URL = "http://localhost/2026/rapi/api-server"
const DEFAULT_PANEL_RAPI_URL = "http://localhost/2026/panel.rapi"
const FALLBACK = "-"

type JsonRecord = Record<string, any>
type RouteContext = { params: Promise<{ entity: string }> }

function apiServerBaseUrl(): string {
  return (process.env.API_SERVER_URL || process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_SERVER_URL).replace(/\/+$/, "")
}

function panelBaseUrl(): string {
  return (process.env.PANEL_RAPI_URL || DEFAULT_PANEL_RAPI_URL).replace(/\/+$/, "")
}

async function resolveLocalRole(request: NextRequest): Promise<string | null> {
  const authorization = request.headers.get("authorization")
  if (!authorization) return null

  try {
    const response = await fetch(`${apiServerBaseUrl()}/${process.env.LOGIN_API_URL || "ApiLogin"}`, {
      headers: {
        Accept: "application/json",
        Authorization: authorization,
      },
      cache: "no-store",
    })
    const payload = await readJson(response)
    const role = payload?.data?.user?.role
    return typeof role === "string" ? role.trim().toLowerCase() : null
  } catch {
    return null
  }
}

function authHeaders(request: NextRequest): Headers {
  const headers = new Headers({ Accept: "application/json" })
  const authorization = request.headers.get("authorization")

  if (authorization) {
    headers.set("Authorization", authorization)
  }

  return headers
}

async function readJson(response: Response): Promise<any> {
  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return {
      status: false,
      data: {
        msg: text,
      },
    }
  }
}

function requestParams(request: NextRequest): Record<string, string> {
  return Object.fromEntries(request.nextUrl.searchParams.entries())
}

function indexEnvelope(data: any[], request: Record<string, string>, tambahan: JsonRecord = {}) {
  return {
    status: true,
    data: {
      fields: [],
      data,
      filter: [],
      primary: "id",
      request,
      tambahan,
    },
  }
}

function isMembersEntity(entity: string): boolean {
  return entity.toLowerCase() === "members" || entity.toLowerCase() === "member"
}

function isIncidentExportEntity(entity: string): boolean {
  const normalized = entity.toLowerCase()
  return normalized === "incidents-export" || normalized === "incidents-xlsx"
}

function normalizeMemberId(value: unknown): string | null {
  if (value === null || value === undefined || value === "") {
    return null
  }

  const id = String(value).trim()
  const legacy = id.match(/^MBR-0*([0-9]+)$/i)

  return legacy ? legacy[1] : id
}

function addMemberId(ids: Set<string>, value: unknown) {
  const id = normalizeMemberId(value)

  if (id) {
    ids.add(id)
  }
}

function collectMemberIds(rows: JsonRecord[]): string[] {
  const ids = new Set<string>()

  for (const row of rows) {
    addMemberId(ids, row.memberId ?? row.member_id)
    addMemberId(ids, row.reporterMemberId)
    addMemberId(ids, row.coordinatorMemberId)

    if (Array.isArray(row.taggedMemberIds)) {
      row.taggedMemberIds.forEach((id) => addMemberId(ids, id))
    }
  }

  return Array.from(ids)
}

function memberAliases(member: JsonRecord): string[] {
  const id = String(member.id)
  const numeric = normalizeMemberId(id) || id
  const padded = numeric.replace(/^\D+/, "").padStart(3, "0")

  return Array.from(new Set([id, numeric, `MBR-${padded}`]))
}

function addMemberFallbacks(row: JsonRecord, member: JsonRecord | null): JsonRecord {
  return {
    ...row,
    member,
    memberDisplayLabel: member?.displayLabel || member?.fullName || FALLBACK,
    memberCallsign: member?.membership?.callsign || FALLBACK,
    memberKtaNumber: member?.membership?.ktaNumber || FALLBACK,
    memberRadioDevice: member?.radioEquipment?.deviceType || FALLBACK,
  }
}

function addScopedMemberFallbacks(row: JsonRecord, prefix: "reporter" | "coordinator", member: JsonRecord | null): JsonRecord {
  return {
    ...row,
    [`${prefix}Member`]: member,
    [`${prefix}MemberDisplayLabel`]: member?.displayLabel || member?.fullName || FALLBACK,
    [`${prefix}MemberCallsign`]: member?.membership?.callsign || FALLBACK,
    [`${prefix}MemberKtaNumber`]: member?.membership?.ktaNumber || FALLBACK,
    [`${prefix}MemberPhone`]: member?.contact?.phone || member?.contact?.whatsapp || FALLBACK,
  }
}

function enrichRows(rows: JsonRecord[], memberMap: Record<string, JsonRecord>): JsonRecord[] {
  return rows.map((row) => {
    let output = { ...row }
    const memberId = row.memberId ?? row.member_id

    if ("memberId" in row || "member_id" in row) {
      const normalized = normalizeMemberId(memberId)
      output = addMemberFallbacks(output, normalized ? memberMap[normalized] || memberMap[String(memberId)] || null : null)
    }

    if ("reporterMemberId" in row) {
      const normalized = normalizeMemberId(row.reporterMemberId)
      output = addScopedMemberFallbacks(
        output,
        "reporter",
        normalized ? memberMap[normalized] || memberMap[String(row.reporterMemberId)] || null : null
      )
    }

    if ("coordinatorMemberId" in row) {
      const normalized = normalizeMemberId(row.coordinatorMemberId)
      output = addScopedMemberFallbacks(
        output,
        "coordinator",
        normalized ? memberMap[normalized] || memberMap[String(row.coordinatorMemberId)] || null : null
      )
    }

    if (Array.isArray(row.taggedMemberIds)) {
      output.taggedMembers = row.taggedMemberIds
        .map((id: unknown) => {
          const normalized = normalizeMemberId(id)
          return normalized ? memberMap[normalized] || memberMap[String(id)] : null
        })
        .filter(Boolean)
    }

    return output
  })
}

async function fetchPanelMembers(request: NextRequest, ids?: string[], params: Record<string, string> = {}) {
  const url = new URL(`${panelBaseUrl()}/members`)

  for (const [key, value] of Object.entries(params)) {
    if (value !== "") {
      url.searchParams.set(key, value)
    }
  }

  if (ids?.length) {
    url.searchParams.set("ids", ids.join(","))
  }

  if (url.searchParams.has("id") && !url.searchParams.has("ids")) {
    url.searchParams.set("ids", url.searchParams.get("id") || "")
    url.searchParams.delete("id")
  }

  const response = await fetch(url, {
    headers: authHeaders(request),
    cache: "no-store",
  })
  const payload = await readJson(response)

  if (!response.ok || payload?.status === false) {
    throw new Error(payload?.data?.msg || `panel.rapi member request failed with status ${response.status}`)
  }

  const members = Array.isArray(payload?.data?.members) ? payload.data.members : []
  const memberMap: Record<string, JsonRecord> = {}

  for (const member of members) {
    for (const alias of memberAliases(member)) {
      memberMap[alias] = member
    }
  }

  return { members, memberMap, raw: payload }
}

async function handleCoreGet(request: NextRequest, entity: string) {
  const url = new URL(`${apiServerBaseUrl()}/${entity}-Api`)

  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value)
  })

  const response = await fetch(url, {
    headers: authHeaders(request),
    cache: "no-store",
  })
  const payload = await readJson(response)

  if (!response.ok || payload?.status === false) {
    return NextResponse.json(payload, { status: response.status || 500 })
  }

  const rows = Array.isArray(payload?.data?.data) ? payload.data.data : []
  const ids = collectMemberIds(rows)

  if (!ids.length) {
    return NextResponse.json(payload, { status: response.status })
  }

  const localRole = await resolveLocalRole(request)
  if (localRole === "viewer") {
    payload.data.data = enrichRows(rows, {})
    return NextResponse.json(payload, { status: response.status })
  }

  try {
    const { memberMap } = await fetchPanelMembers(request, ids)
    payload.data.data = enrichRows(rows, memberMap)
    payload.data.tambahan = {
      ...(payload.data.tambahan || {}),
      memberSource: "panel.rapi",
    }
  } catch (error) {
    payload.data.data = enrichRows(rows, {})
    payload.data.tambahan = {
      ...(payload.data.tambahan || {}),
      memberSource: "panel.rapi",
      memberSourceError: error instanceof Error ? error.message : "Member enrichment failed",
    }
  }

  return NextResponse.json(payload, { status: response.status })
}

async function handleMembersGet(request: NextRequest) {
  const localRole = await resolveLocalRole(request)
  if (!localRole) {
    return NextResponse.json(
      { status: false, data: { msg: "Token tidak ditemukan atau tidak valid." } },
      { status: 401 }
    )
  }
  if (localRole === "viewer") {
    return NextResponse.json(
      { status: false, data: { msg: "Akun viewer tidak memiliki akses data anggota." } },
      { status: 403 }
    )
  }

  const params = requestParams(request)
  let result: Awaited<ReturnType<typeof fetchPanelMembers>>

  try {
    result = await fetchPanelMembers(request, undefined, params)
  } catch (error) {
    return NextResponse.json(
      {
        status: false,
        data: {
          msg: error instanceof Error ? error.message : "Member source is unavailable",
        },
      },
      { status: 502 }
    )
  }

  return NextResponse.json(
    indexEnvelope(result.members, params, {
      memberMap: result.memberMap,
      memberSource: "panel.rapi",
    })
  )
}

async function handleIncidentExportGet(request: NextRequest) {
  const localRole = await resolveLocalRole(request)

  if (!localRole) {
    return NextResponse.json(
      { status: false, data: { msg: "Token tidak ditemukan atau tidak valid." } },
      { status: 401 }
    )
  }

  if (localRole !== "admin" && localRole !== "member") {
    return NextResponse.json(
      { status: false, data: { msg: "Akun viewer tidak memiliki akses export laporan." } },
      { status: 403 }
    )
  }

  const url = new URL(`${apiServerBaseUrl()}/Incidents-XLSX`)
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value)
  })

  let response: Response
  try {
    response = await fetch(url, {
      headers: {
        ...Object.fromEntries(authHeaders(request).entries()),
        Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
      cache: "no-store",
    })
  } catch {
    return NextResponse.json(
      { status: false, data: { msg: "Layanan export laporan sedang tidak tersedia." } },
      { status: 502 }
    )
  }

  if (!response.ok) {
    const payload = await readJson(response)
    return NextResponse.json(payload, { status: response.status })
  }

  const headers = new Headers({
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
  })

  for (const name of ["content-type", "content-disposition", "content-length"]) {
    const value = response.headers.get(name)
    if (value) {
      headers.set(name, value)
    }
  }

  return new NextResponse(response.body, {
    status: response.status,
    headers,
  })
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { entity } = await context.params

  if (isIncidentExportEntity(entity)) {
    return handleIncidentExportGet(request)
  }

  if (isMembersEntity(entity)) {
    return handleMembersGet(request)
  }

  return handleCoreGet(request, entity)
}

export async function POST() {
  return NextResponse.json({ status: false, data: { msg: "BFF write route is disabled." } }, { status: 405 })
}

export async function PUT() {
  return NextResponse.json({ status: false, data: { msg: "BFF write route is disabled." } }, { status: 405 })
}

export async function DELETE() {
  return NextResponse.json({ status: false, data: { msg: "BFF write route is disabled." } }, { status: 405 })
}
