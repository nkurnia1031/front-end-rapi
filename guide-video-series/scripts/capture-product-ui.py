"""Capture current RAPI screens using synthetic, API-shaped local fixtures only."""

from __future__ import annotations

import json
import argparse
import os
import re
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright


APP_ROOT = Path(__file__).resolve().parents[2]
PROJECT_ROOT = APP_ROOT / "guide-video-series"
BASE_URL = os.environ.get("RAPIGIS_BASE_URL", "http://127.0.0.1:3000").rstrip("/")
VIEWPORT = {"width": 1920, "height": 900}
NOW = "2026-12-08T10:15:00.000Z"

ADMIN = {
    "id": "guide-admin",
    "email": "admin-panduan@example.invalid",
    "role": "admin",
    "name": "Admin Panduan",
    "displayLabel": "Admin Panduan",
    "isActive": True,
    "createdAt": NOW,
    "updatedAt": NOW,
}
MEMBER = {
    "id": "guide-member",
    "email": "anggota-panduan@example.invalid",
    "role": "member",
    "name": "Rizky Pratama",
    "displayLabel": "Rizky Pratama",
    "memberId": "member-demo-01",
    "isActive": True,
    "createdAt": NOW,
    "updatedAt": NOW,
}
INCIDENT = {
    "id": "d8f6a149-48cc-4d29-b871-0f62f8f91a20",
    "title": "Banjir di Kelurahan Bukit Datuk",
    "category": "flood",
    "description": "Genangan mulai memasuki jalan utama. Warga membutuhkan bantuan evakuasi.",
    "location": {
        "province": "Riau", "city": "Dumai", "district": "Dumai Selatan",
        "fullAddress": "Jalan Bukit Datuk, Dumai", "latitude": 1.67, "longitude": 101.45,
    },
    "dateOccurred": "2026-12-08T09:20:00.000Z",
    "status": "verified",
    "severityLevel": "medium",
    "victimsSummary": {"totalAffected": 18, "totalEvacuated": 4, "totalInjured": 0, "totalDeceased": 0},
    "reporterCallsign": "JZ04ABC", "reporterName": "Rizky Pratama",
    "reporterManualName": "Rizky Pratama", "reporterManualCallsign": "JZ04ABC",
    "createdAt": "2026-12-08T09:30:00.000Z", "updatedAt": NOW,
    "createdBy": MEMBER["id"], "createdRole": "member",
    "conditionUpdates": [{"id": "condition-demo", "status": "verified", "occurredAt": NOW, "updatedBy": "Admin Panduan", "notes": "Lokasi dan dampak sudah ditinjau."}],
}
LOCATION = {"province": "Riau", "city": "Dumai", "district": "Dumai Selatan", "fullAddress": "Jalan Bukit Datuk, Dumai", "latitude": 1.67, "longitude": 101.45}
SHELTER = {
    "id": "shelter-demo-01", "name": "Posko Bukit Datuk", "type": "primary", "description": "Posko evakuasi sementara.",
    "location": LOCATION, "status": "active", "capacity": {"total": 250, "occupied": 74, "available": 176},
    "facilities": {"hasWater": True, "hasElectricity": True, "hasMedical": True, "hasKitchen": True, "hasToilet": True, "hasGenerator": False, "hasRadio": True},
    "contact": {"coordinatorName": "Dewi Lestari", "coordinatorCallsign": "JZ04DEF", "phone": "081234567890"},
    "createdAt": NOW, "updatedAt": NOW,
}
EVACUATION_POINT = {
    "id": "evacuation-demo-01", "name": "Aula Kelurahan Bukit Datuk", "type": "permanent", "description": "Titik kumpul dengan akses kendaraan.",
    "location": {**LOCATION, "fullAddress": "Jalan Bukit Datuk No. 10, Dumai"}, "status": "operational",
    "capacity": {"estimatedCapacity": 500, "currentOccupancy": 92},
    "accessibility": {"vehicleAccess": True, "wheelchairAccessible": True, "floodProof": True, "earthquakeResistant": True},
    "assembly": True, "facilities": ["toilet", "air_bersih", "akses_kendaraan"],
    "contactPerson": "Dewi Lestari", "contactCallsign": "JZ04DEF", "contactPhone": "081234567890",
    "createdAt": NOW, "updatedAt": NOW,
}
MARKER_TYPE = {
    "id": "marker-type-demo", "name": "Titik Distribusi Bantuan", "description": "Lokasi layanan bantuan lapangan.",
    "iconType": "emoji", "icon": "📦", "color": "#0f766e", "markerShape": "teardrop",
    "attributes": [{"key": "jam_layanan", "label": "Jam layanan", "type": "text", "required": False}],
    "isActive": True, "createdBy": ADMIN["id"], "createdAt": NOW, "updatedAt": NOW,
}
CUSTOM_MARKER = {
    "id": "custom-marker-demo", "markerTypeId": MARKER_TYPE["id"], "title": "Distribusi Bantuan Bukit Datuk",
    "location": LOCATION, "description": "Pembagian air bersih dan paket kebutuhan.",
    "attributeValues": {"jam_layanan": "08.00–17.00"}, "status": "active", "createdBy": ADMIN["id"], "updatedBy": ADMIN["id"],
    "createdAt": NOW, "updatedAt": NOW,
}
MEMBER_USER = {
    "id": "user-member-demo", "email": "rizky.pratama@example.invalid", "name": "Rizky Pratama", "displayLabel": "Rizky Pratama",
    "role": "member", "memberId": "member-demo-01", "isActive": True, "password": "", "createdAt": NOW, "updatedAt": NOW,
}
SYSTEM_LOG = {
    "idLog": 324, "tipe": "Normal", "entitas": "incidents", "aksi": "Memperbarui Status Kejadian",
    "tambahan": json.dumps({"title": INCIDENT["title"], "status": "verified"}, ensure_ascii=False),
    "idAnggota": ADMIN["id"], "created_at": NOW,
}
UNIT = {
    "id": "unit-demo-01", "code": "RESCUE-01", "name": "Unit Evakuasi Dumai Selatan", "type": "rescue",
    "status": "available", "configuredStatus": "available", "isActive": True, "isOnline": True,
    "lastSeenAt": NOW, "rosterCount": 1, "createdAt": NOW, "updatedAt": NOW,
    "latestPosition": {"latitude": 1.67, "longitude": 101.45, "accuracyM": 8, "capturedAt": NOW, "receivedAt": NOW, "source": "browser_geolocation"},
}
ASSIGNMENT = {
    "id": "assignment-demo-01", "unitId": UNIT["id"], "userId": MEMBER["id"], "userLabel": MEMBER["displayLabel"],
    "assignmentRole": "Koordinator lapangan", "isActive": True, "startsAt": NOW, "createdAt": NOW, "updatedAt": NOW,
}
POSITION = {
    "id": "position-demo-01", "unitId": UNIT["id"], "trackerUserId": MEMBER["id"], "sessionId": "session-demo-01",
    "latitude": 1.67, "longitude": 101.45, "accuracyM": 8, "capturedAt": NOW, "receivedAt": NOW, "source": "browser_geolocation",
}
DISPATCH = {
    "id": "dispatch-demo-01", "incidentId": INCIDENT["id"], "unitId": UNIT["id"], "unitCode": UNIT["code"], "unitName": UNIT["name"],
    "incidentTitle": INCIDENT["title"], "status": "acknowledged", "distanceM": 1800, "etaSeconds": 420,
    "routeProvider": "osrm", "notes": "Prioritaskan akses dari Jalan Bukit Datuk.", "requestedBy": ADMIN["id"],
    "requestedAt": NOW, "acknowledgedAt": NOW, "createdAt": NOW, "updatedAt": NOW,
}
SOS = {
    "id": "sos-demo-01", "unitId": UNIT["id"], "unitCode": UNIT["code"], "unitName": UNIT["name"], "userId": MEMBER["id"],
    "latitude": 1.67, "longitude": 101.45, "accuracyM": 8, "status": "acknowledged", "triggeredAt": NOW,
    "acknowledgedBy": ADMIN["id"], "acknowledgedAt": NOW, "note": "Akses jalan tertutup genangan.", "createdAt": NOW, "updatedAt": NOW,
}

ROWS = {
    "incidents": [INCIDENT], "activitylogs": [{"id": "activity-demo", "incidentId": INCIDENT["id"], "type": "status", "title": "Status diverifikasi", "description": "Laporan sudah ditinjau admin.", "createdBy": ADMIN["id"], "createdAt": NOW}],
    "victims": [], "needs": [], "photos": [], "needdistributionhistory": [], "shelters": [SHELTER],
    "evacuationpoints": [EVACUATION_POINT], "custommarkers": [CUSTOM_MARKER], "custommarkertypes": [MARKER_TYPE],
    "users": [ADMIN, MEMBER_USER], "logs": [SYSTEM_LOG], "trackingunits": [UNIT],
    "trackingassignments": [ASSIGNMENT], "trackingpositions": [POSITION], "trackingdispatches": [DISPATCH], "trackingsos": [SOS],
}

SCENES = {
    "report-incident": [("/dashboard/incidents", "Buat Kejadian"), ("/dashboard/incidents", "Informasi kejadian"), ("/dashboard/incidents", "Lokasi")],
    "manage-incident": [("/dashboard/incidents", INCIDENT["title"]), (f"/dashboard/incidents/{INCIDENT['id']}", "Status kejadian")],
    "member-tracking": [("/dashboard/tracking", "Emergency Live Tracking"), ("/dashboard/tracking", "Mulai tracking")],
    "operator-tracking": [("/dashboard/tracking", "Emergency Live Tracking"), ("/dashboard/tracking", "Manajemen unit dan operasi")],
    "map-resources": [("/dashboard/shelters", "Posko"), ("/dashboard/shelters", "Nama Posko"), ("/dashboard/evacuation-points", "Titik Evakuasi"), ("/dashboard/evacuation-points", "Nama Titik")],
    "custom-markers": [("/custom-marker", "Kelola jenis marker"), ("/custom-marker", "Kelola marker"), ("/custom-marker", "Kecamatan")],
    "members-access": [("/dashboard/anggota", "Pengelolaan User"), ("/dashboard/anggota", "Tambah User")],
    "logs-reports": [("/dashboard/logs", "Log Sistem"), ("/dashboard/kejadian", "Export Excel")],
}


def envelope(rows: list[dict]) -> dict:
    return {"status": True, "data": {"fields": [], "data": rows, "meta": {"page": 1, "limit": 10, "total": len(rows), "totalPages": 1}, "filter": [], "primary": "id", "request": {}, "tambahan": {}}}


def install_routes(page) -> list[str]:
    non_local_api_requests: list[str] = []
    cors = {"access-control-allow-origin": BASE_URL, "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS", "access-control-allow-headers": "authorization,content-type", "access-control-allow-credentials": "true"}

    def handle(route):
        request = route.request
        parsed = urlparse(request.url)
        path = parsed.path
        lower_path = path.lower()
        if request.method == "OPTIONS":
            route.fulfill(status=204, headers=cors, body="")
            return
        if "tile.openstreetmap.org" in parsed.netloc:
            route.continue_()
            return
        if "server.arcgisonline.com" in parsed.netloc:
            route.abort()
            return
        if path.endswith("/ApiLogin"):
            role_user = page.context._guide_user
            route.fulfill(status=200, content_type="application/json", headers=cors, body=json.dumps({"status": True, "data": {"token": "guide-demo-token", "user": role_user}}))
            return
        if "/api/bff/" in lower_path:
            key = path.rstrip("/").split("/")[-1].lower()
            if parsed.netloc and parsed.hostname not in {"localhost", "127.0.0.1"}:
                non_local_api_requests.append(request.url)
            if key == "trackinglive":
                payload = {"status": True, "data": {"units": [UNIT], "dispatches": [DISPATCH], "sosAlerts": [SOS], "serverTime": NOW, "pollIntervalMs": 10000, "offlineAfterMs": 60000}}
            else:
                payload = envelope(ROWS.get(key, []))
            route.fulfill(status=200, content_type="application/json", headers=cors, body=json.dumps(payload, ensure_ascii=False))
            return
        if "api-server" in lower_path or any(term in path for term in ("-Api", "-CRUD", "Tracking")):
            if parsed.hostname not in {"localhost", "127.0.0.1"}:
                non_local_api_requests.append(request.url)
            route.fulfill(status=200, content_type="application/json", headers=cors, body=json.dumps({"status": True, "data": {"msg": "Data demo tersimpan.", "data": {}}}))
            return
        if parsed.hostname not in {None, "localhost", "127.0.0.1"}:
            route.abort()
            return
        route.continue_()

    page.route("**/*", handle)
    return non_local_api_requests


def role_script(user: dict) -> str:
    return "localStorage.setItem('rapi.jwt', 'guide-demo-token'); localStorage.setItem('rapi.auth.session', " + json.dumps(json.dumps({"user": user})) + ");"


def find_target(page, label: str):
    if label == "Buat Kejadian":
        return page.get_by_role("button", name=re.compile("Buat Kejadian|Buat"))
    if label == "Tambah Posko":
        return page.get_by_role("button", name=re.compile("Tambah Posko|Tambah"))
    if label == "Tambah Titik Evakuasi":
        return page.get_by_role("button", name=re.compile("Tambah Titik Evakuasi|Tambah"))
    if label == "Tambah marker":
        return page.get_by_role("button", name=re.compile("Tambah marker|Tambah"))
    if label == "Tambah User":
        return page.get_by_role("button", name=re.compile("Tambah User|Tambah"))
    if label == "Export Excel":
        return page.get_by_role("button", name="Export Excel")
    if label == "Kelola jenis marker":
        return page.get_by_role("tab", name="Jenis marker", exact=True)
    if label == "Kelola marker":
        return page.get_by_role("tab", name="Marker", exact=True)
    if label == "Rizky Pratama":
        return page.get_by_text("Rizky Pratama", exact=False).first
    if label == INCIDENT["title"]:
        return page.get_by_text(INCIDENT["title"], exact=True).first
    if label == "Status kejadian":
        return page.get_by_text("Terverifikasi", exact=False).first
    if label == "Emergency Live Tracking":
        return page.get_by_role("heading", name="Emergency Live Tracking", exact=True)
    if label == "Mulai tracking":
        return page.get_by_role("button", name="Mulai tracking", exact=True)
    if label == "Manajemen unit dan operasi":
        return page.get_by_role("heading", name=label, exact=True)
    if label == "Kecamatan":
        return page.get_by_placeholder("Contoh: Dumai Barat").first
    return page.get_by_text(label, exact=False).first


def capture(guide_filter: str | None = None) -> None:
    capture_root = PROJECT_ROOT / "screenshots"
    capture_root.mkdir(parents=True, exist_ok=True)
    manifest = {}
    with sync_playwright() as playwright:
        browser_path = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE", "/snap/bin/chromium")
        browser = playwright.chromium.launch(headless=True, executable_path=browser_path, args=["--no-sandbox"])
        for guide_id, scene_list in SCENES.items():
            if guide_filter and guide_id != guide_filter:
                continue
            manifest[guide_id] = []
            for index, (path, target_label) in enumerate(scene_list, start=1):
                user = MEMBER if guide_id == "member-tracking" else ADMIN
                context = browser.new_context(viewport=VIEWPORT, device_scale_factor=1, reduced_motion="reduce")
                context._guide_user = user
                context.add_init_script(role_script(user))
                page = context.new_page()
                page.set_default_timeout(6000)
                page.set_default_navigation_timeout(30000)
                page_errors = []
                page.on("pageerror", lambda error: page_errors.append(str(error)))
                api_requests = install_routes(page)
                page.goto(f"{BASE_URL}{path}", wait_until="domcontentloaded")
                page.locator("body").wait_for(timeout=15000)
                page.wait_for_timeout(2200 if guide_id in {"member-tracking", "operator-tracking"} else 1200)

                # Show the actual workflow state where the target is a primary action.
                if guide_id == "report-incident" and index in {2, 3}:
                    action = find_target(page, target_label)
                    create_action = page.get_by_role("button", name=re.compile("Buat Kejadian|Buat"))
                    if create_action.count():
                        create_action.first.click()
                        page.wait_for_timeout(450)
                    if index == 3:
                        try:
                            page.get_by_text("Lokasi", exact=True).first.scroll_into_view_if_needed(timeout=2500)
                        except Exception:
                            pass
                elif guide_id == "map-resources" and index in {2, 4}:
                    create_text = "Tambah Posko" if index == 2 else "Tambah Titik Evakuasi"
                    create_action = page.get_by_role("button", name=re.compile(create_text + "|Tambah"))
                    if create_action.count():
                        create_action.first.click()
                        page.wait_for_timeout(450)
                elif guide_id == "custom-markers" and index == 2:
                    page.get_by_role("tab", name="Marker", exact=True).click()
                    page.wait_for_timeout(500)
                elif guide_id == "custom-markers" and index == 3:
                    page.get_by_role("tab", name="Marker", exact=True).click()
                    page.wait_for_timeout(350)
                    create_action = page.get_by_role("button", name="Tambah marker")
                    if create_action.count():
                        create_action.click()
                        page.wait_for_timeout(450)
                elif guide_id == "members-access" and index == 2:
                    create_action = page.get_by_role("button", name=re.compile("Tambah User|Tambah"))
                    if create_action.count():
                        create_action.first.click()
                        page.wait_for_timeout(450)
                elif guide_id == "member-tracking" and index == 2:
                    try:
                        page.get_by_role("button", name="Mulai tracking").scroll_into_view_if_needed(timeout=2500)
                    except Exception:
                        pass
                elif guide_id == "operator-tracking" and index == 2:
                    try:
                        page.get_by_text("Manajemen unit dan operasi", exact=True).scroll_into_view_if_needed(timeout=2500)
                    except Exception:
                        pass

                target = find_target(page, target_label)
                if target.count():
                    try:
                        target.first.scroll_into_view_if_needed(timeout=2500)
                    except Exception:
                        pass
                    box = target.first.bounding_box()
                else:
                    box = None

                screenshot_path = capture_root / guide_id / f"scene-{index:02d}.png"
                screenshot_path.parent.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(screenshot_path), animations="disabled")
                manifest[guide_id].append({
                    "path": str(screenshot_path.relative_to(PROJECT_ROOT)),
                    "route": path,
                    "target": target_label,
                    "targetBox": box,
                    "pageTitle": page.title(),
                    "pageErrors": page_errors,
                    "nonLocalApiRequests": api_requests,
                })
                context.close()
        browser.close()
    manifest_path = PROJECT_ROOT / "capture-manifest.json"
    if guide_filter and manifest_path.exists():
        previous = json.loads(manifest_path.read_text(encoding="utf-8"))
        previous.update(manifest)
        manifest = previous
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({key: len(value) for key, value in manifest.items()}, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--guide", choices=SCENES, help="Capture just one guide's screens.")
    capture(parser.parse_args().guide)
