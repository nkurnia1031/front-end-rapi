"""Publish completed guide videos as entries consumed by the React library."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


SERIES_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERIES_ROOT.parent
CONTENT_PATH = SERIES_ROOT / "content.json"
CATALOG_PATH = REPO_ROOT / "components" / "guide-video-catalog.json"
PUBLIC_VIDEO_ROOT = REPO_ROOT / "public" / "videos"
STEP_ICONS = ["AlertTriangle", "MapPinned", "CheckCircle2", "ClipboardList"]


def probe_duration(video_path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(video_path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return round(float(result.stdout.strip()), 3)


def require_file(path: Path) -> None:
    if not path.is_file() or path.stat().st_size == 0:
        raise SystemExit(f"Expected completed video asset is missing or empty: {path}")


def main() -> None:
    content = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    entries = []
    for guide in content["series"]:
        guide_id = guide["id"]
        media_name = f"panduan-{guide_id}"
        video_path = PUBLIC_VIDEO_ROOT / f"{media_name}.mp4"
        poster_path = PUBLIC_VIDEO_ROOT / f"{media_name}-poster.png"
        captions_path = PUBLIC_VIDEO_ROOT / f"{media_id(guide_id)}.vtt"
        voice_meta_path = SERIES_ROOT / "projects" / guide_id / "assets" / "voice" / "segments.json"
        for required in (video_path, poster_path, captions_path, voice_meta_path):
            require_file(required)

        segments = json.loads(voice_meta_path.read_text(encoding="utf-8"))["segments"]
        segment_times = {segment["id"]: float(segment["start"]) for segment in segments}
        entries.append({
            "id": guide_id,
            "title": guide["title"],
            "description": guide["description"],
            "category": guide["category"],
            "audience": guide["audience"],
            "status": "available",
            "duration": f"{round(probe_duration(video_path))} detik",
            "icon": guide["cta"]["icon"],
            "video": {
                "src": f"/videos/{video_path.name}",
                "poster": f"/videos/{poster_path.name}",
                "captionsSrc": f"/videos/{captions_path.name}",
                "durationSeconds": probe_duration(video_path),
                "chapters": [
                    {"time": segment_times[chapter["segment"]], "label": chapter["label"]}
                    for chapter in guide["chapters"]
                ],
                "transcript": [segment["text"] for segment in guide["segments"]],
                "steps": [
                    {
                        **step,
                        "icon": STEP_ICONS[index % len(STEP_ICONS)],
                    }
                    for index, step in enumerate(guide["steps"])
                ],
                "intro": guide["intro"],
                "ariaLabel": f"Video panduan {guide['title']} dengan narasi Kokoro bahasa Indonesia dan caption",
                "roleCta": guide["cta"],
                "roleMessage": guide["roleMessage"],
                "adminNote": guide.get("adminNote", "Data contoh dalam video bersifat ilustrasi; hak akses mengikuti peran akun Anda."),
            },
        })

    CATALOG_PATH.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"catalog": str(CATALOG_PATH), "entries": len(entries)}, ensure_ascii=False))


def media_id(guide_id: str) -> str:
    return f"panduan-{guide_id}"


if __name__ == "__main__":
    main()
