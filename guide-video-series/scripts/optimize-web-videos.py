"""Re-encode library MP4s for web delivery while preserving Kokoro audio."""

from __future__ import annotations

import json
import os
import stat
import subprocess
import tempfile
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[2]
CATALOG_PATH = REPO_ROOT / "components" / "guide-video-catalog.json"
PUBLIC_ROOT = REPO_ROOT / "public"
CRF = "25"


def probe(path: Path) -> dict:
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "stream=codec_name,width,height,codec_type",
            "-show_entries",
            "format=duration,size",
            "-of",
            "json",
            str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(result.stdout)


def optimize(path: Path) -> tuple[int, int]:
    before = probe(path)
    original_mode = stat.S_IMODE(path.stat().st_mode)
    video = next((stream for stream in before["streams"] if stream["codec_type"] == "video"), None)
    if not video or video["codec_name"] != "h264":
        raise ValueError(f"{path} must contain an H.264 video stream")

    with tempfile.NamedTemporaryFile(suffix=".mp4", dir=path.parent, delete=False) as temp_file:
        temp_path = Path(temp_file.name)

    try:
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(path),
                "-map",
                "0:v:0",
                "-map",
                "0:a?",
                "-map_metadata",
                "0",
                "-map_chapters",
                "0",
                "-c:v",
                "libx264",
                "-preset",
                "slow",
                "-tune",
                "animation",
                "-crf",
                CRF,
                "-pix_fmt",
                "yuv420p",
                "-profile:v",
                "high",
                "-level:v",
                "4.0",
                "-movflags",
                "+faststart",
                "-c:a",
                "copy",
                str(temp_path),
            ],
            check=True,
        )

        after = probe(temp_path)
        encoded_video = next(stream for stream in after["streams"] if stream["codec_type"] == "video")
        if (encoded_video["width"], encoded_video["height"]) != (video["width"], video["height"]):
            raise ValueError(f"{path} changed resolution during web encoding")
        if abs(float(after["format"]["duration"]) - float(before["format"]["duration"])) > 0.1:
            raise ValueError(f"{path} changed duration during web encoding")

        original_size = path.stat().st_size
        optimized_size = temp_path.stat().st_size
        if optimized_size >= original_size:
            raise ValueError(f"Web encoding did not reduce {path.name}")

        os.chmod(temp_path, original_mode)
        os.replace(temp_path, path)
        return original_size, optimized_size
    finally:
        temp_path.unlink(missing_ok=True)


def main() -> None:
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    total_before = 0
    total_after = 0

    for guide in catalog:
        video_src = guide.get("video", {}).get("src")
        if not video_src:
            continue

        path = (PUBLIC_ROOT / video_src.lstrip("/")).resolve()
        if not path.is_relative_to(PUBLIC_ROOT.resolve()) or not path.is_file():
            raise FileNotFoundError(f"Missing or unsafe video path in catalog: {video_src}")

        before, after = optimize(path)
        total_before += before
        total_after += after
        print(f"{path.name}: {before / 1_000_000:.1f} MB -> {after / 1_000_000:.1f} MB")

    saved = total_before - total_after
    percent = saved / total_before * 100 if total_before else 0
    print(f"Total: {total_before / 1_000_000:.1f} MB -> {total_after / 1_000_000:.1f} MB ({percent:.0f}% smaller)")


if __name__ == "__main__":
    main()
