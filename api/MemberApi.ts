import { ApiRepository, BaseService, bffFetch, requireCrudData, type ApiEnvelope, type CrudPayload } from "./BaseApi"
import type { Member, VerificationStatus, MemberPosition, RegistrationSource } from "@/types/entities"

function mergeDeep<T>(target: T, source: Partial<T>): T {
  const output: Record<string, unknown> = { ...(target as Record<string, unknown>) }

  for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
    const existing = output[key]

    if (
      value &&
      existing &&
      typeof value === "object" &&
      typeof existing === "object" &&
      !Array.isArray(value) &&
      !Array.isArray(existing)
    ) {
      output[key] = mergeDeep(existing as Record<string, unknown>, value as Record<string, unknown>)
    } else {
      output[key] = value
    }
  }

  return output as T
}

class MemberRepository extends ApiRepository<Member> {
  constructor() {
    super("Members")
  }

  async getByCallsign(callsign: string): Promise<Member | undefined> {
    const results = await this.query((m) => m.membership.callsign === callsign)
    return results[0]
  }

  async getByVerificationStatus(status: VerificationStatus): Promise<Member[]> {
    return this.getAll({ verificationStatus: status })
  }

  async getByPosition(position: MemberPosition): Promise<Member[]> {
    return this.getAll({ position })
  }

  async getBySource(source: RegistrationSource): Promise<Member[]> {
    return this.getAll({ source })
  }

  async getByVariant(variant: "approved" | "pending"): Promise<Member[]> {
    return this.getAll({ variant })
  }

  async create(entity: Member): Promise<Member> {
    const { id: _clientGeneratedId, ...input } = entity
    const envelope = await bffFetch<ApiEnvelope<CrudPayload<Member>>>("Members", {
      method: "POST",
      body: JSON.stringify({ input }),
    })

    return requireCrudData(envelope, "pembuatan member")
  }

  async update(id: string, partial: Partial<Member>): Promise<Member | undefined> {
    const current = await this.getById(id)
    const input = current ? mergeDeep(current, partial) : ({ ...partial, id } as Member)
    const envelope = await bffFetch<ApiEnvelope<CrudPayload<Member>>>("Members", {
      method: "PUT",
      body: JSON.stringify({ key: id, input }),
    })

    return requireCrudData(envelope, "pembaruan member")
  }

  async delete(id: string): Promise<boolean> {
    await bffFetch<ApiEnvelope<CrudPayload<Member>>>("Members", {
      method: "DELETE",
      body: JSON.stringify({ key: id }),
    })

    return true
  }
}

class MemberService extends BaseService<Member> {
  protected override repository: MemberRepository

  constructor(repository: MemberRepository) {
    super(repository)
    this.repository = repository
  }

  async getByCallsign(callsign: string): Promise<Member | undefined> {
    return this.repository.getByCallsign(callsign)
  }

  async getByVerificationStatus(status: VerificationStatus): Promise<Member[]> {
    return this.repository.getByVerificationStatus(status)
  }

  async getByPosition(position: MemberPosition): Promise<Member[]> {
    return this.repository.getByPosition(position)
  }

  async getBySource(source: RegistrationSource): Promise<Member[]> {
    return this.repository.getBySource(source)
  }

  async getApprovedMembers(): Promise<Member[]> {
    return this.repository.getByVariant("approved")
  }

  async getPendingMembers(): Promise<Member[]> {
    return this.repository.getByVariant("pending")
  }

  async search(query: string): Promise<Member[]> {
    return this.repository.getAll({ q: query })
  }

  async approve(id: string, internalRegNumber: string, notes?: string): Promise<Member | undefined> {
    return this.repository.update(id, {
      administration: {
        verificationStatus: "approved",
        internalRegNumber,
        adminNotes: notes || "",
      },
    } as Partial<Member>)
  }

  async approvePayment(id: string, notes?: string): Promise<Member | undefined> {
    return this.repository.update(id, {
      administration: {
        verificationStatus: "processing_callsign",
        paymentApprovedAt: new Date().toISOString(),
        adminNotes: notes || "",
      },
    } as Partial<Member>)
  }

  async finalizeCallsign(
    id: string,
    callsign: string,
    eKtaFile: string,
    ktaNumber: string,
    internalRegNumber: string,
    notes?: string
  ): Promise<Member | undefined> {
    return this.repository.update(id, {
      membership: {
        callsign,
        ktaNumber,
      },
      administration: {
        verificationStatus: "approved",
        eKtaFile,
        internalRegNumber,
        callsignAssignedAt: new Date().toISOString(),
        adminNotes: notes || "",
      },
    } as Partial<Member>)
  }

  async reject(id: string, reason: string): Promise<Member | undefined> {
    return this.repository.update(id, {
      administration: {
        verificationStatus: "rejected",
        adminNotes: reason,
      },
    } as Partial<Member>)
  }

  async requestRevision(id: string, notes: string): Promise<Member | undefined> {
    return this.repository.update(id, {
      administration: {
        verificationStatus: "revision_requested",
        adminNotes: notes,
      },
    } as Partial<Member>)
  }
}

let instance: MemberService | null = null

export function getMemberService(): MemberService {
  if (!instance) {
    instance = new MemberService(new MemberRepository())
  }
  return instance
}
