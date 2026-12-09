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
INTERACTION_PAUSE_SECONDS = 2.2
PAUSE_INSERT_LEAD_SECONDS = 0.3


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
        words = [dict(word) for word in current]
        text = " ".join(word["text"] for word in words)
        start = max(0.15, offset + float(words[0]["start"]) - 0.12)
        end = offset + float(words[-1]["end"]) + 0.28
        groups.append({"text": text, "start": start, "end": end, "words": words})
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
    pause_cut_source_time = float(marks["permanent_checkbox"]["t"]) - PAUSE_INSERT_LEAD_SECONDS

    def relative_mark(name: str) -> float:
        mark = marks.get(name, {})
        timestamp = float(mark.get("t", trim_seconds))
        pause_shift = INTERACTION_PAUSE_SECONDS if timestamp >= pause_cut_source_time else 0.0
        return max(0.0, timestamp - trim_seconds + pause_shift)

    footage_filter = (
        f"[0:v]trim=start={trim_seconds:.6f}:end={pause_cut_source_time:.6f},"
        f"setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={INTERACTION_PAUSE_SECONDS:.3f}[before];"
        f"[0:v]trim=start={pause_cut_source_time:.6f},setpts=PTS-STARTPTS[after];"
        "[before][after]concat=n=2:v=1:a=0,fps=30,format=yuv420p[outv]"
    )
    subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(footage_webm),
            "-filter_complex", footage_filter, "-map", "[outv]", "-an",
            "-c:v", "libx264", "-preset", "slow", "-crf", "21",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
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
            gap = INTRO_GAP_SECONDS if voice_id == "intro" else GAP_SECONDS
            if voice_id == "restore":
                gap += INTERACTION_PAUSE_SECONDS
            offset += float(voice["duration_s"]) + gap
        else:
            offset += float(voice["duration_s"])

    voice_end = offset
    footage_duration = duration_seconds(footage_mp4)
    composition_duration = max(footage_duration, voice_end + 2.0)
    music = audio.get("bgm")
    music_html = ""
    if music and music.get("path"):
        music_path = PROJECT_ROOT / str(music["path"])
        music_duration = min(composition_duration, duration_seconds(music_path))
        music_html = (
            f'<audio id="music-bed" class="clip" data-start="0" '
            f'data-duration="{music_duration:.3f}" data-track-index="3" '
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
        ("incident_checkbox", 0.85, 10),
        ("bulk_delete_button", 1.05, 8),
        ("kelola_menu", 0.9, 8),
        ("trash_menu_item", 0.9, 8),
        ("restore_checkbox", 0.8, 10),
        ("restore_button", 1.15, 8),
        ("permanent_checkbox", 0.9, 10),
        ("permanent_button", 1.2, 8),
        ("kelola_menu_audit", 0.9, 8),
        ("audit_menu_item", 0.9, 8),
        ("activity_log", 1.35, 8),
    ]
    focus_group_for = {
        "incident_checkbox": "delete",
        "bulk_delete_button": "delete",
        "kelola_menu": "trash",
        "trash_menu_item": "trash",
        "restore_checkbox": "restore",
        "restore_button": "restore",
        "permanent_checkbox": "audit_delete",
        "permanent_button": "audit_delete",
        "kelola_menu_audit": "audit_navigation",
        "audit_menu_item": "audit_navigation",
        "activity_log": "audit_navigation",
    }
    focus_groups: dict[str, list[dict]] = {
        "delete": [],
        "trash": [],
        "restore": [],
        "audit_delete": [],
        "audit_navigation": [],
    }
    for name, visible_duration, padding in highlight_specs:
        mark = marks.get(name)
        if not mark or not mark.get("box"):
            continue
        box = mark["box"]
        start = relative_mark(name)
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

    cursor_specs = [
        ("incident_checkbox", "after"),
        ("bulk_delete_button", "before"),
        ("kelola_menu", "before"),
        ("trash_menu_item", "before"),
        ("restore_checkbox", "after"),
        ("restore_button", "before"),
        ("permanent_checkbox", "after"),
        ("permanent_button", "before"),
        ("kelola_menu_audit", "before"),
        ("audit_menu_item", "before"),
        ("activity_log", "after"),
    ]
    cursor_events: list[dict] = []
    for name, phase in cursor_specs:
        mark = marks.get(name)
        if not mark or not mark.get("box"):
            continue
        box = mark["box"]
        action_time = relative_mark(name)
        click_time = action_time + (0.06 if phase == "before" else -0.08)
        cursor_events.append(
            {
                "name": name,
                "x": float(box["x"]) + float(box["width"]) / 2,
                "y": float(box["y"]) + float(box["height"]) / 2,
                "arrival": max(0.0, click_time - 0.12),
                "click": max(0.0, click_time),
            }
        )

    cursor_tweens: list[str] = []
    cursor_html = ""
    if cursor_events:
        cursor_start = max(0.0, cursor_events[0]["arrival"] - 0.38)
        cursor_end = min(composition_duration, cursor_events[-1]["click"] + 0.75)
        cursor_html = (
            f'<div id="cursor-actor" class="clip" data-layout-allow-occlusion data-start="{cursor_start:.3f}" '
            f'data-duration="{max(0.1, cursor_end - cursor_start):.3f}" data-track-index="1">'
            '<div id="ui-pointer" aria-hidden="true">'
            '<svg viewBox="0 0 24 24" focusable="false">'
            '<path d="M5 3 L5 19 L9 15 L12 22 L15 20.5 L11.5 14 L18 14 Z" />'
            '</svg></div></div>'
        )
        previous: dict | None = None
        for event in cursor_events:
            arrival = event["arrival"]
            if previous is None:
                move_duration = 0.34
                move_start = max(cursor_start, arrival - move_duration)
                origin_x = max(0.0, event["x"] - 180.0)
                origin_y = min(860.0, event["y"] + 130.0)
                cursor_tweens.append(
                    f'tl.set("#ui-pointer", {{ x: {origin_x:.2f}, y: {origin_y:.2f}, opacity: 0, scale: 0.76 }}); '
                    f'tl.to("#ui-pointer", {{ x: {event["x"] - 13:.2f}, y: {event["y"] - 10:.2f}, '
                    f'opacity: 1, scale: 1, duration: {move_duration:.2f}, ease: "power3.out" }}, {move_start:.3f});'
                )
            else:
                move_start = max(previous["click"] + 0.2, arrival - 0.32)
                move_duration = max(0.12, arrival - move_start)
                cursor_tweens.append(
                    f'tl.to("#ui-pointer", {{ x: {event["x"] - 13:.2f}, y: {event["y"] - 10:.2f}, '
                    f'duration: {move_duration:.2f}, ease: "power3.inOut" }}, {move_start:.3f});'
                )
            cursor_tweens.append(
                f'tl.to("#ui-pointer", {{ scale: 0.84, duration: 0.07, ease: "power2.in" }}, {event["click"]:.3f}); '
                f'tl.to("#ui-pointer", {{ scale: 1, duration: 0.14, ease: "back.out(1.8)" }}, {event["click"] + 0.07:.3f});'
            )
            previous = event
        cursor_exit = min(composition_duration, cursor_events[-1]["click"] + 0.65)
        cursor_tweens.append(
            f'tl.to("#ui-pointer", {{ y: -120, opacity: 0, duration: 0.22, ease: "power2.in" }}, {cursor_exit:.3f});'
        )

    prompt_specs = [
        {
            "id": "soft-delete-prompt",
            "start": relative_mark("moved_to_trash") + 0.12,
            "duration": 2.1,
            "tone": "lime",
            "eyebrow": "STATUS",
            "title": "Belum permanen.",
            "body": "Datanya masuk Sampah dulu.",
            "motion": "left",
        },
        {
            "id": "restore-question",
            "start": relative_mark("trash_list") + 0.25,
            "duration": 2.75,
            "tone": "lime",
            "eyebrow": "TEBAK DULU",
            "title": "Bisa balik?",
            "body": "Pikirin sebentar…",
            "answer": "Bisa. Tinggal pulihkan.",
            "motion": "tilt",
        },
        {
            "id": "permanent-pause",
            "start": voice_starts["restore"] + float(voice_records["restore"]["duration_s"]) + GAP_SECONDS,
            "duration": 2.0,
            "tone": "amber",
            "eyebrow": "PAUSE DULU · 2 DETIK",
            "title": "Cek sekali lagi.",
            "body": "Hapus permanen nggak bisa dipulihkan.",
            "motion": "settle",
        },
        {
            "id": "audit-prompt",
            "start": relative_mark("activity_log") + 0.08,
            "duration": 1.8,
            "tone": "lime",
            "eyebrow": "GOOD TO KNOW",
            "title": "Jejaknya tetap ada.",
            "body": "Cek di Log Aktivitas.",
            "motion": "drop",
        },
    ]
    prompt_html: dict[str, list[str]] = {"guide": [], "guardrails": []}
    prompt_tweens: dict[str, list[str]] = {"guide": [], "guardrails": []}
    for prompt in prompt_specs:
        start = float(prompt["start"])
        duration = min(float(prompt["duration"]), max(0.1, composition_duration - start))
        end = start + duration
        prompt_id = str(prompt["id"])
        prompt_group = "guide" if prompt_id in ("soft-delete-prompt", "restore-question") else "guardrails"
        answer_html = (
            f'<div id="{prompt_id}-answer" class="prompt-answer">{html.escape(str(prompt["answer"]))}</div>'
            if prompt.get("answer")
            else ""
        )
        prompt_html[prompt_group].append(
            f'<div id="{prompt_id}" class="prompt-clip clip" data-layout-allow-occlusion data-start="{start:.3f}" '
            f'data-duration="{duration:.3f}" data-track-index="1" data-tone="{prompt["tone"]}">'
            f'<div id="{prompt_id}-card" class="prompt-card">'
            f'<div class="prompt-eyebrow">{html.escape(str(prompt["eyebrow"]))}</div>'
            f'<div class="prompt-title">{html.escape(str(prompt["title"]))}</div>'
            f'<div id="{prompt_id}-body" class="prompt-body">{html.escape(str(prompt["body"]))}</div>'
            f'{answer_html}'
            f'<div class="prompt-progress"><div id="{prompt_id}-progress-fill"></div></div>'
            f'</div></div>'
        )

        card = f"#{prompt_id}-card"
        motion = str(prompt["motion"])
        if motion == "left":
            prompt_tweens[prompt_group].append(
                f'tl.fromTo("{card}", {{ opacity: 0, x: -30, scale: 0.93 }}, '
                f'{{ opacity: 1, x: 0, scale: 1, duration: 0.28, ease: "back.out(1.4)" }}, {start:.3f});'
            )
        elif motion == "tilt":
            prompt_tweens[prompt_group].append(
                f'tl.fromTo("{card}", {{ opacity: 0, y: 18, rotation: -2.5, scale: 0.94 }}, '
                f'{{ opacity: 1, y: 0, rotation: 0, scale: 1, duration: 0.30, ease: "back.out(1.5)" }}, {start:.3f});'
            )
        elif motion == "settle":
            prompt_tweens[prompt_group].append(
                f'tl.fromTo("{card}", {{ opacity: 0, x: -16, scale: 0.96 }}, '
                f'{{ opacity: 1, x: 0, scale: 1, duration: 0.25, ease: "power3.out" }}, {start:.3f});'
            )
        else:
            prompt_tweens[prompt_group].append(
                f'tl.fromTo("{card}", {{ opacity: 0, y: -16 }}, '
                f'{{ opacity: 1, y: 0, duration: 0.24, ease: "power3.out" }}, {start:.3f});'
            )
        prompt_tweens[prompt_group].append(
            f'tl.to("{card}", {{ opacity: 0, y: -5, duration: 0.15, ease: "power2.in" }}, {max(start, end - 0.15):.3f});'
        )
        progress_duration = 1.2 if prompt.get("answer") else min(2.0, duration - 0.25)
        if progress_duration > 0:
            prompt_tweens[prompt_group].append(
                f'tl.fromTo("#{prompt_id}-progress-fill", {{ scaleX: 0 }}, '
                f'{{ scaleX: 1, duration: {progress_duration:.2f}, ease: "none" }}, {start + 0.30:.3f});'
            )
        if prompt.get("answer"):
            prompt_tweens[prompt_group].append(
                f'tl.fromTo("#{prompt_id}-answer", {{ opacity: 0, y: 8 }}, '
                f'{{ opacity: 1, y: 0, duration: 0.18, ease: "power3.out" }}, {start + 1.34:.3f});'
            )

    prompt_css = """#root { position: absolute; inset: 0; pointer-events: none; font-family: Inter, Arial, sans-serif; }
.prompt-clip { position: absolute; left: 64px; top: 625px; width: 540px; height: 250px; z-index: 50; pointer-events: none; }
.prompt-card { width: 100%; min-height: 176px; padding: 22px 28px 30px; border: 2px solid #CFFF42; border-radius: 20px; background: #102B22; color: #F5FAF6; box-shadow: 0 16px 40px rgba(9,31,22,.28); opacity: 0; transform-origin: left center; }
.prompt-clip[data-tone="amber"] .prompt-card { border-color: #F0A32A; background: #FFF4D8; color: #30250E; }
.prompt-eyebrow { color: #D8FF4F; font-size: 28px; font-weight: 800; line-height: 1.12; letter-spacing: .08em; }
.prompt-clip[data-tone="amber"] .prompt-eyebrow { color: #9A5600; }
.prompt-title { margin-top: 8px; font-size: 42px; font-weight: 800; line-height: 1.02; letter-spacing: -.04em; }
.prompt-body, .prompt-answer { margin-top: 9px; font-size: 30px; font-weight: 600; line-height: 1.22; }
#restore-question-card { min-height: 240px; }
.prompt-answer { position: absolute; left: 28px; bottom: 31px; color: #D8FF4F; opacity: 0; }
.prompt-clip[data-tone="amber"] .prompt-answer { color: #8D5000; }
.prompt-progress { position: absolute; left: 28px; right: 28px; bottom: 16px; height: 4px; border-radius: 9px; background: rgba(255,255,255,.22); overflow: hidden; }
.prompt-clip[data-tone="amber"] .prompt-progress { background: rgba(48,37,14,.16); }
.prompt-progress > div { width: 100%; height: 100%; border-radius: inherit; background: #D8FF4F; transform: scaleX(0); transform-origin: left center; }
.prompt-clip[data-tone="amber"] .prompt-progress > div { background: #C77800; }"""
    prompt_hosts: list[str] = []
    for prompt_group, group_html in prompt_html.items():
        scene_id = f"prompt-{prompt_group}"
        prompt_scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"></head>
  <body><template>
    <style>{prompt_css}</style>
    <div id="root" data-composition-id="{scene_id}" data-width="1920" data-height="1080">
      {''.join(group_html)}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      {''.join(prompt_tweens[prompt_group])}
      window.__timelines = window.__timelines || {{}};
      window.__timelines["{scene_id}"] = tl;
      tl.seek(0);
    </script>
  </template></body>
</html>'''
        (compositions_dir / f"{scene_id}.html").write_text(prompt_scene, encoding="utf-8")
        prompt_hosts.append(
            f'<div id="{scene_id}" class="clip" data-composition-id="{scene_id}" '
            f'data-composition-src="compositions/{scene_id}.html" data-start="0" '
            f'data-duration="{composition_duration:.3f}" data-track-index="1" '
            f'data-track-kind="graphics" data-width="1920" data-height="1080"></div>'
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
        .callout {{ position: absolute; z-index: 1; border: 3px solid #276749; border-radius: 8px; box-shadow: 0 0 0 5px rgba(205,255,65,.36), 0 0 22px rgba(137,191,35,.28); opacity: 0; transform-origin: center; }}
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
        word_html = " ".join(
            f'<span id="caption-word-{index:03d}-{word_index:02d}" class="caption-word">{html.escape(str(word["text"]))}</span>'
            for word_index, word in enumerate(cue.get("words", []))
        )
        caption_html.append(
            f'<div id="caption-{index:03d}" class="caption clip" '
            f'data-start="{start:.3f}" data-duration="{end - start:.3f}" '
            f'data-track-index="0"><div id="caption-pill-{index:03d}" class="caption-pill">'
            f'<span class="caption-copy">{word_html or safe_text}</span></div></div>'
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
        .caption {{ position: absolute; left: 230px; right: 230px; top: 963px; min-height: 82px; display: flex; align-items: center; justify-content: center; overflow: visible; pointer-events: none; }}
        .caption-pill {{ display: inline-flex; align-items: center; justify-content: center; min-height: 68px; max-width: 1460px; padding: 12px 28px; border: 2px solid #CFFF42; border-radius: 22px; background: rgba(16, 43, 34, .98); box-shadow: 0 8px 24px rgba(10, 30, 20, .2); opacity: 0; transform-origin: 50% 100%; }}
        .caption-copy {{ display: flex; align-items: center; justify-content: center; flex-wrap: wrap; column-gap: 12px; color: #D6E2DB; font: 700 38px/1.12 Inter, Arial, sans-serif; letter-spacing: -.025em; text-align: center; white-space: normal; }}
        .caption-word {{ display: inline-block; color: #D6E2DB; transform-origin: center bottom; }}
      </style>
      <div id="root" data-composition-id="guide-captions" data-width="1920" data-height="1080">
        {''.join(caption_html)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        const cues = {json.dumps(captions, ensure_ascii=False)};
        cues.forEach((cue, index) => {{
          const node = document.getElementById(`caption-${{String(index).padStart(3, "0")}}`);
          const pill = document.getElementById(`caption-pill-${{String(index).padStart(3, "0")}}`);
          const start = Math.max(0.15, cue.start);
          const end = Math.min({composition_duration:.3f}, cue.end);
          if (!node || !pill || end <= start) return;
          tl.set(pill, {{ visibility: "visible" }}, start);
          tl.fromTo(pill, {{ opacity: 0, y: 12, scale: 0.94 }},
            {{ opacity: 1, y: 0, scale: 1, duration: 0.2, ease: "back.out(1.45)" }}, start);
          tl.to(pill, {{ opacity: 0, y: -4, duration: 0.12, ease: "power2.in" }}, Math.max(start, end - 0.12));
          (cue.words || []).forEach((word, wordIndex) => {{
            const activeWord = document.getElementById(`caption-word-${{String(index).padStart(3, "0")}}-${{String(wordIndex).padStart(2, "0")}}`);
            if (!activeWord) return;
            const wordStart = Math.max(start, word.start - 0.04);
            const wordEnd = Math.min(end, word.end);
            tl.set(activeWord, {{ color: "#D6E2DB", scale: 1 }}, start);
            tl.to(activeWord, {{ color: "#D8FF4F", scale: 1.045, duration: 0.1, ease: "power2.out" }}, wordStart);
            tl.to(activeWord, {{ color: "#D6E2DB", scale: 1, duration: 0.1, ease: "power2.in" }}, Math.max(wordStart + 0.1, wordEnd));
          }});
          tl.set(pill, {{ opacity: 0, visibility: "hidden" }}, end);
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
        #cursor-actor {{ position: absolute; inset: 0; z-index: 80; overflow: visible; pointer-events: none; }}
        #ui-pointer {{ position: absolute; left: 0; top: 0; width: 62px; height: 78px; fill: #D8FF4F; stroke: #102B22; stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; filter: drop-shadow(0 4px 4px rgba(0,0,0,.42)); transform-origin: 20.83% 12.5%; }}
        #ui-pointer svg {{ width: 100%; height: 100%; display: block; overflow: visible; }}
      </style>
      <div id="root" data-composition-id="guide-overlays" data-width="1920" data-height="1080">
        <div id="rail-rule"></div>
        <div id="rail-title">Sampah marker</div>
        <div id="demo-label">Data ilustrasi</div>
        <div id="progress-track"><div id="progress-bar"></div></div>
        {''.join(prompt_hosts)}
        {cursor_html}
        {''.join(focus_hosts)}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        tl.fromTo("#progress-bar", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {composition_duration:.3f}, ease: "none" }}, 0);
        {''.join(cursor_tweens)}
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
