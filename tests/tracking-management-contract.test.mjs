import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { resolveApiServerRoot } from "./helpers/api-server-root.mjs"

const root = path.resolve(import.meta.dirname, "..")
const apiRoot = resolveApiServerRoot()

const unitsController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingUnitsController.php"), "utf8")
const assignmentsController = fs.readFileSync(path.join(apiRoot, "app", "Controller", "TrackingAssignmentsController.php"), "utf8")
const trackingApi = fs.readFileSync(path.join(root, "api", "TrackingApi.ts"), "utf8")
const entities = fs.readFileSync(path.join(root, "types", "entities.ts"), "utf8")
const dashboard = fs.readFileSync(path.join(root, "components", "tracking-dashboard.tsx"), "utf8")
const unitTab = fs.readFileSync(path.join(root, "components", "tracking", "unit-management-tab.tsx"), "utf8")
const unitModal = fs.readFileSync(path.join(root, "components", "tracking", "unit-form-modal.tsx"), "utf8")
const rosterTab = fs.readFileSync(path.join(root, "components", "tracking", "roster-management-tab.tsx"), "utf8")
const personnelModal = fs.readFileSync(path.join(root, "components", "tracking", "personnel-create-modal.tsx"), "utf8")
const dispatchTab = fs.readFileSync(path.join(root, "components", "tracking", "dispatch-sos-tab.tsx"), "utf8")
const confirmDialog = fs.readFileSync(path.join(root, "components", "tracking", "confirm-dialog.tsx"), "utf8")

test("backend TrackingUnitsController supports includeInactive listing and safe permanent delete", () => {
  assert.match(unitsController, /includeInactive/)
  assert.match(unitsController, /private function deletePermanently/)
  assert.match(unitsController, /Arsipkan unit terlebih dahulu sebelum menghapus secara permanen/)
  assert.match(unitsController, /tracking_sessions WHERE unitId = \? AND status = \?/)
  assert.match(unitsController, /tracking_dispatches WHERE unitId = \? AND status IN/)
  assert.match(unitsController, /tracking_sos_alerts WHERE unitId = \? AND status IN/)
  assert.match(unitsController, /tracking_unit_assignments WHERE unitId = \? AND isActive = 1/)
  assert.doesNotMatch(unitsController, /NOW\(\)/)
})

test("backend TrackingAssignmentsController enriches metadata and supports atomic unitId reassignment", () => {
  assert.match(assignmentsController, /tu\.code AS unitCode/)
  assert.match(assignmentsController, /tu\.name AS unitName/)
  assert.match(assignmentsController, /u\.email AS userEmail/)
  assert.match(assignmentsController, /property_exists\(\$input, 'unitId'\)/)
  assert.match(assignmentsController, /Unit tujuan aktif tidak ditemukan/)
  assert.doesNotMatch(assignmentsController, /NOW\(\)/)
})

test("frontend TrackingApi and entities expose unit lifecycle, nearest lookup, and role presets", () => {
  assert.match(trackingApi, /export async function reactivateTrackingUnit/)
  assert.match(trackingApi, /export async function deleteTrackingUnitPermanently/)
  assert.match(trackingApi, /export async function getNearestTrackingUnits/)
  assert.match(trackingApi, /"TrackingNearest"/)
  assert.match(entities, /export const TRACKING_ASSIGNMENT_ROLE_PRESETS/)
  assert.match(entities, /export interface TrackingNearestUnit/)
})

test("TrackingDashboard implements 4-tab workspace and replaces window.confirm with ConfirmDialog", () => {
  assert.match(dashboard, /type TrackingTab = "live" \| "units" \| "roster" \| "dispatch"/)
  assert.match(dashboard, /Peta Live/)
  assert.match(dashboard, /Kelola Unit/)
  assert.match(dashboard, /Roster & Personel/)
  assert.match(dashboard, /Dispatch & SOS/)
  assert.match(dashboard, /<ConfirmDialog/)
  assert.match(confirmDialog, /role="dialog"/)
  for (const source of [dashboard, unitTab, unitModal, rosterTab, personnelModal, dispatchTab]) {
    assert.doesNotMatch(source, /window\.confirm\(/)
  }
})

test("UnitManagementTab and UnitFormModal wire full unit CRUD including description and permanent delete", () => {
  assert.match(unitTab, /Tambah Unit/)
  assert.match(unitTab, /Edit/)
  assert.match(unitTab, /Arsipkan/)
  assert.match(unitTab, /Aktifkan/)
  assert.match(unitTab, /Hapus Permanen/)
  assert.match(unitModal, /Deskripsi \/ Spesifikasi Unit/)
  assert.match(dashboard, /getTrackingUnits\(\{ includeInactive: true \}\)/)
  assert.match(dashboard, /updateTrackingUnit\(/)
  assert.match(dashboard, /archiveTrackingUnit\(/)
  assert.match(dashboard, /reactivateTrackingUnit\(/)
  assert.match(dashboard, /deleteTrackingUnitPermanently\(/)
})

test("RosterManagementTab and PersonnelCreateModal wire edit role, move unit, remove, standby list, and quick personnel creation", () => {
  assert.match(rosterTab, /Penugasan Aktif/)
  assert.match(rosterTab, /Personel Standby/)
  assert.match(rosterTab, /Ubah \/ Pindah/)
  assert.match(rosterTab, /Plot ke Unit/)
  assert.match(rosterTab, /Tambah Personel Baru/)
  assert.match(rosterTab, /TRACKING_ASSIGNMENT_ROLE_PRESETS/)
  assert.match(personnelModal, /TRACKING_ASSIGNMENT_ROLE_PRESETS/)
  assert.match(dashboard, /updateTrackingAssignment\(/)
  assert.match(dashboard, /removeTrackingAssignment\(/)
  assert.match(dashboard, /getUserService\(\)\.createUser\(/)
})

test("DispatchSosTab loads nearest unit recommendations automatically", () => {
  assert.match(dispatchTab, /getNearestTrackingUnits\(\{ incidentId \}\)/)
  assert.match(dispatchTab, /Rekomendasi Unit Terdekat/)
  assert.match(dispatchTab, /Akui SOS/)
  assert.match(dispatchTab, /Selesaikan/)
})
