#!/usr/bin/env python3
"""Build the HyperFrames composition and timed Indonesian captions."""

from __future__ import annotations

import html
import json
import subprocess
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
APP_ROOT = PROJECT_ROOT.parent
TRIM_LEAD_FROM_LIST_MARK_SECONDS = 4.3
GAP_SECONDS = 0.15
INTRO_GAP_SECONDS = 0.30


def duration_seconds(path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(result.stdout.strip())


def format_vtt(seconds: float) -> str:
    millis = round(seconds * 1000)
    hours, remainder = divmod(millis, 3_600_000)
    minutes, remainder = divmod(remainder, 60_000)
    whole_seconds, millis = divmod(remainder, 1000)
    return f"{hours:02d}:{minutes:02d}:{whole_seconds:02d}.{millis:03d}"


def make_groups(words: list[dict], offset: float) -> list[dict]:
    groups: list[dict] = []
    current: list[dict] = []

    def flush() -> None:
        if not current:
            return
        text = " ".join(word["text"] for word in current)
        start = max(0.15, offset + float(current[0]["start"]) - 0.12)
        end = offset + float(current[-1]["end"]) + 0.28
        groups.append({"text": text, "start": start, "end": end})
        current.clear()

    for word in words:
        text = str(word["text"])
        if not text.strip():
            continue
        gap = float(word["start"]) - float(current[-1]["end"]) if current else 0
        previous_ends_sentence = bool(current and current[-1]["text"].rstrip().endswith((".", "!", "?")))
        candidate = " ".join([*(entry["text"] for entry in current), text])
        if current and (
            gap >= 0.22
            or previous_ends_sentence
            or len(current) >= 4
            or len(candidate) > 42
        ):
            flush()
        current.append({"text": text, "start": float(word["start"]), "end": float(word["end"])})
    flush()
    return groups


def main() -> None:
    footage_webm = PROJECT_ROOT / "assets/footage/product-ui-workflow.webm"
    footage_mp4 = PROJECT_ROOT / "assets/footage/product-ui-workflow.mp4"
    audio = json.loads((PROJECT_ROOT / "audio_meta.json").read_text(encoding="utf-8"))
    marks = json.loads((PROJECT_ROOT / "assets/footage/product-ui-workflow.marks.json").read_text(encoding="utf-8"))
    trim_seconds = max(0.0, float(marks["incident_list"]["t"]) - TRIM_LEAD_FROM_LIST_MARK_SECONDS)
    subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", str(trim_seconds),
            "-i", str(footage_webm), "-an", "-c:v", "libx264", "-preset", "slow",
            "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            "-y", str(footage_mp4),
        ],
        check=True,
    )

    offset = 0.0
    voice_starts: dict[str, float] = {}
    voice_records: dict[str, dict] = {}
    captions: list[dict] = []
    for index, voice in enumerate(audio["voices"]):
        voice_id = str(voice["id"])
        voice_starts[voice_id] = offset
        voice_records[voice_id] = voice
        captions.extend(make_groups(voice["words"], offset))
        if index < len(audio["voices"]) - 1:
            offset += float(voice["duration_s"]) + (INTRO_GAP_SECONDS if voice_id == "intro" else GAP_SECONDS)
        else:
            offset += float(voice["duration_s"])

    voice_end = offset
    footage_duration = duration_seconds(footage_mp4)
    composition_duration = max(footage_duration, voice_end + 2.0)
    music = audio.get("bgm")
    music_html = ""
    if music and music.get("path"):
        music_html = (
            f'<audio id="music-bed" class="clip" data-start="0" '
            f'data-duration="{composition_duration:.3f}" data-track-index="3" '
            f'data-volume="0.043" data-fade-in="0.4" data-fade-out="1.5" '
            f'src="{html.escape(music["path"], quote=True)}"></audio>'
        )

    narration_groups = [
        ("opening", ["intro", "soft-delete", "open-trash"], 0.0, voice_starts["restore"]),
        ("resolution", ["restore", "permanent-delete", "admin-note"], voice_starts["restore"], voice_end),
    ]
    compositions_dir = PROJECT_ROOT / "compositions"
    compositions_dir.mkdir(parents=True, exist_ok=True)
    narration_hosts: list[str] = []
    for scene_name, voice_ids, scene_start, scene_end in narration_groups:
        scene_id = f"narration-{scene_name}"
        scene_audio = []
        for lane, voice_id in enumerate(voice_ids):
            voice = voice_records[voice_id]
            local_start = voice_starts[voice_id] - scene_start
            scene_audio.append(
                f'<audio id="voice-{html.escape(voice_id)}" class="clip" '
                f'data-start="{local_start:.3f}" data-duration="{float(voice["duration_s"]):.3f}" '
                f'data-hf-media-start-basis="local" data-track-index="2" data-volume="0.54" '
                f'src="{html.escape(voice["path"], quote=True)}"></audio>'
            )
        scene_html = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"></head>
  <body>
    <template>
      <div id="root" data-composition-id="{scene_id}" data-width="1920" data-height="1080">
        {''.join(scene_audio)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        window.__timelines = window.__timelines || {{}};
        window.__timelines["{scene_id}"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
        (PROJECT_ROOT / "compositions" / f"{scene_id}.html").write_text(scene_html, encoding="utf-8")
        narration_hosts.append(
            f'<div id="{scene_id}" class="clip" data-composition-id="{scene_id}" '
            f'data-composition-src="compositions/{scene_id}.html" data-start="{scene_start:.3f}" '
            f'data-duration="{scene_end - scene_start:.3f}" data-track-index="2" '
            f'data-width="1920" data-height="1080"></div>'
        )

    narration_scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"></head>
  <body>
    <template>
      <div id="root" data-composition-id="guide-narration" data-width="1920" data-height="1080">
        {''.join(narration_hosts)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        window.__timelines = window.__timelines || {{}};
        window.__timelines["guide-narration"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''

    highlight_specs = [
        ("incident_checkbox", 0.85, 7),
        ("bulk_delete_button", 1.05, 8),
        ("kelola_menu", 0.9, 6),
        ("restore_button", 1.15, 8),
        ("permanent_button", 1.2, 8),
        ("activity_log", 1.35, 8),
    ]
    focus_group_for = {
        "incident_checkbox": "delete",
        "bulk_delete_button": "delete",
        "kelola_menu": "trash",
        "restore_button": "trash",
        "permanent_button": "audit",
        "activity_log": "audit",
    }
    focus_groups: dict[str, list[dict]] = {"delete": [], "trash": [], "audit": []}
    for name, visible_duration, padding in highlight_specs:
        mark = marks.get(name)
        if not mark or not mark.get("box"):
            continue
        box = mark["box"]
        start = max(0.0, float(mark["t"]) - trim_seconds)
        x = max(0.0, float(box["x"]) - padding)
        y = max(0.0, float(box["y"]) - padding)
        width = float(box["width"]) + padding * 2
        height = float(box["height"]) + padding * 2
        end = min(composition_duration, start + visible_duration)
        focus_groups[focus_group_for[name]].append(
            {
                "name": name,
                "start": start,
                "duration": end - start,
                "html": (
                    f'<div id="focus-{name}" class="callout clip" data-start="{start:.3f}" '
                    f'data-duration="{end - start:.3f}" data-track-index="1" '
                    f'style="left:{x:.2f}px;top:{y:.2f}px;width:{width:.2f}px;height:{height:.2f}px"></div>'
                ),
            }
        )
    focus_hosts: list[str] = []
    for group_name, group_items in focus_groups.items():
        scene_id = f"focus-{group_name}"
        scene_tweens = []
        for item in group_items:
            start = item["start"]
            duration = item["duration"]
            name = item["name"]
            scene_tweens.append(
                f'tl.fromTo("#focus-{name}", {{ opacity: 0, scale: 0.97 }}, '
                f'{{ opacity: 1, scale: 1, duration: 0.16, ease: "power3.out" }}, {start:.3f}); '
                f'tl.to("#focus-{name}", {{ opacity: 0, duration: 0.12, ease: "power2.in" }}, '
                f'{start + duration - 0.12:.3f});'
            )
        focus_html = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"></head>
  <body>
    <template>
      <style>
        #root {{ position: absolute; inset: 0; pointer-events: none; }}
        .callout {{ position: absolute; z-index: 1; border: 3px solid #C27A00; border-radius: 7px; opacity: 0; transform-origin: center; }}
      </style>
      <div id="root" data-composition-id="{scene_id}" data-width="1920" data-height="1080">
        {''.join(item["html"] for item in group_items)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        {''.join(scene_tweens)}
        window.__timelines = window.__timelines || {{}};
        window.__timelines["{scene_id}"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
        (compositions_dir / f"{scene_id}.html").write_text(focus_html, encoding="utf-8")
        focus_hosts.append(
            f'<div id="{scene_id}" class="clip" data-composition-id="{scene_id}" '
            f'data-composition-src="compositions/{scene_id}.html" data-start="0" '
            f'data-duration="{composition_duration:.3f}" data-track-index="1" '
            f'data-track-kind="graphics" data-width="1920" data-height="1080"></div>'
        )

    for index in range(1, len(captions)):
        if captions[index - 1]["end"] > captions[index]["start"]:
            captions[index - 1]["end"] = captions[index]["start"]
    captions = [cue for cue in captions if cue["end"] > cue["start"]]

    caption_html: list[str] = []
    vtt_lines = ["WEBVTT", ""]
    for index, cue in enumerate(captions):
        start = cue["start"]
        end = min(composition_duration, cue["end"])
        if end <= start:
            continue
        safe_text = html.escape(cue["text"])
        caption_html.append(
            f'<div id="caption-{index:03d}" class="caption clip" '
            f'data-start="{start:.3f}" data-duration="{end - start:.3f}" '
            f'data-track-index="0">{safe_text}</div>'
        )
        vtt_lines.extend(
            [
                f"{format_vtt(start)} --> {format_vtt(end)}",
                cue["text"],
                "",
            ]
        )

    caption_scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"></head>
  <body>
    <template>
      <style>
        #root {{ position: absolute; inset: 0; pointer-events: none; }}
        .caption {{
          position: absolute; left: 80px; right: 80px; top: 975px; height: 78px;
          display: flex; align-items: center; justify-content: center;
          color: #17352C; font: 700 40px/1.15 Inter, Arial, sans-serif;
          letter-spacing: -0.02em; text-align: center; overflow: visible;
          white-space: normal; visibility: hidden;
        }}
      </style>
      <div id="root" data-composition-id="guide-captions" data-width="1920" data-height="1080">
        {''.join(caption_html)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        const cues = {json.dumps(captions, ensure_ascii=False)};
        cues.forEach((cue, index) => {{
          const node = document.getElementById(`caption-${{String(index).padStart(3, "0")}}`);
          const start = Math.max(0.15, cue.start);
          const end = Math.min({composition_duration:.3f}, cue.end);
          if (!node || end <= start) return;
          tl.fromTo(node, {{ opacity: 0, y: 6, visibility: "visible" }},
            {{ opacity: 1, y: 0, duration: 0.14, ease: "power4.out" }}, start);
          tl.to(node, {{ opacity: 0, y: -3, duration: 0.12, ease: "power2.in" }}, Math.max(start, end - 0.12));
          tl.set(node, {{ visibility: "hidden" }}, end);
        }});
        window.__timelines = window.__timelines || {{}};
        window.__timelines["guide-captions"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
    compositions_dir = PROJECT_ROOT / "compositions"
    compositions_dir.mkdir(parents=True, exist_ok=True)
    (compositions_dir / "captions.html").write_text(caption_scene, encoding="utf-8")
    (compositions_dir / "narration.html").write_text(narration_scene, encoding="utf-8")

    overlay_scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"></head>
  <body>
    <template>
      <style>
        #root {{ position: absolute; inset: 0; pointer-events: none; font-family: Inter, Arial, sans-serif; }}
        #rail-rule {{ position: absolute; top: 900px; left: 0; width: 1920px; height: 1px; background: #DCE7E1; }}
        #rail-title {{ position: absolute; left: 64px; top: 919px; color: #17352C; font-size: 34px; font-weight: 700; line-height: 42px; letter-spacing: -0.03em; }}
        #demo-label {{ position: absolute; right: 64px; top: 923px; color: #557064; font-size: 28px; font-weight: 600; line-height: 36px; }}
        #progress-track {{ position: absolute; left: 0; bottom: 0; width: 1920px; height: 5px; background: #DCE7E1; overflow: hidden; }}
        #progress-bar {{ width: 100%; height: 100%; background: #137253; transform-origin: left center; transform: scaleX(0); }}
      </style>
      <div id="root" data-composition-id="guide-overlays" data-width="1920" data-height="1080">
        <div id="rail-rule"></div>
        <div id="rail-title">Sampah marker</div>
        <div id="demo-label">Data ilustrasi</div>
        <div id="progress-track"><div id="progress-bar"></div></div>
        {''.join(focus_hosts)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        tl.fromTo("#progress-bar", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {composition_duration:.3f}, ease: "none" }}, 0);
        window.__timelines = window.__timelines || {{}};
        window.__timelines["guide-overlays"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
    (compositions_dir / "overlays.html").write_text(overlay_scene, encoding="utf-8")

    root_html = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=1920,height=1080">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #F7FAF8; }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}
      #product-screen {{ position: absolute; top: 0; left: 0; width: 1920px; height: 900px; object-fit: cover; z-index: 0; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{composition_duration:.3f}" data-width="1920" data-height="1080">
      <video id="product-screen" class="clip" data-start="0" data-duration="{footage_duration:.3f}" data-track-index="0" muted playsinline src="assets/footage/product-ui-workflow.mp4"></video>
      <div id="guide-overlays" class="clip" data-composition-id="guide-overlays" data-composition-src="compositions/overlays.html" data-start="0" data-duration="{composition_duration:.3f}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="guide-captions" class="clip" data-composition-id="guide-captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{composition_duration:.3f}" data-track-index="2" data-track-kind="captions" data-width="1920" data-height="1080"></div>
      <div id="guide-narration" class="clip" data-composition-id="guide-narration" data-composition-src="compositions/narration.html" data-start="0" data-duration="{composition_duration:.3f}" data-track-index="3" data-width="1920" data-height="1080"></div>
      {music_html}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
'''
    (PROJECT_ROOT / "index.html").write_text(root_html, encoding="utf-8")

    captions_dir = PROJECT_ROOT / "assets/captions"
    captions_dir.mkdir(parents=True, exist_ok=True)
    vtt = "\n".join(vtt_lines).rstrip() + "\n"
    (captions_dir / "id.vtt").write_text(vtt, encoding="utf-8")
    (captions_dir / "groups.json").write_text(json.dumps(captions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    public_video_dir = APP_ROOT / "public/videos"
    public_video_dir.mkdir(parents=True, exist_ok=True)
    (public_video_dir / "panduan-hapus-pulihkan-marker.vtt").write_text(vtt, encoding="utf-8")

    report = {
        "trim_seconds": round(trim_seconds, 3),
        "footage_duration_s": round(footage_duration, 3),
        "voice_end_s": round(voice_end, 3),
        "composition_duration_s": round(composition_duration, 3),
        "caption_cues": len(captions),
        "voice_starts": {key: round(value, 3) for key, value in voice_starts.items()},
    }
    (PROJECT_ROOT / "build-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
