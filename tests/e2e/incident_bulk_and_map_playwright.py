"""Headless Playwright acceptance for incident bulk status, trash delete, and completed map filter.

Run with: python3 tests/e2e/incident_bulk_and_map_playwright.py
The front-end must already be available at RAPIGIS_BASE_URL (default localhost:3000).
"""

import json
import os
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright
from playwright_helpers import launch_headless_chromium


BASE_URL = os.environ.get("RAPIGIS_BASE_URL", "http://localhost:3000").rstrip("/")
NOW = "2026-12-10T10:44:00.000Z"

ADMIN_USER = {
    "id": "admin-1",
    "email": "admin@example.test",
    "role": "admin",
    "name": "Administrator",
    "isActive": True,
}

INIT_SCRIPT = f"""
if (location.origin !== "null") {{
  localStorage.setItem("rapi.jwt", "playwright-admin-token");
  localStorage.setItem("rapi.auth.session", {json.dumps(json.dumps({"user": ADMIN_USER}))});
}}
"""


def make_incidents():
    return [
        {
            "id": "INC-ACTIVE-1",
            "title": "Banjir Aktif Dumai",
            "category": "flood",
            "status": "on_progress",
            "severityLevel": "high",
            "description": "Genangan masih ditangani.",
            "dateOccurred": NOW,
            "location": {
                "fullAddress": "Jl. Sudirman Dumai",
                "province": "Riau",
                "city": "Kota Dumai",
                "district": "Dumai Kota",
                "latitude": 1.6667,
                "longitude": 101.45,
            },
            "victimsSummary": {"totalAffected": 15, "totalInjured": 0, "totalMissing": 0, "totalDeceased": 0, "totalEvacuated": 5},
            "createdAt": NOW,
            "updatedAt": NOW,
        },
        {
            "id": "INC-DONE-1",
            "title": "Pohon Tumbang Selesai",
            "category": "other",
            "status": "completed",
            "severityLevel": "low",
            "description": "Sudah dibersihkan petugas.",
            "dateOccurred": NOW,
            "location": {
                "fullAddress": "Jl. Sukajadi Dumai",
                "province": "Riau",
                "city": "Kota Dumai",
                "district": "Dumai Timur",
                "latitude": 1.672,
                "longitude": 101.458,
            },
            "victimsSummary": {"totalAffected": 0, "totalInjured": 0, "totalMissing": 0, "totalDeceased": 0, "totalEvacuated": 0},
            "createdAt": NOW,
            "updatedAt": NOW,
        },
    ]


def test_bulk_status_and_trash_and_completed_map_filter(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    context.add_init_script(INIT_SCRIPT)
    page = context.new_page()
    page.route("https://tile.openstreetmap.org/**", lambda route: route.abort())
    page.route("https://server.arcgisonline.com/**", lambda route: route.abort())

    incidents = make_incidents()
    recorded_bulk_status = []
    recorded_trash = []
    client_errors = []
    page.on("pageerror", lambda err: client_errors.append(str(err)))
    page.on("dialog", lambda dialog: dialog.accept())

    def fulfill(route, payload):
        route.fulfill(status=200, content_type="application/json", body=json.dumps(payload))

    def parse_post_payload(raw_body):
        if not raw_body:
            return {}
        try:
            return json.loads(raw_body)
        except Exception:
            pass
        fields = {}
        for part in raw_body.split("Content-Disposition: form-data; ")[1:]:
            if 'name="' not in part or "\r\n\r\n" not in part:
                continue
            header, rest = part.split("\r\n\r\n", 1)
            name = header.split('name="', 1)[1].split('"', 1)[0]
            value = rest.split("\r\n--", 1)[0]
            parts = [segment.rstrip("]") for segment in name.split("[")]
            cursor = fields
            for index, segment in enumerate(parts[:-1]):
                next_segment = parts[index + 1]
                is_list_next = next_segment == "" or next_segment.isdigit()
                if segment not in cursor:
                    cursor[segment] = [] if is_list_next else {}
                cursor = cursor[segment]
            last = parts[-1]
            if isinstance(cursor, list):
                cursor.append(value)
            else:
                cursor[last] = value
        return fields

    def handle_api(route):
        req = route.request
        path = urlparse(req.url).path
        if path.endswith("/ApiLogin") and req.method == "GET":
            fulfill(route, {"status": True, "data": {"token": "playwright-admin-token", "user": ADMIN_USER}})
        elif path.endswith("/Incidents") or path.endswith("/Incidents-Api"):
            fulfill(
                route,
                {
                    "status": True,
                    "data": {
                        "data": incidents,
                        "meta": {"page": 1, "limit": 20, "total": len(incidents), "totalPages": 1},
                    },
                },
            )
        elif path.endswith("/IncidentStatus-Bulk") and req.method == "POST":
            body = parse_post_payload(req.post_data or "")
            payload = body.get("input") if isinstance(body.get("input"), dict) else body
            recorded_bulk_status.append(payload)
            target_ids = set(payload.get("ids") or [])
            new_status = payload.get("status")
            for item in incidents:
                if item["id"] in target_ids and new_status:
                    item["status"] = new_status
            fulfill(route, {"status": True, "data": {"msg": "ok", "affected": len(target_ids)}})
        elif path.endswith("/MapMarkersTrash-CRUD") and req.method == "POST":
            body = parse_post_payload(req.post_data or "")
            payload = body.get("input") if isinstance(body.get("input"), dict) else body
            recorded_trash.append(payload)
            target_ids = set(payload.get("ids") or [])
            incidents[:] = [item for item in incidents if item["id"] not in target_ids]
            fulfill(route, {"status": True, "data": {"msg": "ok", "affected": len(target_ids)}})
        elif any(path.endswith(suffix) for suffix in (
            "/Shelters", "/Shelters-Api",
            "/EvacuationPoints", "/EvacuationPoints-Api",
            "/CustomMarkers", "/CustomMarkers-Api",
            "/CustomMarkerTypes", "/CustomMarkerTypes-Api",
        )):
            fulfill(route, {"status": True, "data": {"data": []}})
        elif path.endswith("/TrackingLive"):
            fulfill(route, {"status": True, "data": {"units": [], "dispatches": [], "sosAlerts": [], "serverTime": NOW}})
        else:
            route.continue_()

    page.route("**/api/bff/**", handle_api)
    page.route("**/2026/rapi/api-server/**", handle_api)

    try:
        # 1. Verify /dashboard hides completed incidents by default and reveals them via toggle
        page.goto(f"{BASE_URL}/dashboard", wait_until="domcontentloaded")
        expect(page.get_by_text("Banjir Aktif Dumai", exact=False).first).to_be_visible(timeout=20_000)
        expect(page.get_by_text("Pohon Tumbang Selesai", exact=False)).to_have_count(0)

        toggle = page.get_by_role("switch", name="Tampilkan selesai (1)")
        expect(toggle).to_be_visible()
        expect(toggle).to_have_attribute("aria-checked", "false")

        toggle.click()
        expect(toggle).to_have_attribute("aria-checked", "true")
        expect(page.get_by_text("Pohon Tumbang Selesai", exact=False).first).to_be_visible()

        # 2. Verify /dashboard/incidents Select All + Bulk Status Update + Single Delete to Sampah Marker
        page.goto(f"{BASE_URL}/dashboard/incidents", wait_until="domcontentloaded")
        expect(page.get_by_role("heading", name="Kejadian")).to_be_visible(timeout=20_000)
        table = page.get_by_role("table")
        expect(table.get_by_text("Banjir Aktif Dumai")).to_be_visible()

        table.get_by_label("Pilih semua record di halaman ini").check()
        status_select = page.get_by_label("Pilih status massal")
        expect(status_select).to_be_visible()
        status_select.select_option("completed")
        page.get_by_role("button", name="Ubah status (2)").click()

        page.wait_for_timeout(400)
        assert len(recorded_bulk_status) == 1, f"Expected 1 bulk status request, got {recorded_bulk_status}"
        assert set(recorded_bulk_status[0]["ids"]) == {"INC-ACTIVE-1", "INC-DONE-1"}
        assert recorded_bulk_status[0]["status"] == "completed"

        # Single-row delete must route to MapMarkersTrash-CRUD (trash), not permanent DELETE
        active_row = table.locator("tr", has_text="Banjir Aktif Dumai")
        active_row.get_by_role("button", name="Hapus").click()
        page.get_by_role("alertdialog").get_by_role("button", name="Hapus").click()
        page.wait_for_timeout(400)
        assert len(recorded_trash) == 1, f"Expected single delete to route to MapMarkersTrash-CRUD, got {recorded_trash}"
        assert recorded_trash[0]["type"] == "incidents"
        assert recorded_trash[0]["ids"] == ["INC-ACTIVE-1"]
        assert recorded_trash[0]["action"] == "trash"

        assert not client_errors, f"Client errors: {client_errors}"
    finally:
        context.close()


def main():
    with sync_playwright() as playwright:
        browser = launch_headless_chromium(playwright)
        try:
            test_bulk_status_and_trash_and_completed_map_filter(browser)
        finally:
            browser.close()
    print("Playwright incident bulk status, trash delete, and map completed filter acceptance passed.")


if __name__ == "__main__":
    main()
