import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { test } from "node:test"
import { resolveApiServerRoot } from "./helpers/api-server-root.mjs"

const apiRoot = resolveApiServerRoot()
const authSource = await readFile(new URL("../api/AuthService.ts", import.meta.url), "utf8")
const entitySource = await readFile(new URL("../types/entities.ts", import.meta.url), "utf8")
const managementSource = await readFile(new URL("../components/entity-management-page.tsx", import.meta.url), "utf8")
const configSource = await readFile(new URL("../components/entity-management-configs.tsx", import.meta.url), "utf8")
const userManagementSource = await readFile(new URL("../components/user-management.tsx", import.meta.url), "utf8")
const usersControllerSource = await readFile(path.join(apiRoot, "app", "Controller", "UsersController.php"), "utf8")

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

test("auth refresh cannot leave protected routes in an unbounded verification state", () => {
  assert.match(authSource, /AUTH_REFRESH_TIMEOUT_MS = 10_000/)
  assert.match(authSource, /new AbortController\(\)/)
  assert.match(authSource, /controller\.abort\(\)/)
  assert.match(authSource, /signal: controller\.signal/)
  assert.match(authSource, /Promise\.race\(\[/)
  assert.match(authSource, /reject\(new Error\("Verifikasi sesi melewati batas waktu\."\)\)/)
  assert.match(authSource, /window\.clearTimeout\(timeoutId\)/)
})

test("date filters stay draft-only until explicitly applied", () => {
  assert.match(managementSource, /type\?: "select" \| "date-range"/)
  assert.match(managementSource, /type="date"/)
  assert.match(managementSource, /onClick=\{\(\) => applyDateFilter\(filter\)\}/)
  assert.match(managementSource, /disabled=\{!dateRangeIsComplete\(draft\)\}/)
  assert.match(configSource, /key: "created_at"[\s\S]*?type: "date-range"/)
})

test("role and active status changes require explicit confirmation", () => {
  assert.match(userManagementSource, /selectedUser\.role !== form\.role/)
  assert.match(userManagementSource, /Boolean\(selectedUser\.isActive\) !== form\.isActive/)
  assert.match(userManagementSource, /window\.confirm\(`Konfirmasi perubahan akses:/)
  assert.match(userManagementSource, /if \(changes\.length > 0 && !window\.confirm/)
})

test("user email duplicates are blocked before insert and update", () => {
  assert.match(usersControllerSource, /public function BeforeInsert\(/)
  assert.match(usersControllerSource, /public function BeforeUpdate\(/)
  assert.match(usersControllerSource, /LOWER\(TRIM\(email\)\) = LOWER\(TRIM\(\?\)\)/)
  assert.match(usersControllerSource, /id <> \? LIMIT 1/)
  assert.match(usersControllerSource, /throw new \\RuntimeException\('Email sudah digunakan oleh user lain\.'/)
})
