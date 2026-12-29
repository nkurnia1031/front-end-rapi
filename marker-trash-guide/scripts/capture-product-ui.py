"""Record the real RAPI screens with safe, synthetic API fixtures.

Requirements: Python 3, Playwright, and the Chromium binary used by Playwright.
The script starts the already-built Next.js app and intercepts every API call;
it never connects to the production backend.
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import shutil
import subprocess
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

from playwright.async_api import async_playwright


PROJECT_ROOT = Path(__file__).resolve().parents[1]
APP_ROOT = PROJECT_ROOT.parent
BASE_URL = "http://127.0.0.1:3010"
VIEWPORT = {"width": 1920, "height": 900}
DEMO_TOKEN = "guide-demo-token"
ADMIN = {
    "id": "guide-admin",
    "email": "admin-panduan@example.invalid",
    "role": "admin",
    "name": "Admin Panduan",
    "displayLabel": "Admin Panduan",
    "isActive": True,
    "createdAt": "2026-12-08T08:00:00Z",
    "updatedAt": "2026-12-08T08:00:00Z",
}

# The fields and enums match the app's Incident and MapMarkerTrashRecord types.
# These fictional records contain no production or member data.
INCIDENT = {
    "id": "d8f6a149-48cc-4d29-b871-0f62f8f91a20",
    "title": "Banjir di Kelurahan Bukit Datuk",
    "category": "flood",
    "description": "Genangan meluap ke jalan utama.",
    "location": {
        "province": "Riau",
        "city": "Dumai",
        "district": "Dumai Selatan",
        "fullAddress": "Jalan Bukit Datuk, Dumai",
        "latitude": 1.67,
        "longitude": 101.45,
    },
    "dateOccurred": "2026-12-08T09:20:00Z",
    "status": "verified",
    "severityLevel": "medium",
    "victimsSummary": {
        "totalAffected": 18,
        "totalEvacuated": 4,
        "totalInjured": 0,
        "totalDeceased": 0,
    },
    "reporterCallsign": "JZ04ABC",
    "reporterName": "Petugas Demo",
    "createdAt": "2026-12-08T09:30:00Z",
    "updatedAt": "2026-12-08T09:35:00Z",
}

RESTORE_RECORD = {
    "id": INCIDENT["id"],
    "type": "incidents",
    "typeLabel": "Kejadian",
    "title": INCIDENT["title"],
    "createdAt": "2026-12-08 09:30:00",
    "updatedAt": "2026-12-08 10:15:00",
    "deletedAt": "2026-12-08 10:15:00",
}

PERMANENT_RECORD = {
    "id": "4ad094b3-072e-401a-bbb4-6f751eb7fd93",
    "type": "shelters",
    "typeLabel": "Posko",
    "title": "Posko Bukit Kapur",
    "createdAt": "2026-12-06 07:20:00",
    "updatedAt": "2026-12-08 09:40:00",
    "deletedAt": "2026-12-08 09:40:00",
}


def index_envelope(rows: list[dict]) -> dict:
    return {
        "status": True,
        "data": {
            "fields": [],
            "data": rows,
            "meta": {"page": 1, "limit": 10, "total": len(rows), "totalPages": 1},
            "filter": [],
            "primary": "id",
            "request": {},
            "tambahan": {},
        },
    }


def next_server() -> subprocess.Popen:
    command = [
        "node",
        str(APP_ROOT / "node_modules/next/dist/bin/next"),
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3010",
    ]
    log = (PROJECT_ROOT / ".capture-next.log").open("wb")
    return subprocess.Popen(command, cwd=APP_ROOT, stdout=log, stderr=subprocess.STDOUT)


async def record() -> None:
    active_incidents = [dict(INCIDENT)]
    trash_records = [dict(PERMANENT_RECORD)]
    audit_logs: list[dict] = []
    marks: dict[str, dict] = {}
    started_at = 0.0
    dialog_count = 0

    async with async_playwright() as playwright:
        capture_dir = PROJECT_ROOT / ".capture-video"
        shutil.rmtree(capture_dir, ignore_errors=True)
        capture_dir.mkdir(parents=True, exist_ok=True)
        browser_path = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
        launch_options = {"headless": True, "args": ["--no-sandbox"]}
        if browser_path:
            launch_options["executable_path"] = browser_path
        browser = await playwright.chromium.launch(**launch_options)
        context = await browser.new_context(
            viewport=VIEWPORT,
            device_scale_factor=1,
            record_video_dir=str(capture_dir),
            record_video_size=VIEWPORT,
        )
        await context.add_init_script(
            "localStorage.setItem('rapi.jwt', "
            + json.dumps(DEMO_TOKEN)
            + "); localStorage.setItem('rapi.auth.session', "
            + json.dumps(json.dumps({"user": ADMIN}))
            + ");"
        )
        page = await context.new_page()
        # Playwright starts recording when the page is created; start the
        # timeline clock at the same point so every interaction mark is aligned
        # with the recorded frames (not browser startup time).
        started_at = time.monotonic()
        page.set_default_timeout(10000)
        page_video = page.video

        async def mark(name: str, locator=None) -> None:
            entry = {"t": round(time.monotonic() - started_at, 3)}
            if locator is not None:
                entry["box"] = await locator.bounding_box()
            marks[name] = entry

        async def accept_dialog(dialog) -> None:
            nonlocal dialog_count
            dialog_count += 1
            # Leave the product action and its confirmation on screen long
            # enough for the spoken instruction to reach “konfirmasi”.
            await asyncio.sleep(1.3 if dialog_count == 1 else 2.6)
            await dialog.accept()

        page.on("dialog", accept_dialog)

        async def api_fixture(route, request) -> None:
            parsed = urlparse(request.url)
            path = parsed.path
            cors = {
                "access-control-allow-origin": BASE_URL,
                "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
                "access-control-allow-headers": "authorization,content-type",
                "access-control-allow-credentials": "true",
            }

            if request.method == "OPTIONS":
                await route.fulfill(status=204, headers=cors, body="")
                return

            if path.rstrip("/").endswith("/ApiLogin"):
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    headers=cors,
                    body=json.dumps({"status": True, "data": {"token": DEMO_TOKEN, "user": ADMIN}}),
                )
                return

            if path.rstrip("/").endswith("/MapMarkersTrash-Api"):
                records = sorted(trash_records, key=lambda row: row["deletedAt"], reverse=True)
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    headers=cors,
                    body=json.dumps({"status": True, "data": {"records": records}}),
                )
                return

            if path.rstrip("/").endswith("/MapMarkersTrash-CRUD"):
                body = request.post_data or ""
                fields = dict(re.findall(r'name="([^"]+)"\r\n\r\n([^\r\n]+)', body))
                action = fields.get("action", "")
                title = ""
                record_type = fields.get("type", "incidents")
                if action == "trash" and active_incidents:
                    active_incidents.clear()
                    trash_records.append(dict(RESTORE_RECORD))
                    title = INCIDENT["title"]
                    audit_action = "Memindahkan Data ke Sampah"
                elif action == "restore":
                    trash_records[:] = [row for row in trash_records if row["type"] != "incidents"]
                    active_incidents.append(dict(INCIDENT))
                    title = INCIDENT["title"]
                    audit_action = "Memulihkan Data dari Sampah"
                elif action == "permanent-delete":
                    trash_records[:] = [row for row in trash_records if row["type"] != "shelters"]
                    title = PERMANENT_RECORD["title"]
                    record_type = "shelters"
                    audit_action = "Hapus Permanen dari Sampah"
                else:
                    audit_action = "Aksi Sampah marker"

                audit_logs.insert(
                    0,
                    {
                        "idLog": len(audit_logs) + 1,
                        "tipe": "Normal",
                        "entitas": record_type,
                        "aksi": audit_action,
                        "tambahan": json.dumps(
                            {"source": "map-marker-trash", "records": [{"id": "demo", "title": title}]},
                            ensure_ascii=False,
                        ),
                        "idAnggota": ADMIN["id"],
                        "created_at": "2026-12-08 10:15:00",
                    },
                )
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    headers=cors,
                    body=json.dumps({"status": True, "data": {"msg": "Record berhasil diproses.", "affected": 1}}),
                )
                return

            if "/api/bff/" in path:
                entity = path.rstrip("/").rsplit("/", 1)[-1].lower()
                rows = active_incidents if entity == "incidents" else audit_logs if entity == "logs" else []
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    headers=cors,
                    body=json.dumps(index_envelope(rows)),
                )
                return

            if parsed.hostname not in ("127.0.0.1", "localhost"):
                await route.fulfill(status=200, content_type="application/json", headers=cors, body="{}")
                return

            await route.continue_()

        await page.route("**/*", api_fixture)
        await page.goto(BASE_URL + "/dashboard/incidents", wait_until="domcontentloaded")
        await page.get_by_role("table").get_by_text(INCIDENT["title"], exact=True).first.wait_for()
        await page.wait_for_timeout(4600)
        await mark("incident_list")

        incident_checkbox = page.locator("tbody input[type=checkbox]").first
        await incident_checkbox.check()
        await mark("incident_checkbox", incident_checkbox)
        await page.wait_for_timeout(800)

        delete_button = page.get_by_role("button", name=re.compile("Hapus pilihan"))
        await delete_button.wait_for()
        await page.wait_for_timeout(1000)
        await mark("bulk_delete_button", delete_button)
        await delete_button.click()
        await page.get_by_text(re.compile("record dipindahkan ke Sampah", re.I)).wait_for()
        await mark("moved_to_trash")
        await page.wait_for_timeout(3200)
        await page.wait_for_timeout(200)

        kelola = page.get_by_role("button", name="Kelola")
        await mark("kelola_menu", kelola)
        await kelola.click()
        await page.wait_for_timeout(500)
        trash_menu_item = page.get_by_role("menuitem", name="Sampah marker")
        await mark("trash_menu_item", trash_menu_item)
        await trash_menu_item.click()
        await page.get_by_role("table").get_by_text(INCIDENT["title"], exact=True).first.wait_for()
        await mark("trash_list")
        await page.wait_for_timeout(2400)

        restore_checkbox = page.locator("tbody input[type=checkbox]").first
        await restore_checkbox.check()
        await mark("restore_checkbox", restore_checkbox)
        await page.wait_for_timeout(1100)
        restore_button = page.get_by_role("button", name="Pulihkan pilihan")
        await mark("restore_button", restore_button)
        await restore_button.click()
        await page.get_by_text(re.compile("record dipulihkan", re.I)).wait_for()
        await mark("restored")
        await page.wait_for_timeout(3000)
        await page.wait_for_timeout(1850)

        permanent_checkbox = page.locator("tbody input[type=checkbox]").first
        await permanent_checkbox.check()
        await mark("permanent_checkbox", permanent_checkbox)
        await page.wait_for_timeout(650)
        permanent_button = page.get_by_role("button", name="Hapus permanen")
        await mark("permanent_button", permanent_button)
        await permanent_button.click()
        await page.get_by_text(re.compile("record dihapus permanen", re.I)).wait_for()
        await mark("permanently_deleted")
        await page.wait_for_timeout(500)

        await mark("kelola_menu_audit", kelola)
        await kelola.click()
        await page.wait_for_timeout(500)
        audit_menu_item = page.get_by_role("menuitem", name="Log aktivitas")
        await mark("audit_menu_item", audit_menu_item)
        await audit_menu_item.click()
        audit_row = page.get_by_role("table").get_by_text("Hapus Permanen dari Sampah", exact=True).first
        await audit_row.wait_for()
        await mark("activity_log", audit_row)
        await page.wait_for_timeout(9000)

        await context.close()
        await browser.close()
        video_path = await page_video.path()

    target = PROJECT_ROOT / "assets/footage/product-ui-workflow.webm"
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(video_path, target)
    marks_path = PROJECT_ROOT / "assets/footage/product-ui-workflow.marks.json"
    marks_path.write_text(json.dumps(marks, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"video": str(target), "marks": str(marks_path), "events": marks}, ensure_ascii=False))


def main() -> None:
    server = next_server()
    try:
        for _ in range(50):
            if server.poll() is not None:
                raise RuntimeError("Next.js exited before the capture started. Inspect .capture-next.log.")
            try:
                urllib.request.urlopen(BASE_URL + "/", timeout=1)
                break
            except Exception:
                time.sleep(0.4)
        else:
            raise RuntimeError("Next.js did not become available on 127.0.0.1:3010.")
        asyncio.run(record())
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait(timeout=5)


if __name__ == "__main__":
    main()
