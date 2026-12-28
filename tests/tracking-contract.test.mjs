import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { resolveApiServerRoot } from "./helpers/api-server-root.mjs"

const root = path.resolve(import.meta.dirname, "..")
const entities = fs.readFileSync(path.join(root, "types", "entities.ts"), "utf8")
const config = fs.readFileSync(path.join(root, "lib", "tracking-config.ts"), "utf8")
const env = fs.readFileSync(path.join(root, ".env.example"), "utf8")
const apiRoot = resolveApiServerRoot()
const apiEnv = fs.readFileSync(path.join(apiRoot, ".env.example"), "utf8")
const routes = fs.readFileSync(path.join(apiRoot, "Link.php"), "utf8")
const migration = fs.readFileSync(path.join(apiRoot, "sql", "2026_09_03_tracking_mvp.sql"), "utf8")
const apiEnvPhp = fs.readFileSync(path.join(apiRoot, "env.php"), "utf8")
const trackingSupport = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingSupport.php"), "utf8")
const trackingAssignmentController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingAssignmentsController.php"), "utf8")
const trackingSessionController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingSessionController.php"), "utf8")
const trackingUnitStatusController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingUnitStatusController.php"), "utf8")
const trackingUnitsController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingUnitsController.php"), "utf8")
const incidentReportsController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "IncidentReportsController.php"), "utf8")
const rapiEntityModel = fs.readFileSync(path.join(apiRoot, "app", "Model", "RapiEntityModel.php"), "utf8")
const cleanupScript = fs.readFileSync(path.join(apiRoot, "scripts", "cleanup-tracking.php"), "utf8")
const positionController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingPositionController.php"), "utf8")
const liveController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingLiveController.php"), "utf8")
const dispatchController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingDispatchController.php"), "utf8")
const trackingUi = fs.readFileSync(path.join(root, "components", "tracking-dashboard.tsx"), "utf8")
const dashboardPage = fs.readFileSync(path.join(root, "app", "dashboard", "page.tsx"), "utf8")

test("tracking contract declares canonical status and types", () => {
  for (const value of ["available", "dispatched", "responding", "on_scene", "returning", "offline"]) {
    assert.match(entities, new RegExp(`\\b${value}\\b`))
  }
  for (const value of ["fire_truck", "fire_personnel", "ambulance", "sar", "rapi"]) {
    assert.match(entities, new RegExp(`\\b${value}\\b`))
  }
})

test("tracking is opt-in and polls at the locked interval", () => {
  assert.match(env, /NEXT_PUBLIC_TRACKING_ENABLED=false/)
  assert.match(config, /TRACKING_POLL_INTERVAL_MS = 10_000/)
  assert.match(config, /TRACKING_OFFLINE_AFTER_MS = 30_000/)
})

test("tracking backend routes and additive tables are present", () => {
  for (const resource of ["TrackingUnits", "TrackingAssignments"]) {
    assert.match(routes, new RegExp("'" + resource + "'"))
  }
  assert.match(routes, /\$route\["\{\$name\}-Api"\]/)
  for (const route of ["TrackingPositions-Api", "TrackingNearest-Api", "TrackingLive-Api", "TrackingDispatches-Api", "TrackingSos-Api", "TrackingUnitStatus-CRUD"]) {
    assert.match(routes, new RegExp(route))
  }
  for (const table of ["tracking_units", "tracking_unit_assignments", "tracking_positions", "tracking_sessions", "tracking_dispatches", "tracking_sos_alerts"]) {
    assert.match(migration, new RegExp("CREATE TABLE IF NOT EXISTS `" + table + "`"))
  }
  assert.match(positionController, /tracking_sessions WHERE id = \? AND status = \?/)
  assert.match(positionController, /tracking_positions.*idempotencyKey/)
  assert.match(positionController, /concurrent retry/i)
  assert.match(liveController, /'note' => \$row->note/)
})

test("tracking lifecycle uses PHP Jakarta time as the single clock", () => {
  assert.match(apiEnvPhp, /define\('APP_TIMEZONE',\s*'Asia\/Jakarta'\)/)
  assert.match(apiEnvPhp, /date_default_timezone_set\(APP_TIMEZONE\)/)
  assert.match(trackingSupport, /date_default_timezone_set\(self::timezoneName\(\)\)/)
  for (const controller of [trackingAssignmentController, trackingSessionController, trackingUnitStatusController, trackingUnitsController, liveController]) {
    assert.doesNotMatch(controller, /NOW\(\)/)
    assert.match(controller, /TrackingSupport::now\(\)/)
  }
  for (const source of [incidentReportsController, rapiEntityModel, trackingSupport]) {
    assert.doesNotMatch(source, /gmdate\(/)
  }
  assert.match(cleanupScript, /new DateTimeZone\(APP_TIMEZONE\)/)
  assert.doesNotMatch(cleanupScript, /new DateTimeZone\(['"]Asia\/Jakarta['"]\)/)
})

test("tracking live snapshot and UI preserve the MVP boundaries", () => {
  assert.match(liveController, /pollIntervalMs.*10000/)
  assert.match(liveController, /sosAlerts/)
  assert.match(trackingUi, /setInterval\(\(\) => void refreshLive\(true\), 10000\)/)
  assert.match(dashboardPage, /marker terakhir tetap dipertahankan/i)
  assert.match(trackingUi, /navigator\.geolocation\.watchPosition/)
  assert.match(trackingUi, /triggerTrackingSos\(trackingSession\.id/)
})

test("tracking routing uses the HeiGIT OpenRouteService contract", () => {
  assert.match(apiEnv, /TRACKING_ROUTING_URL\s*=\s*['"]https:\/\/api\.heigit\.org\/openrouteservice\/v2\/directions['"]/) 
  assert.match(apiEnv, /TRACKING_ROUTING_API_KEY\s*=\s*['"]['"]/) 
  assert.match(dispatchController, /api\.heigit\.org\/openrouteservice\/v2\/directions/)
  assert.match(dispatchController, /TRACKING_ROUTING_API_KEY/)
  assert.match(dispatchController, /'Authorization: ' \. \$apiKey/)
  assert.match(dispatchController, /'coordinates'\s*=>/)
  assert.match(dispatchController, /\/json/)
  assert.match(dispatchController, /'provider' => 'heigit'/)
  assert.doesNotMatch(dispatchController, /'provider'\s*=>\s*'osrm'/i)
})
