"""Headless Playwright acceptance for Live Tracking scroll behavior.

Run with: python tests/e2e/tracking_scroll_playwright.py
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
VIEWPORTS = [(375, 669), (390, 844), (1440, 900)]
UNIT_COUNT = 24

UNITS = [
    {
        "id": f"unit-{index + 1}",
        "code": f"UNIT-{index + 1:02d}",
        "name": f"Unit Operasional {index + 1:02d}",
        "type": "fire_truck",
        "status": "available",
        "isActive": True,
        "isOnline": True,
        "lastSeenAt": NOW,
        "latestPosition": {
            "id": f"position-{index + 1}",
            "unitId": f"unit-{index + 1}",
            "trackerUserId": "member-1",
            "sessionId": f"session-{index + 1}",
            "latitude": 1.6667 + ((index % 6) * 0.003),
            "longitude": 101.45 + ((index // 6) * 0.003),
            "accuracyM": 6,
            "capturedAt": NOW,
            "receivedAt": NOW,
            "source": "browser_geolocation",
        },
        "rosterCount": 1,
        "createdAt": NOW,
        "updatedAt": NOW,
    }
    for index in range(UNIT_COUNT)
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
        route.fulfill(status=200, content_type="application/json", body=json.dumps(payload))

    def handle_request(route):
        request = route.request
        path = urlparse(request.url).path

        if path.endswith("/ApiLogin") and request.method == "GET":
            fulfill(route, {"status": True, "data": {"token": "playwright-test-token", "user": AUTH_USER}})
        elif path.endswith("/TrackingLive"):
            fulfill(
                route,
                {"status": True, "data": {"units": UNITS, "dispatches": [], "sosAlerts": [], "serverTime": NOW}},
            )
        elif path.endswith("/TrackingAssignments"):
            fulfill(route, {"status": True, "data": {"data": ASSIGNMENTS}})
        elif path.endswith("/TrackingPositions"):
            fulfill(route, {"status": True, "data": {"data": []}})
        else:
            route.continue_()

    page.route("**/api/bff/**", handle_request)
    page.route("**/2026/rapi/api-server/**", handle_request)


def dispatch_touch_drag(cdp, start_x, start_y, delta_x, delta_y):
    cdp.send("Input.dispatchTouchEvent", {
        "type": "touchStart",
        "touchPoints": [{"x": start_x, "y": start_y, "id": 0}],
    })
    steps = 8
    for step in range(1, steps + 1):
        cdp.send("Input.dispatchTouchEvent", {
            "type": "touchMove",
            "touchPoints": [{
                "x": start_x + (delta_x * step / steps),
                "y": start_y + (delta_y * step / steps),
                "id": 0,
            }],
        })
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})


def synthesize_touch_scroll(cdp, x, y, distance):
    cdp.send(
        "Input.synthesizeScrollGesture",
        {"x": x, "y": y, "xDistance": 0, "yDistance": -distance, "speed": 800},
    )


def test_live_tracking_scrolls_to_bottom_without_breaking_map_or_unit_panel(browser, viewport):
    width, height = viewport
    is_mobile = width < 600
    context = browser.new_context(
        viewport={"width": width, "height": height},
        is_mobile=is_mobile,
        has_touch=is_mobile,
        device_scale_factor=1,
        reduced_motion="reduce",
    )
    context.add_init_script(INIT_SCRIPT)
    page = context.new_page()
    touch_cdp = context.new_cdp_session(page) if is_mobile else None
    client_exceptions = []
    page.on("pageerror", lambda error: client_exceptions.append(str(error)))
    page.route("https://tile.openstreetmap.org/**", lambda route: route.abort())
    page.route("https://server.arcgisonline.com/**", lambda route: route.abort())
    install_api_mocks(page)

    try:
        page.goto(f"{BASE_URL}/dashboard/tracking", wait_until="domcontentloaded")
        heading = page.get_by_role("heading", name="Emergency Live Tracking")
        expect(heading).to_be_visible(timeout=20_000)
        expect(page.locator(".leaflet-marker-icon")).to_have_count(UNIT_COUNT, timeout=20_000)

        map_container = page.locator(".leaflet-container")
        expect(map_container).to_be_visible()
        zoom_in = page.get_by_role("button", name="Perbesar peta")
        expect(zoom_in).to_be_enabled()
        tile_sources_before = map_container.locator(".leaflet-tile").evaluate_all("tiles => tiles.map(tile => tile.src).sort()")
        zoom_in.click()
        page.wait_for_function(
            "previous => JSON.stringify(Array.from(document.querySelectorAll('.leaflet-tile'), tile => tile.src).sort()) !== JSON.stringify(previous)",
            arg=tile_sources_before,
        )

        bottom_content = page.get_by_text("Belum ada dispatch aktif.", exact=True)
        expect(bottom_content).to_be_attached()
        initial_heading_top = heading.evaluate("element => element.getBoundingClientRect().top")
        for _ in range(12):
            if touch_cdp:
                synthesize_touch_scroll(touch_cdp, 8, height - 30, 500)
            else:
                page.mouse.move(8, height - 30)
                page.mouse.wheel(0, 500)
            page.wait_for_timeout(100)
            if bottom_content.evaluate("element => element.getBoundingClientRect().bottom") < height:
                break
        assert bottom_content.evaluate("element => element.getBoundingClientRect().bottom") < height, "Bottom content stayed outside the viewport after scrolling outside the map"
        final_heading_top = heading.evaluate("element => element.getBoundingClientRect().top")
        assert final_heading_top < initial_heading_top - 20, "Scroll from outside the map did not move the tracking page"

        marker = page.locator('.leaflet-marker-icon[title*="UNIT-01"]')
        page.get_by_role("heading", name="Emergency Live Tracking").scroll_into_view_if_needed()
        marker_box_before = marker.bounding_box()
        map_box = map_container.bounding_box()
        assert marker_box_before and map_box
        start_x = map_box["x"] + map_box["width"] * 0.78
        start_y = min(map_box["y"] + map_box["height"] * 0.7, height - 30)
        if touch_cdp:
            dispatch_touch_drag(touch_cdp, start_x, start_y, -70, -45)
        else:
            page.mouse.move(start_x, start_y)
            page.mouse.down()
            page.mouse.move(start_x - 70, start_y - 45, steps=6)
            page.mouse.up()
        marker_box_after = marker.bounding_box()
        assert marker_box_after and abs(marker_box_after["x"] - marker_box_before["x"]) > 20, "Map drag did not pan the unit marker"

        if width >= 1200:
            unit_panel = page.locator("aside")
            unit_list = unit_panel.locator(".overflow-y-auto").first
            list_metrics = unit_list.evaluate("element => ({ clientHeight: element.clientHeight, scrollHeight: element.scrollHeight })")
            assert list_metrics["scrollHeight"] > list_metrics["clientHeight"], "Unit list fixture should overflow its internal panel"
            page.get_by_role("heading", name="Unit lapangan").scroll_into_view_if_needed()
            list_box = unit_list.bounding_box()
            assert list_box
            page.mouse.move(list_box["x"] + list_box["width"] / 2, list_box["y"] + 30)
            page.mouse.wheel(0, 500)
            page.wait_for_function(
                "() => { const element = document.querySelector('aside .overflow-y-auto'); return element && element.scrollTop > 0; }"
            )

        assert not client_exceptions, f"Client exceptions: {client_exceptions}"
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
            for viewport in VIEWPORTS:
                test_live_tracking_scrolls_to_bottom_without_breaking_map_or_unit_panel(browser, viewport)
        finally:
            browser.close()

    print("Playwright tracking scroll acceptance passed (headless; 375x669, 390x844, 1440x900).")


if __name__ == "__main__":
    main()
