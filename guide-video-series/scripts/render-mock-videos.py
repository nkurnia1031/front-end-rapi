"""Render interactive mock-UI GSAP guide projects to web-optimized 1080p MP4 + posters."""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import subprocess
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


SERIES_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERIES_ROOT.parent
CONTENT_PATH = SERIES_ROOT / "content.json"
PROJECTS_ROOT = SERIES_ROOT / "projects"
PUBLIC_VIDEO_ROOT = REPO_ROOT / "public" / "videos"
CHROME_PATH = "/usr/bin/google-chrome"


def render_one(guide_id: str, fps: int = 30) -> dict:
    t0 = time.time()
    proj_dir = PROJECTS_ROOT / guide_id
    index_html = proj_dir / "index.html"
    audio_mix = proj_dir / "assets" / "voice" / "audio-mix.wav"
    seg_meta = json.loads((proj_dir / "assets" / "voice" / "segments.json").read_text(encoding="utf-8"))
    duration = float(seg_meta["duration"])
    total_frames = max(1, int(round(duration * fps)))
    poster_frame = min(total_frames - 1, int(round(total_frames * 0.30)))

    PUBLIC_VIDEO_ROOT.mkdir(parents=True, exist_ok=True)
    out_mp4 = PUBLIC_VIDEO_ROOT / f"panduan-{guide_id}.mp4"
    out_poster = PUBLIC_VIDEO_ROOT / f"panduan-{guide_id}-poster.png"

    ffmpeg_cmd = [
        "ffmpeg", "-v", "error", "-y",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "pipe:0",
        "-i", str(audio_mix),
        "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(out_mp4),
    ]

    import base64

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--no-sandbox", "--disable-gpu-sandbox", "--allow-file-access-from-files"],
        )
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        cdp = page.context.new_cdp_session(page)
        page.goto(index_html.resolve().as_uri(), wait_until="load")
        page.wait_for_function("() => Boolean(window.__tl)")

        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
        assert proc.stdin is not None

        try:
            for frame in range(total_frames):
                t = frame / fps
                page.evaluate("t => { window.__tl.seek(t, false); }", t)
                res = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 92})
                proc.stdin.write(base64.b64decode(res["data"]))
                if frame == poster_frame:
                    pres = cdp.send("Page.captureScreenshot", {"format": "png"})
                    out_poster.write_bytes(base64.b64decode(pres["data"]))
        finally:
            proc.stdin.close()
            ret = proc.wait()
            browser.close()
            if ret != 0:
                raise RuntimeError(f"ffmpeg failed for {guide_id} with exit code {ret}")

    elapsed = time.time() - t0
    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[RENDER] {guide_id}: {duration:.2f}s ({total_frames}f @ {fps}fps) -> {out_mp4.name} ({size_mb:.2f} MB) in {elapsed:.1f}s", flush=True)
    return {"id": guide_id, "duration": duration, "frames": total_frames, "size_mb": round(size_mb, 2), "elapsed_s": round(elapsed, 1)}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--guide", action="append", help="Render specific guide id(s).")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()

    content = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    guide_ids = args.guide or [g["id"] for g in content["series"]]

    results = []
    if args.workers <= 1 or len(guide_ids) == 1:
        for gid in guide_ids:
            results.append(render_one(gid, args.fps))
    else:
        with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as pool:
            futs = {pool.submit(render_one, gid, args.fps): gid for gid in guide_ids}
            for fut in concurrent.futures.as_completed(futs):
                results.append(fut.result())

    print(json.dumps({"rendered": len(results), "results": results}, ensure_ascii=False))


if __name__ == "__main__":
    main()
