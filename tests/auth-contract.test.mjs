import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { test } from "node:test"

const authSource = await readFile(new URL("../api/AuthService.ts", import.meta.url), "utf8")
const entitySource = await readFile(new URL("../types/entities.ts", import.meta.url), "utf8")

test("default admin session remains disabled in the actual auth service", () => {
  assert.match(authSource, /isUsingDefaultSession\(\): boolean \{\s*return false\s*\}/)
  assert.match(authSource, /isDefaultSessionEnabled\(\): boolean \{\s*return false\s*\}/)
})

test("viewer role remains canonical through auth normalization", () => {
  assert.match(entitySource, /UserRole = "admin" \| "member" \| "viewer"/)
  assert.match(entitySource, /role === "viewer"\) return "viewer"/)
  assert.match(authSource, /normalizeUserRole\(rawUser\.role \|\| decodedUser\.role\)/)
  assert.match(authSource, /role: normalizeUserRole\(typedPayload\.user\.role\)/)
})
