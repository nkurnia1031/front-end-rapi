import { ApiRepository, BaseService, apiFetch, type ApiEnvelope, type CrudPayload, type ListQueryParams, type ListResult } from "./BaseApi"
import type { User } from "@/types/entities"

type UserUpdateInput = Pick<User, "email" | "role" | "isActive"> &
  Partial<Pick<User, "name" | "avatar" | "display_label" | "displayLabel" | "memberId" | "password">>
export type UserCreateInput = UserUpdateInput & Pick<User, "email" | "role"> & { password: string }

function normalizeUserInput(input: Partial<User>): Partial<UserUpdateInput> {
  const displayLabel = input.display_label ?? input.displayLabel

  return Object.fromEntries(
    Object.entries({
      email: input.email,
      role: input.role,
      name: input.name,
      avatar: input.avatar,
      display_label: displayLabel,
      memberId: input.memberId,
      isActive: input.isActive,
      password: input.password,
    }).filter(([, value]) => value !== undefined)
  ) as Partial<UserUpdateInput>
}

class UserRepository extends ApiRepository<User> {
  constructor() {
    super("Users")
  }

  async update(id: string, partial: Partial<User>): Promise<User | undefined> {
    const input = normalizeUserInput(partial)
    const envelope = await apiFetch<ApiEnvelope<CrudPayload<User>>>(this.crudEndpoint, {
      method: "PUT",
      body: JSON.stringify({ key: id, input }),
    })

    return envelope.data.data
  }

  async create(entity: UserCreateInput): Promise<User> {
    const envelope = await apiFetch<ApiEnvelope<CrudPayload<User>>>(this.crudEndpoint, {
      method: "POST",
      body: JSON.stringify({ input: normalizeUserInput(entity) }),
    })

    if (!envelope.data.data) {
      throw new Error(envelope.data.msg || "User berhasil dibuat, tetapi server tidak mengembalikan data user.")
    }

    return envelope.data.data
  }
}

class UserService extends BaseService<User> {
  protected override repository: UserRepository

  constructor(repository: UserRepository) {
    super(repository)
    this.repository = repository
  }

  async search(query: string): Promise<User[]> {
    return this.repository.getAll({ q: query })
  }

  async listUsers(query: ListQueryParams = {}): Promise<ListResult<User>> {
    return this.repository.list(query)
  }

  async createUser(input: UserCreateInput): Promise<User> {
    return this.repository.create(input)
  }
}

let instance: UserService | null = null

export function getUserService(): UserService {
  if (!instance) {
    instance = new UserService(new UserRepository())
  }
  return instance
}
