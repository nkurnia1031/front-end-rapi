"""Headless Playwright acceptance for the guide library player.

Run with: python3 tests/e2e/guides_library_playwright.py
The app must already be available at RAPIGIS_BASE_URL (default localhost:3000).
"""

import json
import os
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


BASE_URL = os.environ.get("RAPIGIS_BASE_URL", "http://localhost:3000").rstrip("/")
CHROME_PATH = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE", "/snap/bin/chromium")
SERIES_GUIDES = [
    ("report-incident", "Buat laporan kejadian"),
    ("manage-incident", "Tinjau kejadian dan perbarui statusnya"),
    ("member-tracking", "Mulai Live Tracking di lapangan"),
    ("operator-tracking", "Kelola unit, roster, dispatch, dan SOS"),
    ("map-resources", "Kelola Posko dan Titik Evakuasi"),
    ("custom-markers", "Buat marker kustom dan atur jenisnya"),
    ("members-access", "Kelola akun anggota dan akses"),
    ("logs-reports", "Baca Log Sistem dan ekspor laporan kejadian"),
]
ADMIN = {
    "id": "guide-admin-1",
    "email": "guide-admin@example.test",
    "role": "admin",
    "name": "Admin Panduan",
    "isActive": True,
}
INIT_SCRIPT = f"""
if (location.origin !== "null") {{
  localStorage.setItem("rapi.jwt", "playwright-guide-test-token");
  localStorage.setItem("rapi.auth.session", {json.dumps(json.dumps({"user": ADMIN}))});
}}
"""


def test_library_detail_chapter_and_back_preserve_filters():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, executable_path=CHROME_PATH)
        context = browser.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True,
            has_touch=True,
            reduced_motion="reduce",
        )
        context.add_init_script(INIT_SCRIPT)
        page = context.new_page()
        page_errors = []
        external_api_requests = []
        page.on("pageerror", lambda error: page_errors.append(str(error)))

        def block_api_requests(route):
            url = urlparse(route.request.url)
            if "api-server" in url.path or "/api/bff/" in url.path:
                if url.hostname not in {"localhost", "127.0.0.1"}:
                    external_api_requests.append(route.request.url)
                payload = {"status": True, "data": {"token": "playwright-guide-test-token", "user": ADMIN}}
                route.fulfill(status=200, content_type="application/json", body=json.dumps(payload))
                return
            route.continue_()

        page.route("**/*", block_api_requests)
        try:
            page.goto(f"{BASE_URL}/dashboard/panduan", wait_until="domcontentloaded")
            expect(page.get_by_role("heading", name="Library Panduan RAPI")).to_be_visible(timeout=20_000)
            for guide_id, title in SERIES_GUIDES:
                card = page.get_by_role("button", name=f"Buka video panduan: {title}")
                expect(card).to_have_count(1)
                card.click()
                expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
                video = page.locator("video")
                expect(video.locator("source")).to_have_attribute("src", f"/videos/panduan-{guide_id}.mp4")
                expect(video.locator("track")).to_have_attribute("src", f"/videos/panduan-{guide_id}.vtt")
                page.get_by_role("button", name="Kembali ke library panduan").click()

            search = page.get_by_placeholder("Cari topik panduan...")
            search.fill("marker")
            category = page.get_by_role("button", name="Peta & data", exact=True)
            category.click()

            card = page.get_by_role("button", name="Buka video panduan: Hapus, pulihkan, atau hapus permanen marker")
            expect(card).to_be_visible()
            card.click()

            expect(page.get_by_role("heading", name="Hapus, pulihkan, atau hapus permanen marker", exact=True)).to_be_visible()
            video = page.locator("video")
            expect(video).to_have_attribute("aria-label", "Video panduan hapus dan pulihkan marker dengan narasi bahasa Indonesia dan caption")
            expect(video.locator("source")).to_have_attribute("src", "/videos/panduan-hapus-pulihkan-marker.mp4")
            expect(video.locator("track")).to_have_attribute("src", "/videos/panduan-hapus-pulihkan-marker.vtt")

            chapter = page.get_by_role("button", name="Putar mulai: Pulihkan")
            chapter.click()
            expect(chapter).to_have_attribute("aria-pressed", "true")
            page.wait_for_function("document.querySelector('video').currentTime >= 15.7")

            page.get_by_role("button", name="Kembali ke library panduan").click()
            expect(page.get_by_role("heading", name="Library Panduan RAPI")).to_be_visible()
            expect(search).to_have_value("marker")
            expect(category).to_have_attribute("aria-pressed", "true")
            expect(card).to_be_visible()
            expect(page.get_by_role("heading", name="Panduan berikutnya")).to_have_count(0)
            expect(page.get_by_role("button", name="Buka video panduan: Buat marker kustom dan atur jenisnya")).to_be_visible()
            expect(page.get_by_role("heading", name="Buat laporan kejadian")).to_have_count(0)

            search.fill("laporan")
            page.get_by_role("button", name="Semua", exact=True).click()
            report_card = page.get_by_role("button", name="Buka video panduan: Buat laporan kejadian")
            expect(report_card).to_be_visible()
            report_card.click()
            expect(page.get_by_role("heading", name="Buat laporan kejadian", exact=True)).to_be_visible()
            report_video = page.locator("video")
            expect(report_video.locator("source")).to_have_attribute("src", "/videos/panduan-report-incident.mp4")
            expect(report_video.locator("track")).to_have_attribute("src", "/videos/panduan-report-incident.vtt")

            assert not page_errors, f"Browser errors: {page_errors}"
            assert not external_api_requests, f"Requests reached a non-local API: {external_api_requests}"
        finally:
            context.close()
            browser.close()


if __name__ == "__main__":
    test_library_detail_chapter_and_back_preserve_filters()
    print("Guide library Playwright acceptance passed.")
