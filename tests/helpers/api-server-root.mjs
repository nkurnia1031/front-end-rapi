import fs from "node:fs"
import path from "node:path"

const FRONTEND_ROOT = path.resolve(import.meta.dirname, "..", "..")

export function resolveApiServerRoot() {
  const candidates = [
    process.env.API_SERVER_ROOT,
    path.resolve(FRONTEND_ROOT, "..", "api-server-rapi"),
    path.resolve(FRONTEND_ROOT, "..", "api-server"),
  ].filter(Boolean)

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return path.resolve(FRONTEND_ROOT, "..", "api-server")
}
