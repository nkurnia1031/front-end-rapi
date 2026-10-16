"""Headless Playwright acceptance for tracking unit marker icons.

Run with: python tests/e2e/tracking_unit_icons_playwright.py
The front-end must already be available at RAPIGIS_BASE_URL (default localhost:3000).
"""

import json
import os
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


BASE_URL = os.environ.get("RAPIGIS_BASE_URL", "http://localhost:3000").rstrip("/")
CHROME_PATH = os.environ.get(
    "PLAYWRIGHT_CHROMIUM_EXECUTABLE",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
)
NOW = "2026-10-16T03:00:00.000Z"

EXPECTED_ICONS = [
    ("fire_truck", "Mobil pemadam", "\U0001f692"),
    ("fire_personnel", "Personel pemadam", "\U0001f9d1\u200d\U0001f692"),
    ("ambulance", "Ambulans", "\U0001f691"),
    ("sar", "Tim SAR", "\U0001f6df"),
    ("rapi", "RAPI / komunikasi", "\U0001f4fb"),
    ("police", "Kepolisian", "\U0001f693"),
    ("other", "Unit operasional lain", "\U0001f690"),
    ("unknown_vehicle", "Unit operasional lain", "\U0001f690"),
]

UNITS = [
    {
        "id": f"unit-{index + 1}",
        "code": f"UNIT-{index + 1:02d}",
        "name": f"Unit {label}",
        "type": unit_type,
        "status": "responding" if index == 1 else "available",
        "isActive": True,
        "isOnline": index != 5,
        "lastSeenAt": NOW,
        "latestPosition": {
            "id": f"position-{index + 1}",
            "unitId": f"unit-{index + 1}",
            "trackerUserId": "member-1",
            "sessionId": f"session-{index + 1}",
            "latitude": 1.6667 + (index * 0.004),
            "longitude": 101.45 + (index * 0.004),
            "accuracyM": 6,
            "capturedAt": NOW,
            "receivedAt": NOW,
            "source": "browser_geolocation",
        },
        "rosterCount": 1,
        "createdAt": NOW,
        "updatedAt": NOW,
    }
    for index, (unit_type, label, _) in enumerate(EXPECTED_ICONS)
]

ASSIGNMENTS = [
    {
        "id": f"assignment-{index + 1}",
        "unitId": unit["id"],
        "userId": "member-1",
        "assignmentRole": "driver",
        "isActive": True,
        "startsAt": NOW,
        "createdAt": NOW,
        "updatedAt": NOW,
    }
    for index, unit in enumerate(UNITS)
]

AUTH_USER = {
    "id": "member-1",
    "email": "playwright@example.test",
    "role": "member",
    "name": "Playwright Member",
    "isActive": True,
}

INIT_SCRIPT = f"""
if (location.origin !== "null") {{
  localStorage.setItem("rapi.jwt", "playwright-test-token");
  localStorage.setItem("rapi.auth.session", {json.dumps(json.dumps({"user": AUTH_USER}))});
}}
"""


def install_api_mocks(page):
    def fulfill(route, payload):
        route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps(payload),
        )

    def handle_request(route):
        request = route.request
        path = urlparse(request.url).path

        if path.endswith("/ApiLogin") and request.method == "GET":
            fulfill(route, {"status": True, "data": {"token": "playwright-test-token", "user": AUTH_USER}})
            return

        if path.endswith("/TrackingLive"):
            fulfill(
                route,
                {
                    "status": True,
                    "data": {"units": UNITS, "dispatches": [], "sosAlerts": [], "serverTime": NOW},
                },
            )
            return

        if path.endswith("/TrackingAssignments"):
            fulfill(route, {"status": True, "data": {"data": ASSIGNMENTS}})
            return

        if path.endswith("/TrackingPositions"):
            fulfill(route, {"status": True, "data": {"data": []}})
            return

        route.continue_()

    page.route("**/api/bff/**", handle_request)
    page.route("**/2026/rapi/api-server/**", handle_request)


def test_tracking_markers_use_unit_type_icons_and_keep_marker_behaviors(browser):
    context = browser.new_context()
    context.add_init_script(INIT_SCRIPT)
    page = context.new_page()
    page.route("https://tile.openstreetmap.org/**", lambda route: route.abort())
    page.route("https://server.arcgisonline.com/**", lambda route: route.abort())
    install_api_mocks(page)

    try:
        page.goto(f"{BASE_URL}/dashboard/tracking", wait_until="domcontentloaded")
        expect(page.get_by_role("heading", name="Emergency Live Tracking")).to_be_visible(timeout=20_000)
        marker_layer = page.locator(".leaflet-marker-icon")
        expect(marker_layer).to_have_count(len(UNITS), timeout=20_000)

        markers = {}
        for index, (unit_type, label, glyph) in enumerate(EXPECTED_ICONS):
            code = f"UNIT-{index + 1:02d}"
            marker = page.locator(f'.leaflet-marker-icon[title*="{code}"]')
            expect(marker).to_have_count(1)
            icon = marker.get_by_role("img")
            expect(icon).to_have_attribute("aria-label", label)
            expect(icon).to_have_text(glyph)
            markers[unit_type] = marker

        expect(markers["fire_truck"].locator(".tracking-unit-online-indicator")).to_be_visible()
        expect(markers["unknown_vehicle"].locator(".tracking-unit-online-indicator")).to_be_visible()
        expect(markers["police"].locator(".tracking-unit-online-indicator")).to_have_count(0)

        responding_body = markers["fire_personnel"].locator(".tracking-unit-marker-body")
        expect(responding_body).to_have_css("background-color", "rgb(220, 38, 38)")
        selected_body = markers["fire_truck"].locator(".tracking-unit-marker-body")
        expect(selected_body).to_have_css("outline-style", "solid")

        markers["fire_personnel"].click()
        selected_row = page.locator("aside").get_by_role("button").filter(has_text="UNIT-02")
        expect(selected_row).to_have_attribute("aria-pressed", "true")
        expect(markers["fire_personnel"].locator(".tracking-unit-marker-body")).to_have_css("outline-style", "solid")

        markers["fire_personnel"].click()
        popup = page.locator(".leaflet-popup-content")
        expect(popup.get_by_text("UNIT-02", exact=True)).to_be_visible()
        expect(popup.get_by_text("Unit Personel pemadam", exact=True)).to_be_visible()
    finally:
        context.close()


def main():
    if not os.path.isfile(CHROME_PATH):
        raise FileNotFoundError(
            f"Chrome/Chromium executable not found at {CHROME_PATH}; set PLAYWRIGHT_CHROMIUM_EXECUTABLE"
        )

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, executable_path=CHROME_PATH)
        try:
            test_tracking_markers_use_unit_type_icons_and_keep_marker_behaviors(browser)
        finally:
            browser.close()

    print("Playwright tracking unit icon acceptance passed (headless).")


if __name__ == "__main__":
    main()
