import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { test } from "node:test"
import { resolveApiServerRoot } from "./helpers/api-server-root.mjs"
import {
  FACILITY_CATEGORIES,
  FACILITY_DAMAGE_LEVELS,
  FACILITY_OPERATIONAL_STATUSES,
  IMPACT_RECOVERY_STATUSES,
  LIVELIHOOD_CATEGORIES,
  LIVELIHOOD_IMPACT_LEVELS,
} from "../types/entities.ts"

const apiRoot = resolveApiServerRoot()
const readRepoFile = (targetPath) =>
  targetPath.startsWith("../../api-server/")
    ? readFile(path.join(apiRoot, targetPath.slice("../../api-server/".length)), "utf8")
    : readFile(new URL(targetPath, import.meta.url), "utf8")
const impactSource = await readRepoFile("../../api-server/app/IncidentImpact.php")
const reportsSource = await readRepoFile("../../api-server/app/Controller/IncidentReportsController.php")
const mediaSource = await readRepoFile("../../api-server/app/Controller/IncidentMediaController.php")
const photosSource = await readRepoFile("../../api-server/app/Controller/PhotosController.php")
const statusSource = await readRepoFile("../../api-server/app/Controller/IncidentStatusController.php")
const incidentsSource = await readRepoFile("../../api-server/app/Controller/IncidentsController.php")
const controllerSource = await readRepoFile("../../api-server/app/Controller.php")
const uploadSource = await readRepoFile("../../api-server/app/Upload.php")
const composerSource = await readRepoFile("../../api-server/composer.json")
const linkSource = await readRepoFile("../../api-server/Link.php")
const bffSource = await readRepoFile("../app/api/bff/[entity]/route.ts")
const detailSource = await readRepoFile("../components/incident-detail.tsx")
const videoSource = await readRepoFile("../components/protected-incident-video.tsx")
const incidentReportSource = await readRepoFile("../components/incident-report.tsx")
const incidentListSource = await readRepoFile("../components/incident-list-page.tsx")
const mutationSource = await readRepoFile("../lib/incident-report-form-mutations.ts")
const baseApiSource = await readRepoFile("../api/BaseApi.ts")
const markerTypeApiSource = await readRepoFile("../api/CustomMarkerTypeApi.ts")
const logsPageSource = await readRepoFile("../app/dashboard/logs/page.tsx")
const modelSource = await readRepoFile("../../api-server/app/Model/RapiEntityModel.php")
const indexSource = await readRepoFile("../../api-server/index.php")
const factorySource = await readRepoFile("../api/EntityFactory.ts")

test("11F impact enums match the locked production vocabulary", () => {
  assert.deepEqual(FACILITY_CATEGORIES, [
    "road", "bridge", "drainage", "electricity", "clean_water",
    "school", "health_facility", "place_of_worship", "market", "other",
  ])
  assert.deepEqual(FACILITY_DAMAGE_LEVELS, ["light", "medium", "heavy", "destroyed"])
  assert.deepEqual(FACILITY_OPERATIONAL_STATUSES, ["operational", "limited", "not_operational"])
  assert.deepEqual(LIVELIHOOD_CATEGORIES, [
    "trade", "fishing", "agriculture", "plantation", "livestock",
    "services", "transport", "daily_worker", "other",
  ])
  assert.deepEqual(LIVELIHOOD_IMPACT_LEVELS, ["low", "medium", "high", "stopped"])
  assert.deepEqual(IMPACT_RECOVERY_STATUSES, ["not_started", "in_progress", "recovering", "recovered"])
})

test("11F API normalizes impact fields and derives condition actors server-side", () => {
  assert.match(impactSource, /FACILITY_CATEGORIES = \[/)
  assert.match(impactSource, /normalizeCategory\(/)
  assert.match(impactSource, /'actor' => \$actor/)
  assert.match(reportsSource, /IncidentImpact::facilities/)
  assert.match(reportsSource, /IncidentImpact::livelihoods/)
  assert.match(reportsSource, /IncidentImpact::conditionUpdates/)
  assert.match(statusSource, /IncidentImpact::conditionUpdates/)
  assert.match(statusSource, /array_merge\(\$current, \$append\)/)
  assert.match(incidentsSource, /append-only/i)
})

test("CRUD rejects malformed envelopes and the frontend rejects false-success responses", () => {
  assert.match(controllerSource, /normalizeCrudRequest\(/)
  assert.match(controllerSource, /validateCrudRequest\(/)
  assert.match(controllerSource, /Field key wajib diisi/)
  assert.match(controllerSource, /Payload input wajib berupa object/)
  assert.match(controllerSource, /http_response_code\(\$status \? 200 : \$responseStatus\)/)
  assert.match(modelSource, /Payload input wajib berupa object/)
  assert.match(modelSource, /unset\(\$input\[\$this->primary\]\)/)
  assert.match(modelSource, /generatePrimaryKey\(/)
  assert.match(baseApiSource, /const \{ id: _clientGeneratedId, \.\.\.input \} = entity/)
  assert.match(indexSource, /application\/x-www-form-urlencoded/)
  assert.match(baseApiSource, /requireCrudData\(/)
  assert.match(baseApiSource, /Server tidak mengembalikan daftar data/)
})

test("custom marker responses and missing Logs route are defensive", () => {
  assert.match(markerTypeApiSource, /normalizeCustomMarkerType\(/)
  assert.match(markerTypeApiSource, /normalizeAttributes\(/)
  assert.match(markerTypeApiSource, /Array\.isArray\(candidate\)/)
  assert.match(logsPageSource, /LogsManagement/)
  assert.match(logsPageSource, /requireAdmin/)
})

test("incident edit preserves condition history and reconciles removed primary media", () => {
  assert.match(incidentsSource, /is_object\(\$row\)/)
  assert.match(incidentsSource, /\$Request->input->photoUrl = null/)
  assert.match(mutationSource, /preserveConditionHistory/)
  assert.match(mutationSource, /photoService\.delete/)
  assert.match(mutationSource, /primaryPhotoUrl !== \(incident\.photoUrl \|\| \"\"\)/)
  assert.match(photosSource, /public function afterDelete\(\$data, \$model\)/)
  assert.match(photosSource, /removeStoredMedia/)
  assert.match(photosSource, /rapi-private-media/)
})

test("incident detail tolerates legacy string coordinates", () => {
  assert.match(detailSource, /function formatCoordinate\(value: unknown\)/)
  assert.match(detailSource, /Number\.isFinite\(normalized\)/)
  assert.match(detailSource, /formatCoordinate\(incident\.location\?\.latitude\)/)
  assert.match(detailSource, /formatCoordinate\(incident\.location\?\.longitude\)/)
  assert.doesNotMatch(detailSource, /incident\.location\.latitude\.toFixed\(/)
  assert.doesNotMatch(detailSource, /incident\.location\.longitude\.toFixed\(/)
})

test("11F media gate uses shared-host-compatible private storage and signature checks", () => {
  assert.match(reportsSource, /MAX_VIDEO_BYTES = 52428800/)
  assert.match(reportsSource, /hasValidMediaSignature/)
  assert.doesNotMatch(reportsSource, /ffprobe|ffmpeg|clamscan|shell_exec|exec\(/i)
  assert.doesNotMatch(reportsSource, /MAX_VIDEO_SECONDS/)
  assert.match(reportsSource, /rapi-private-media/)
  assert.match(mediaSource, /public function Stream/)
  assert.match(mediaSource, /normalizeUploadedFile/)
  assert.match(mediaSource, /inputFiles\['name'\]\['url'\]/)
  assert.match(mediaSource, /\$_GET\['kind'\]/)
  assert.match(mediaSource, /storeUploadedMedia/)
  assert.doesNotMatch(mediaSource, /requiredId\(\$input->id/)
  assert.doesNotMatch(mediaSource, /allocatePhotoId/)
  assert.match(mediaSource, /str_contains\(\$relativePath, '\.\.'/)
  assert.match(videoSource, /getIncidentMediaBlob/)
  assert.match(detailSource, /ProtectedIncidentVideo/)
})

test("11F create keys are server-owned and report retries use a separate key", () => {
  assert.match(reportsSource, /submissionKey/)
  assert.match(reportsSource, /allocateIncidentId\(/)
  assert.match(reportsSource, /allocateId\(/)
  assert.match(reportsSource, /photoIdMap/)
  assert.match(mutationSource, /const submissionKey = createSubmissionId\("REQ"\)/)
  assert.match(mutationSource, /deriveServerIncidentId\(submissionKey\)/)
  assert.match(baseApiSource, /body: JSON\.stringify\(\{ input \}\)/)
  assert.match(factorySource, /createEntityDraftId\(/)
  assert.doesNotMatch(factorySource, /let .*Counter|String\(.*padStart\(/)
})

test("11F export keeps one filtered incident scope across the required sheets", () => {
  for (const sheet of ["Incidents", "Victims", "Needs", "Facilities", "Livelihoods", "Condition Updates", "Media"]) {
    assert.match(incidentsSource, new RegExp(`['"]${sheet}['"]`))
  }
  assert.match(incidentsSource, /PhpOffice\\PhpSpreadsheet\\Spreadsheet/)
  assert.match(incidentsSource, /new Spreadsheet\(\)/)
  assert.match(incidentsSource, /new Xlsx\(\$spreadsheet\)/)
  assert.match(controllerSource, /function writeStyledExcelTable\(/)
  assert.match(controllerSource, /setAutoFilter\(/)
  assert.match(controllerSource, /freezePane\(/)
  assert.match(uploadSource, /PhpOffice\\PhpSpreadsheet\\IOFactory/)
  assert.match(composerSource, /phpoffice\/phpspreadsheet/)
  assert.doesNotMatch(composerSource, /box\/spout/)
  assert.match(incidentsSource, /fetchRelatedRows\([^\n]+\$incidentIds/)
  assert.match(bffSource, /incidents-xlsx/)
  assert.match(linkSource, /'IncidentMedia-Api'/)
  assert.match(linkSource, /'IncidentStatus-Api'/)
})

test("date filters apply after editing and keep existing data visible while loading", () => {
  for (const source of [incidentReportSource, incidentListSource]) {
    assert.match(source, /dateDraft/)
    assert.doesNotMatch(source, /onBlur=\{applyDateFilters\}/)
    assert.match(source, /applyDateFilters\(\)/)
    assert.match(source, /(?:e|event)\.key === "Enter"/)
  }

  assert.match(incidentReportSource, /Only applied filters load data/)
  assert.doesNotMatch(incidentReportSource, /if \(loading\) \{\s*return \(/)
})

test("report opens with all data, exposes search, and shows applied filter context", () => {
  assert.match(incidentReportSource, /function defaultFilters\(\): Filters/)
  assert.match(incidentReportSource, /q: ""/)
  assert.match(incidentReportSource, /stored\?\.version === 2/)
  assert.match(incidentReportSource, /id="incident-report-date-from"/)
  assert.match(incidentReportSource, /id="incident-report-date-to"/)
  assert.match(incidentReportSource, /Filter lain/)
  assert.match(incidentReportSource, /id="incident-report-search"/)
  assert.match(incidentReportSource, /appliedFilterSummary/)
  assert.match(incidentReportSource, /q: filters\.q \|\| undefined/)
  assert.match(incidentReportSource, /q: exportFilters\.q \|\| undefined/)
})

test("report charts keep accessible names and readable legend text", () => {
  assert.match(incidentReportSource, /function renderPieLabel\(/)
  assert.match(incidentReportSource, /ChartLegendContent/)
  assert.match(incidentReportSource, /title="Distribusi jenis kejadian"/)
  assert.match(incidentReportSource, /title="Distribusi tingkat keparahan"/)
  assert.match(incidentReportSource, /aria-label=\{`\$\{entry\.name\}: \$\{entry\.value\.toLocaleString\(\)\} kejadian`\}/)
  assert.match(incidentReportSource, /aria-hidden="true"/)
})
