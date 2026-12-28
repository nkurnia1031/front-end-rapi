import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { resolveApiServerRoot } from "./helpers/api-server-root.mjs"

const feRoot = path.resolve(import.meta.dirname, "..")
const apiRoot = resolveApiServerRoot()

const linkPhp = fs.readFileSync(path.join(apiRoot, "Link.php"), "utf8")
const statusController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "IncidentStatusController.php"), "utf8")
const statusApi = fs.readFileSync(path.join(feRoot, "api", "IncidentStatusApi.ts"), "utf8")
const managementPage = fs.readFileSync(path.join(feRoot, "components", "entity-management-page.tsx"), "utf8")
const managementConfigs = fs.readFileSync(path.join(feRoot, "components", "entity-management-configs.tsx"), "utf8")
const dashboardPage = fs.readFileSync(path.join(feRoot, "app", "dashboard", "page.tsx"), "utf8")
const mapPanel = fs.readFileSync(path.join(feRoot, "components", "map-entities-panel.tsx"), "utf8")

test("backend registers admin-only IncidentStatus-Bulk endpoint with transactional audit trail", () => {
  assert.match(linkPhp, /\$route\['IncidentStatus-Bulk'\]\s*=\s*\[[\s\S]*?'@'\s*=>\s*'BulkUpdate'[\s\S]*?'akses'\s*=>\s*\['admin'\]/)
  assert.match(statusController, /public function BulkUpdate/)
  assert.match(statusController, /WHERE `deletedAt` IS NULL AND `id` IN/)
  assert.match(statusController, /IncidentImpact::INCIDENT_STATUSES/)
  assert.match(statusController, /beginTransaction\(\)/)
  assert.match(statusController, /conditionUpdates/)
})

test("frontend exposes admin bulk status update and routes single-row incident delete to Sampah Marker", () => {
  assert.match(statusApi, /export async function bulkUpdateIncidentStatus/)
  assert.match(statusApi, /apiFetch<[\s\S]+?>\("IncidentStatus-Bulk"/)
  assert.match(statusApi, /body:\s*JSON\.stringify\(\{\s*input:\s*\{\s*ids,\s*status,/)
  assert.match(managementConfigs, /bulkStatusOptions=\{/)
  assert.match(managementConfigs, /bulkUpdateStatus=\{\(ids, status\) =>/)
  assert.match(managementPage, /if \(adminOnlyDelete && bulkDeleteRecords\) \{\s*await bulkDeleteRecords\(\[targetId\]\)/)
  assert.match(managementPage, /aria-label="Pilih status massal"/)
  assert.match(managementPage, /Ubah status \(\{selectedRowIds\.size\}\)/)
})

test("dashboard map hides completed incidents by default and provides a Tampilkan selesai toggle", () => {
  assert.match(dashboardPage, /const \[showCompletedIncidents, setShowCompletedIncidents\] = useState\(false\)/)
  assert.match(dashboardPage, /incidents\.filter\(\(incident\) => incident\.status !== "completed"\)/)
  assert.match(dashboardPage, /<DisasterMap[\s\S]*?incidents=\{visibleMapIncidents\}/)
  assert.match(dashboardPage, /showCompletedIncidents=\{showCompletedIncidents\}/)
  assert.match(mapPanel, /Tampilkan selesai \(\{completedIncidentCount\}\)/)
  assert.match(mapPanel, /role="switch"/)
})
