"""Shared headless Chromium launcher for Playwright acceptance tests."""

import os


DEFAULT_CHROMIUM_CANDIDATES = (
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
)


def resolve_chromium_executable():
    configured = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE", "").strip()
    if configured:
        if not os.path.isfile(configured):
            raise FileNotFoundError(
                f"PLAYWRIGHT_CHROMIUM_EXECUTABLE does not exist: {configured}"
            )
        return configured

    for candidate in DEFAULT_CHROMIUM_CANDIDATES:
        if os.path.isfile(candidate):
            return candidate
    return None


def launch_headless_chromium(playwright):
    executable_path = resolve_chromium_executable()
    launch_kwargs = {"headless": True}
    if executable_path:
        launch_kwargs["executable_path"] = executable_path
    return playwright.chromium.launch(**launch_kwargs)
