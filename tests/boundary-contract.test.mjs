import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { test } from "node:test"

const routeSource = await readFile(new URL("../app/api/bff/[entity]/route.ts", import.meta.url), "utf8")
const frontendPermissionSource = await readFile(new URL("../components/entity-management-page.tsx", import.meta.url), "utf8")
const serverPermissionSource = await readFile(new URL("../../api-server/app/Controller/RapiEntityController.php", import.meta.url), "utf8")
const serverCrudSource = await readFile(new URL("../../api-server/app/Controller.php", import.meta.url), "utf8")
const serverRouteSource = await readFile(new URL("../../api-server/Link.php", import.meta.url), "utf8")
const serverFrontControllerSource = await readFile(new URL("../../api-server/index.php", import.meta.url), "utf8")
const incidentReportControllerSource = await readFile(new URL("../../api-server/app/Controller/IncidentReportsController.php", import.meta.url), "utf8")
const incidentReportApiSource = await readFile(new URL("../api/IncidentReportApi.ts", import.meta.url), "utf8")
const incidentMutationsSource = await readFile(new URL("../lib/incident-report-form-mutations.ts", import.meta.url), "utf8")
const incidentExportControllerSource = await readFile(new URL("../../api-server/app/Controller/IncidentsController.php", import.meta.url), "utf8")
const navbarSource = await readFile(new URL("../components/navbar.tsx", import.meta.url), "utf8")
const incidentReportPageSource = await readFile(new URL("../app/dashboard/kejadian/page.tsx", import.meta.url), "utf8")
const incidentReportSource = await readFile(new URL("../components/incident-report.tsx", import.meta.url), "utf8")
const asyncUtilsSource = await readFile(new URL("../lib/async-utils.ts", import.meta.url), "utf8")
const serverDbSource = await readFile(new URL("../../api-server/app/DB.php", import.meta.url), "utf8")
const serverModelNewSource = await readFile(new URL("../../api-server/app/Model/ModelNew.php", import.meta.url), "utf8")
const serverCrudSourceLegacy = await readFile(new URL("../../api-server/app/Crud.php", import.meta.url), "utf8")
const serverModelSourceLegacy = await readFile(new URL("../../api-server/app/Model/Model.php", import.meta.url), "utf8")

for (const method of ["POST", "PUT", "DELETE"]) {
  test(`BFF ${method} remains disabled for writes`, () => {
    const handler = new RegExp(`export async function ${method}\\(\\)[\\s\\S]*?status: 405`)

    assert.match(routeSource, handler)
    assert.match(routeSource, /BFF write route is disabled\./)
  })
}

test("frontend mutation guard retains admin and ownership branches", () => {
  assert.match(frontendPermissionSource, /if \(session\.user\.role === "admin"\) return true/)
  assert.match(frontendPermissionSource, /record\.reporterMemberId/)
  assert.match(frontendPermissionSource, /record\.coordinatorMemberId/)
  assert.match(frontendPermissionSource, /taggedMemberIds/)
})

test("PHP mutation enforcement retains the server-side ownership gate", () => {
  assert.match(serverPermissionSource, /if \(\$this->memberScopedMutations\)/)
  assert.match(serverPermissionSource, /assertCanMutateRow/)
  assert.match(serverPermissionSource, /rowBelongsToCurrentMember/)
  assert.match(serverPermissionSource, /\(\$user->role \?\? null\) === 'admin'/)
})

test("viewer API access is read-only and separated from CRUD access", () => {
  assert.match(serverRouteSource, /\$viewerReadableEntities = \[/)
  assert.match(serverRouteSource, /'viewerReadOnly' => \$viewerCanRead/)
  assert.match(serverRouteSource, /'viewerReadOnly' => false/)
  assert.match(serverFrontControllerSource, /\$requestMethod = strtoupper/)
  assert.match(serverFrontControllerSource, /\$viewerMutation = \$userRole === 'viewer'/)
  assert.match(serverFrontControllerSource, /'viewer_read_only'/)
})

test("viewer CRUD has a defense-in-depth server rejection", () => {
  assert.match(serverCrudSource, /Akun viewer hanya memiliki akses baca\./)
})

test("incident report submission uses one atomic, idempotent write boundary", () => {
  assert.match(serverRouteSource, /\$route\['IncidentReports-CRUD'\]/)
  assert.match(serverRouteSource, /IncidentReportsController/)
  assert.match(incidentReportControllerSource, /beginTransaction\(\)/)
  assert.match(incidentReportControllerSource, /->commit\(\)/)
  assert.match(incidentReportControllerSource, /->rollBack\(\)/)
  assert.match(incidentReportControllerSource, /idempotent/)
  assert.match(incidentReportControllerSource, /removeUploadedFiles/)
  assert.match(incidentReportApiSource, /apiFetch<IncidentReportResponse>\("IncidentReports-CRUD"/)
  assert.match(incidentReportApiSource, /photos\[\]/)
  assert.match(incidentReportApiSource, /getIncidentService\(\)\.getById/)
  assert.match(incidentMutationsSource, /initialActivity\.id = createSubmissionId\("LOG"\)/)
  assert.match(incidentMutationsSource, /photoActivity\.id = createSubmissionId\("LOG"\)/)
  assert.match(incidentMutationsSource, /photoDraft\.id = createSubmissionId\("PHT"\)/)
})

test("database and related-data request paths bound per-request connection pressure", () => {
  assert.match(serverDbSource, /public static function instance\(\)/)
  assert.match(serverDbSource, /return self::instance\(\)->db;/)
  assert.match(serverModelNewSource, /\$this->DB = DB::instance\(\);/)
  assert.doesNotMatch(serverModelNewSource, /\$DB2 = new DB/)
  assert.match(serverCrudSourceLegacy, /private static \$connection = null;/)
  assert.match(serverCrudSourceLegacy, /DB::con\(\)->getPdo\(\)/)
  assert.doesNotMatch(serverCrudSourceLegacy, /new \\PDO/)
  assert.match(serverModelSourceLegacy, /Fungsi::fields\(\$this->table, Crud::idupin\(\)\)/)
  assert.match(asyncUtilsSource, /await task\(\)/)
  assert.match(incidentMutationsSource, /settleSequential\(\[/)
})

test("BFF does not expose panel member data to viewer sessions", () => {
  assert.match(routeSource, /resolveLocalRole/)
  assert.match(routeSource, /Akun viewer tidak memiliki akses data anggota\./)
  assert.match(routeSource, /localRole === "viewer"/)
})

test("incident report export has a dedicated permission boundary", () => {
  assert.match(routeSource, /isIncidentExportEntity/)
  assert.match(routeSource, /Incidents-XLSX/)
  assert.match(routeSource, /localRole !== "admin" && localRole !== "member"/)
  assert.match(serverRouteSource, /\$route\['Incidents-XLSX'\]/)
  assert.match(serverRouteSource, /'akses' => \['admin', 'member'\]/)
  assert.match(serverFrontControllerSource, /strpos\(\$hal, '-XLSX'\)/)
  assert.match(incidentExportControllerSource, /'aksi' => 'Export Excel'/)
})

test("report navigation and export use the real report route", () => {
  assert.match(navbarSource, /label: "LAPORAN", href: "\/dashboard\/kejadian"/)
  assert.match(navbarSource, /<span>Menu<\/span>/)
  assert.match(incidentReportPageSource, /session\.user\.role === "viewer"/)
  assert.match(incidentReportSource, /downloadIncidentReport/)
  assert.doesNotMatch(incidentReportSource, /Fitur export akan segera tersedia/)
})
