import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { normalizeShelter, normalizeEvacuationPoint } from "../lib/entity-normalizers.ts"
import { resolveApiServerRoot } from "./helpers/api-server-root.mjs"

const FE_ROOT = resolve(import.meta.dirname, "..")
const BE_ROOT = resolveApiServerRoot()

const readFe = (p) => readFileSync(resolve(FE_ROOT, p), "utf8")
const readBe = (p) => readFileSync(resolve(BE_ROOT, p), "utf8")

test("T1: MapMarkersTrashApi wraps POST payload in { input } and MapMarkerTrash scopes selection to filteredRecords", () => {
  const api = readFe("api/MapMarkersTrashApi.ts")
  assert.match(api, /body:\s*JSON\.stringify\(\{\s*input:\s*\{\s*type,\s*ids,\s*action\s*\}\s*\}\)/)

  const trashUi = readFe("components/map-marker-trash.tsx")
  assert.match(trashUi, /const selectedRecords = filteredRecords\.filter\(/)
})

test("T2: Shelter and EvacuationPoint normalizers coerce stringified FormData booleans and numbers", () => {
  const shelter = normalizeShelter({
    id: "SHL-1",
    name: "Posko Uji",
    type: "primary",
    status: "active",
    location: { fullAddress: "Jl. Uji", district: "Dumai", latitude: "1.6667", longitude: "101.45" },
    capacity: { total: "120", occupied: "20", available: "100" },
    facilities: {
      hasWater: "false",
      hasElectricity: "true",
      hasMedical: "false",
      hasKitchen: "0",
      hasToilet: "1",
      hasGenerator: "false",
      hasRadio: "false",
    },
    contact: { coordinatorName: "Budi", phone: "08123456789" },
    createdAt: "",
    updatedAt: "",
  })
  assert.equal(shelter.facilities.hasWater, false)
  assert.equal(shelter.facilities.hasElectricity, true)
  assert.equal(shelter.facilities.hasKitchen, false)
  assert.equal(shelter.facilities.hasToilet, true)
  assert.equal(shelter.capacity.total, 120)
  assert.equal(shelter.location.latitude, 1.6667)

  const evac = normalizeEvacuationPoint({
    id: "EVP-1",
    name: "Lapangan Uji",
    type: "open_field",
    status: "operational",
    capacity: { estimatedCapacity: "300", currentOccupancy: "45" },
    location: { fullAddress: "Jl. Uji", district: "Dumai", latitude: "1.67", longitude: "101.44" },
    accessibility: {
      vehicleAccess: "true",
      wheelchairAccessible: "false",
      floodProof: "false",
      earthquakeResistant: "true",
    },
    facilities: [],
    createdAt: "",
    updatedAt: "",
  })
  assert.equal(evac.capacity.estimatedCapacity, 300)
  assert.equal(evac.capacity.currentOccupancy, 45)
  assert.equal(evac.accessibility.vehicleAccess, true)
  assert.equal(evac.accessibility.wheelchairAccessible, false)

  const model = readBe("app/Model/RapiEntityModel.php")
  assert.match(model, /protected function normalizeJsonValue/)
})

test("T3: BaseApi notifies AuthService on 401, Master ApiLogin returns 401 & checks DB, UserManagement sends memberId null", () => {
  const baseApi = readFe("api/BaseApi.ts")
  assert.match(baseApi, /export function subscribeAuthInvalidation/)
  assert.match(baseApi, /invalidateAuthToken\(\)/)

  const authService = readFe("api/AuthService.ts")
  assert.match(authService, /subscribeAuthInvalidation/)

  const master = readBe("app/Master.php")
  assert.match(master, /SELECT \* FROM users WHERE id = \? LIMIT 1/)
  assert.match(master, /Sesi login sudah kedaluwarsa/)

  const userMgmt = readFe("components/user-management.tsx")
  assert.match(userMgmt, /memberId:\s*\(trimmedMemberId \|\| null\)/)
})

test("T4: Role ownership rules enforced on CustomMarkerTypes, CustomMarkers, tagged incident children, and CustomMarkerForm", () => {
  const typeCtrl = readBe("app/Controller/CustomMarkerTypesController.php")
  assert.match(typeCtrl, /\$this->adminOnlyWrites = true;/)
  assert.match(typeCtrl, /\$this->adminOnlyDelete = true;/)

  const markerCtrl = readBe("app/Controller/CustomMarkersController.php")
  assert.match(markerCtrl, /\$this->memberScopedMutations = true;/)
  assert.match(markerCtrl, /\$this->adminOnlyDelete = true;/)

  const entityCtrl = readBe("app/Controller/RapiEntityController.php")
  assert.match(entityCtrl, /public static function memberMatchesRecord/)
  assert.match(entityCtrl, /SELECT id, createdBy, reporterMemberId, taggedMemberIds FROM incidents/)

  const form = readFe("components/custom-marker-form.tsx")
  assert.doesNotMatch(form, /step="0\.0001"/)
  assert.match(form, /step="any"/)
})

test("T5: TrackingUnitsController returns normalized units and TrackingDashboard honors selectedUnitId & WIB time", () => {
  const unitCtrl = readBe("app/Controller/TrackingUnitsController.php")
  assert.match(unitCtrl, /\$this->normalizeUnit\(\$created\)/)
  assert.match(unitCtrl, /\$this->normalizeUnit\(\$updated\)/)

  const trackingUi = readFe("components/tracking-dashboard.tsx")
  const trackingFormat = readFe("components/tracking/tracking-format.ts")
  assert.match(trackingFormat, /timeZone:\s*"Asia\/Jakarta"/)
  assert.match(trackingUi, /selectedUnit && assignedUnitIds\.has\(selectedUnit\.id\)/)
  assert.match(trackingUi, /isMutatingRef/)
})

test("T6: /tentang is public, Navbar matches nested routes, and System Logs includes Security tipe filter", () => {
  const guard = readFe("components/auth-guard.tsx")
  const proxy = readFe("proxy.ts")
  assert.match(guard, /PUBLIC_ROUTES = \["\/", "\/login", "\/tentang"\]/)
  assert.match(proxy, /PUBLIC_ROUTES = \["\/", "\/login", "\/tentang"\]/)

  const nav = readFe("components/navbar.tsx")
  assert.match(nav, /pathname\.startsWith\(`\$\{href\}\/`\)/)

  const configs = readFe("components/entity-management-configs.tsx")
  assert.match(configs, /\{\s*value:\s*"Security",\s*label:\s*"Security"\s*\}/)
})
