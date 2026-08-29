import { bffFetch, type ApiEnvelope, type IndexApiPayload } from "./BaseApi"
import type { Member } from "@/types/entities"

export type MemberOption = {
  id: string
  label: string
  name?: string
  code?: string
  phone?: string
  raw?: unknown
}

function text(value: unknown): string {
  return value === null || value === undefined || value === "-" ? "" : String(value)
}

export function memberToOption(member: Member): MemberOption {
  const name = text(member.fullName)
  const callsign = text(member.membership?.callsign)
  const kta = text(member.membership?.ktaNumber)
  const phone = text(member.contact?.phone)
  const details = [callsign, kta, phone].filter(Boolean).join(" / ")

  return {
    id: String(member.id),
    label: details ? `${name || member.id} - ${details}` : name || String(member.id),
    name,
    code: callsign || kta,
    phone,
    raw: member,
  }
}

export async function searchPanelMembers(query: string, limit = 10): Promise<MemberOption[]> {
  const envelope = await bffFetch<ApiEnvelope<IndexApiPayload<Member>>>("Members", {
    method: "GET",
    params: {
      q: query,
      limit,
    },
  })

  return (envelope.data.data || []).map(memberToOption)
}

export function getPanelRapiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_PANEL_RAPI_URL || "http://localhost/2026/panel.rapi").replace(/\/+$/, "")
}

export function getMemberPanelUrl(memberId?: string): string {
  const url = new URL(`${getPanelRapiBaseUrl()}/Member`)

  if (memberId) {
    url.searchParams.set("q", memberId)
  }

  return url.toString()
}
