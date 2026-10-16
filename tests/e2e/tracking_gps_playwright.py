"""Headless Playwright acceptance for live tracking GPS-off behavior.

Run with: python tests/e2e/tracking_gps_playwright.py
The front-end must already be available at RAPIGIS_BASE_URL (default localhost:3000).
"""

import json
import os
import re
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


BASE_URL = os.environ.get("RAPIGIS_BASE_URL", "http://localhost:3000").rstrip("/")
CHROME_PATH = os.environ.get(
    "PLAYWRIGHT_CHROMIUM_EXECUTABLE",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
)
NOW = "2026-10-16T03:00:00.000Z"

UNIT = {
    "id": "unit-1",
    "code": "PMK-01",
    "name": "Mobil Pemadam 01",
    "type": "fire_truck",
    "status": "available",
    "isActive": True,
    "isOnline": False,
    "lastSeenAt": None,
    "latestPosition": None,
    "rosterCount": 1,
    "createdAt": NOW,
    "updatedAt": NOW,
}

ASSIGNMENT = {
    "id": "assignment-1",
    "unitId": UNIT["id"],
    "userId": "member-1",
    "assignmentRole": "driver",
    "isActive": True,
    "startsAt": NOW,
    "createdAt": NOW,
    "updatedAt": NOW,
}

SESSION = {
    "id": "session-1",
    "unitId": UNIT["id"],
    "userId": "member-1",
    "status": "active",
    "startedAt": NOW,
    "lastHeartbeatAt": NOW,
    "createdAt": NOW,
    "updatedAt": NOW,
}

AUTH_SESSION = {
    "user": {
        "id": "member-1",
        "email": "playwright@example.test",
        "role": "member",
        "name": "Playwright Member",
        "isActive": True,
    }
}

INIT_SCRIPT = f"""
if (location.origin !== "null") {{
  localStorage.setItem("rapi.jwt", "playwright-test-token");
  localStorage.setItem("rapi.auth.session", {json.dumps(json.dumps(AUTH_SESSION))});
}}
window.__gpsCallbacks = null;
Object.defineProperty(navigator, "geolocation", {{
  configurable: true,
  value: {{
    watchPosition(success, error) {{ window.__gpsCallbacks = {{ success, error }}; return 1; }},
    clearWatch() {{}}
  }}
}});
"""


def install_api_mocks(page, position_posts):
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
            fulfill(
                route,
                {
                    "status": True,
                    "data": {"token": "playwright-test-token", "user": AUTH_SESSION["user"]},
                },
            )
            return

        if path.endswith("/TrackingLive"):
            fulfill(
                route,
                {
                    "status": True,
                    "data": {
                        "units": [UNIT],
                        "dispatches": [],
                        "sosAlerts": [],
                        "serverTime": NOW,
                    },
                },
            )
            return

        if path.endswith("/TrackingAssignments"):
            fulfill(route, {"status": True, "data": {"data": [ASSIGNMENT]}})
            return

        if path.endswith("/TrackingPositions"):
            fulfill(route, {"status": True, "data": {"data": []}})
            return

        if path.endswith("/TrackingSessions-CRUD") and request.method == "POST":
            fulfill(route, {"status": True, "data": {"msg": "ok", "data": SESSION}})
            return

        if path.endswith("/TrackingPosition-CRUD") and request.method == "POST":
            position_posts.append(request.url)
            position = {
                "id": f"position-{len(position_posts)}",
                "unitId": UNIT["id"],
                "trackerUserId": "member-1",
                "sessionId": SESSION["id"],
                "latitude": 1.12345,
                "longitude": 101.54321,
                "accuracyM": 6,
                "capturedAt": NOW,
                "receivedAt": NOW,
                "source": "browser_geolocation",
            }
            fulfill(
                route,
                {"status": True, "data": {"msg": "ok", "data": {"position": position}}},
            )
            return

        route.continue_()

    page.route("**/api/bff/**", handle_request)
    page.route("**/2026/rapi/api-server/**", handle_request)


def set_position(page):
    with page.expect_response(
        lambda response: response.request.method == "POST"
        and response.url.endswith("/TrackingPosition-CRUD")
    ):
        page.evaluate(
            """() => window.__gpsCallbacks.success({
              coords: { latitude: 1.12345, longitude: 101.54321, accuracy: 6,
                       altitude: null, speed: null, heading: null },
              timestamp: Date.now()
            })"""
        )


def set_geolocation_error(page, code):
    page.evaluate(
        """(code) => window.__gpsCallbacks.error({
          code,
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
          message: "simulated location error"
        })""",
        code,
    )


def start_tracker(page):
    page.goto(f"{BASE_URL}/dashboard/tracking", wait_until="domcontentloaded")
    expect(page.get_by_role("heading", name="Emergency Live Tracking")).to_be_visible(timeout=20_000)
    start_button = page.get_by_role("button", name="Mulai tracking")
    expect(start_button).to_be_enabled(timeout=10_000)
    start_button.click()
    expect(page.get_by_text(re.compile("Session aktif"))).to_be_visible(timeout=10_000)


def test_device_gps_unavailable_hides_notice_and_stops_reposting_old_position(browser):
    context = browser.new_context()
    context.add_init_script(INIT_SCRIPT)
    page = context.new_page()
    position_posts = []
    install_api_mocks(page, position_posts)
    try:
        start_tracker(page)
        set_position(page)
        expect(page.get_by_text("GPS aktif", exact=True)).to_be_visible(timeout=5_000)
        assert len(position_posts) == 1

        set_geolocation_error(page, 2)
        expect(page.get_by_text("GPS belum tersedia. Tracking tetap aktif dan akan mencoba lagi.", exact=True)).to_have_count(0)
        expect(page.get_by_role("status").filter(has_text="GPS")).to_have_count(0)
        expect(page.get_by_text("Posisi terakhir · tidak terkini", exact=True)).to_be_visible()
        expect(page.get_by_text(re.compile("Session aktif"))).to_be_visible()

        page.wait_for_timeout(11_000)
        assert len(position_posts) == 1, "GPS-off heartbeat resent the last known coordinates"
    finally:
        context.close()


def test_browser_location_permission_denial_stays_distinct(browser):
    context = browser.new_context()
    context.add_init_script(INIT_SCRIPT)
    page = context.new_page()
    position_posts = []
    install_api_mocks(page, position_posts)
    try:
        start_tracker(page)
        set_position(page)
        expect(page.get_by_text("GPS aktif", exact=True)).to_be_visible(timeout=5_000)

        set_geolocation_error(page, 1)
        expect(page.get_by_text("Izin lokasi ditolak. Izinkan lokasi browser untuk mengirim posisi.", exact=True)).to_be_visible()
        expect(page.get_by_text("Posisi terakhir · tidak terkini", exact=True)).to_be_visible()
        expect(page.get_by_text(re.compile("Session aktif"))).to_be_visible()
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
            test_device_gps_unavailable_hides_notice_and_stops_reposting_old_position(browser)
            test_browser_location_permission_denial_stays_distinct(browser)
        finally:
            browser.close()

    print("Playwright GPS-off acceptance passed (headless).")


if __name__ == "__main__":
    main()
