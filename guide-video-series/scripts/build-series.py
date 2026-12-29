"""Assemble each guide into an editable HyperFrames project and VTT captions."""

from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import subprocess
from pathlib import Path


SERIES_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERIES_ROOT.parent
CONTENT_PATH = SERIES_ROOT / "content.json"
CAPTURE_PATH = SERIES_ROOT / "capture-manifest.json"
PROJECTS_ROOT = SERIES_ROOT / "projects"
PUBLIC_VIDEO_ROOT = REPO_ROOT / "public" / "videos"
SHARED_BGM = REPO_ROOT / "marker-trash-guide" / "assets" / "bgm" / "track.mp3"
WIDTH = 1920
HEIGHT = 1080
SCREEN_HEIGHT = 900
END_HOLD = 1.8


def timestamp(seconds: float) -> str:
    total_ms = max(0, round(seconds * 1000))
    hours, remainder = divmod(total_ms, 3_600_000)
    minutes, remainder = divmod(remainder, 60_000)
    secs, millis = divmod(remainder, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{millis:03d}"


def safe_id(value: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]", "-", value)


def cue_words(text: str) -> list[str]:
    return re.findall(r"\S+", text)


def estimated_word_durations(words: list[str], total: float) -> list[float]:
    def syllables(word: str) -> int:
        matches = re.findall(r"[aiueo]+", word.lower())
        return max(1, len(matches))

    weights = [syllables(word) for word in words]
    weight_sum = max(1, sum(weights))
    return [total * weight / weight_sum for weight in weights]


def write_vtt(guide: dict, segments: list[dict], destination: Path) -> None:
    lines = ["WEBVTT", ""]
    for index, segment in enumerate(segments, start=1):
        start = float(segment["start"])
        end = float(segment["end"])
        if segment.get("quiz"):
            end += float(segment.get("pauseAfter", 0.0))
        elif index < len(segments):
            end += min(0.18, float(segment.get("pauseAfter", 0.0)))
        lines.extend([str(index), f"{timestamp(start)} --> {timestamp(end)}", segment["text"], ""])
    destination.write_text("\n".join(lines), encoding="utf-8")


def screen_scene_html(guide: dict, segment: dict, screenshot: dict, start: float, duration: float, index: int) -> str:
    scene_id = f"screen-{safe_id(guide['id'])}-{index:02d}"
    image_path = f"assets/ui/{Path(screenshot['path']).name}"
    box = screenshot.get("targetBox") or {}
    x = max(0.0, min(WIDTH, float(box.get("x", 960)) + float(box.get("width", 0)) * 0.5))
    y = max(0.0, min(SCREEN_HEIGHT, float(box.get("y", 450)) + float(box.get("height", 0)) * 0.5))
    return f'''<div id="{scene_id}" class="screen-scene clip" data-start="{start:.3f}" data-duration="{duration:.3f}" data-track-index="0" style="position:absolute;left:0;top:0;width:{WIDTH}px;height:{SCREEN_HEIGHT}px;z-index:1;overflow:hidden;">
  <img id="{scene_id}-image" class="screen-image" src="{html.escape(image_path, quote=True)}" alt="Tangkapan layar aktual RAPI" style="position:absolute;left:0;top:0;width:{WIDTH}px;height:{SCREEN_HEIGHT}px;object-fit:cover;transform-origin:{x:.1f}px {y:.1f}px;" />
</div>'''


def write_captions(guide: dict, segments: list[dict], duration: float, destination: Path) -> None:
    cue_html = []
    cues = []
    for index, segment in enumerate(segments):
        cue_id = f"cue-{index:02d}"
        start = float(segment["start"])
        end = float(segment["end"])
        if segment.get("quiz"):
            end += float(segment.get("pauseAfter", 0.0))
        visible_end = min(duration, end + 0.14)
        words = cue_words(segment["text"])
        weights = estimated_word_durations(words, max(0.2, float(segment["end"]) - start))
        word_nodes = []
        cursor = start
        for word_index, (word, word_duration) in enumerate(zip(words, weights)):
            word_id = f"{cue_id}-word-{word_index:02d}"
            word_nodes.append(f'<span id="{word_id}" class="caption-word">{html.escape(word)}</span>')
            cues.append({"id": word_id, "start": cursor, "end": cursor + word_duration})
            cursor += word_duration
        cue_html.append(
            f'<div id="{cue_id}" class="clip caption-line" data-start="{start:.3f}" data-duration="{max(0.1, visible_end - start):.3f}" data-track-index="0">'
            f'<div id="{cue_id}-pill" class="caption-pill"><p class="caption-copy">{" ".join(word_nodes)}</p></div></div>'
        )

    timeline = []
    for index, segment in enumerate(segments):
        cue_id = f"cue-{index:02d}"
        start = float(segment["start"])
        end = float(segment["end"])
        if segment.get("quiz"):
            end += float(segment.get("pauseAfter", 0.0))
        exit_start = min(duration, end)
        timeline.append(
            f'''const line{index} = document.getElementById("{cue_id}");
            const pill{index} = document.getElementById("{cue_id}-pill");
            tl.fromTo(pill{index}, {{ autoAlpha: 0, y: 12, scale: 0.96 }}, {{ autoAlpha: 1, y: 0, scale: 1, duration: 0.20, ease: "back.out(1.4)" }}, {start:.3f});
            tl.to(pill{index}, {{ autoAlpha: 0, y: -4, duration: 0.14, ease: "power2.in" }}, {exit_start:.3f});'''
        )
    for word in cues:
        timeline.append(
            f'''tl.to("#{word['id']}", {{ color: "#D8FF4F", scale: 1.045, duration: 0.08, ease: "power2.out" }}, {word['start']:.3f});
            tl.to("#{word['id']}", {{ color: "#D6E2DB", scale: 1, duration: 0.12 }}, {min(duration, word['end']):.3f});'''
        )

    scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
    <head><meta charset="utf-8"><meta name="viewport" content="width={WIDTH},height={HEIGHT}"><script src="../assets/vendor/gsap.min.js"></script></head>
  <body>
    <template>
      <style>
        #root {{ position:absolute; inset:0; pointer-events:none; font-family:Inter,Arial,sans-serif; }}
        .caption-line {{ position:absolute; left:220px; right:220px; top:808px; height:82px; display:flex; justify-content:center; align-items:center; visibility:hidden; }}
        .caption-pill {{ display:flex; max-width:1480px; min-height:70px; padding:12px 28px; align-items:center; justify-content:center; border:2px solid #CFFF42; border-radius:22px; background:#102B22; box-shadow:0 8px 24px rgba(10,30,20,.22); opacity:0; transform-origin:50% 100%; }}
        .caption-copy {{ margin:0; color:#D6E2DB; font:700 34px/1.15 Inter,Arial,sans-serif; letter-spacing:-.025em; text-align:center; }}
        .caption-word {{ display:inline-block; padding:0 3px; color:#D6E2DB; transform-origin:center bottom; }}
      </style>
      <div id="root" data-composition-id="guide-captions" data-width="{WIDTH}" data-height="{HEIGHT}">{''.join(cue_html)}</div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
        {''.join(timeline)}
        window.__timelines = window.__timelines || {{}};
        window.__timelines["guide-captions"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
    destination.write_text(scene, encoding="utf-8")


def write_overlays(guide: dict, segments: list[dict], screenshots: list[dict], duration: float, destination: Path) -> None:
    prompt_nodes = []
    focus_nodes = []
    pointer_lines = []
    timeline = [
        f'tl.fromTo("#progress-bar", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {duration:.3f}, ease: "none" }}, 0);'
    ]
    previous_point = (WIDTH * 0.55, SCREEN_HEIGHT * 0.48)
    total = len(segments)
    microcopy = guide.get("microcopy", {})

    for index, segment in enumerate(segments):
        start = float(segment["start"])
        end = float(segment["end"])
        shot = screenshots[min(len(screenshots) - 1, round(index * max(1, len(screenshots) - 1) / max(1, total - 1)))]
        box = shot.get("targetBox") or {}
        target_x = max(10.0, min(WIDTH - 80, float(box.get("x", 960)) + float(box.get("width", 0)) * 0.50))
        target_y = max(12.0, min(SCREEN_HEIGHT - 90, float(box.get("y", 450)) + float(box.get("height", 0)) * 0.52))
        target_x -= 12
        target_y -= 10
        pointer_lines.append(
            f'''tl.set("#ui-pointer", {{ x:{previous_point[0]:.1f}, y:{previous_point[1]:.1f}, opacity:{0 if index == 0 else 1}, scale:0.82 }}, {start:.3f});
            tl.to("#ui-pointer", {{ x:{target_x:.1f}, y:{target_y:.1f}, opacity:1, scale:1, duration:0.30, ease:"power3.out" }}, {start:.3f});
            tl.to("#ui-pointer", {{ scale:0.84, duration:0.07, ease:"power2.in" }}, {start + 0.35:.3f});
            tl.to("#ui-pointer", {{ scale:1, duration:0.12, ease:"back.out(1.8)" }}, {start + 0.42:.3f});'''
        )
        previous_point = (target_x, target_y)

        if box:
            focus_id = f"focus-{index:02d}"
            x = max(0.0, float(box.get("x", 0)) - 8)
            y = max(0.0, float(box.get("y", 0)) - 8)
            width = max(24.0, float(box.get("width", 40)) + 16)
            height = max(24.0, float(box.get("height", 40)) + 16)
            focus_nodes.append(f'<div id="{focus_id}" class="focus-ring" style="left:{x:.1f}px;top:{y:.1f}px;width:{width:.1f}px;height:{height:.1f}px"></div>')
            focus_duration = min(1.25, max(0.5, end - start))
            timeline.append(
                f'''tl.fromTo("#{focus_id}", {{ opacity:0, scale:0.96 }}, {{ opacity:1, scale:1, duration:0.16, ease:"power2.out" }}, {start + 0.18:.3f});
                tl.to("#{focus_id}", {{ opacity:0, scale:1.02, duration:0.16 }}, {start + 0.18 + focus_duration:.3f});'''
            )

        if segment.get("quiz"):
            question = html.escape(str(segment["text"]))
            pause_end = min(duration, end + float(segment.get("pauseAfter", 0.0)))
            prompt_nodes.append(
                f'<div id="quiz-card" class="quiz-card"><span class="quiz-kicker">MINI CEK · PAUSE DULU</span><p>{question}</p></div>'
            )
            timeline.extend([
                f'tl.fromTo("#quiz-card", {{ autoAlpha:0, y:18, scale:0.96 }}, {{ autoAlpha:1, y:0, scale:1, duration:0.24, ease:"back.out(1.5)" }}, {start:.3f});',
                f'tl.to("#quiz-card", {{ autoAlpha:0, y:-8, duration:0.16 }}, {max(start + 0.30, pause_end - 0.18):.3f});',
            ])
        if segment.get("answer"):
            answer = html.escape(str(microcopy.get("answer", "Jawabannya ada di layar.")))
            prompt_nodes.append(f'<div id="answer-card" class="answer-card">{answer}</div>')
            timeline.extend([
                f'tl.fromTo("#answer-card", {{ autoAlpha:0, y:14, scale:0.96 }}, {{ autoAlpha:1, y:0, scale:1, duration:0.20, ease:"back.out(1.4)" }}, {start:.3f});',
                f'tl.to("#answer-card", {{ autoAlpha:0, y:-5, duration:0.14 }}, {min(duration, start + 1.6):.3f});',
            ])

    title = html.escape(guide["title"])
    scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
    <head><meta charset="utf-8"><meta name="viewport" content="width={WIDTH},height={HEIGHT}"><script src="../assets/vendor/gsap.min.js"></script></head>
  <body>
    <template>
      <style>
        #root {{ position:absolute; inset:0; pointer-events:none; font-family:Inter,Arial,sans-serif; }}
        #rail-rule {{ position:absolute; top:900px; left:0; width:1920px; height:1px; background:#DCE7E1; }}
        #rail-title {{ position:absolute; left:200px; top:917px; color:#17352C; font-size:31px; font-weight:700; line-height:40px; letter-spacing:-.03em; max-width:1040px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }}
        #demo-label {{ position:absolute; right:200px; top:921px; color:#557064; font-size:28px; font-weight:700; line-height:32px; letter-spacing:.04em; }}
        #progress-track {{ position:absolute; left:0; bottom:0; width:1920px; height:5px; background:#DCE7E1; overflow:hidden; }}
        #progress-bar {{ width:100%; height:100%; background:#137253; transform:scaleX(0); transform-origin:left center; }}
        .focus-ring {{ position:absolute; z-index:30; border:3px solid #CFFF42; border-radius:12px; box-shadow:0 0 0 4px rgba(207,255,66,.18),0 0 26px rgba(207,255,66,.72); opacity:0; }}
        #cursor-actor {{ position:absolute; inset:0; z-index:80; pointer-events:none; }}
        #ui-pointer {{ position:absolute; left:0; top:0; width:62px; height:78px; fill:#D8FF4F; stroke:#102B22; stroke-width:1.6; stroke-linejoin:round; stroke-linecap:round; filter:drop-shadow(0 4px 4px rgba(0,0,0,.42)); transform-origin:20.83% 12.5%; }}
        #ui-pointer svg {{ width:100%; height:100%; display:block; overflow:visible; }}
        .quiz-card,.answer-card {{ position:absolute; left:200px; top:128px; max-width:620px; border-radius:18px; padding:18px 22px; box-shadow:0 16px 36px rgba(9,32,22,.28); opacity:0; visibility:hidden; }}
        .quiz-card {{ border:2px solid #CFFF42; background:#102B22; color:#F4FFE3; }}
        .quiz-kicker {{ color:#D8FF4F; font-size:28px; font-weight:900; letter-spacing:.09em; }}
        .quiz-card p {{ margin:8px 0 0; font-size:30px; font-weight:800; line-height:1.2; }}
        .answer-card {{ border:2px solid #F5BD4F; background:#FFF7E5; color:#422D05; font-size:28px; font-weight:800; }}
      </style>
      <div id="root" data-composition-id="guide-overlays" data-width="{WIDTH}" data-height="{HEIGHT}">
        <div id="rail-rule"></div><div id="rail-title">{title}</div><div id="demo-label">DATA DEMO · DUMAI</div>
        <div id="progress-track"><div id="progress-bar"></div></div>
        {''.join(focus_nodes)}
        {''.join(prompt_nodes)}
        <div id="cursor-actor"><div id="ui-pointer" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 3 L5 19 L9 15 L12 22 L15 20.5 L11.5 14 L18 14 Z" /></svg></div></div>
      </div>
      <script>
        const tl = gsap.timeline({{ paused:true }});
        {''.join(timeline)}
        {''.join(pointer_lines)}
        window.__timelines = window.__timelines || {{}};
        window.__timelines["guide-overlays"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
    destination.write_text(scene, encoding="utf-8")


def write_screen_composition(screenshot: dict, duration: float, destination: Path) -> None:
    image_path = f"../assets/ui/{Path(screenshot['path']).name}"
    box = screenshot.get("targetBox") or {}
    focal_x = max(0.0, min(WIDTH, float(box.get("x", WIDTH / 2)) + float(box.get("width", 0)) * 0.5))
    focal_y = max(0.0, min(SCREEN_HEIGHT, float(box.get("y", SCREEN_HEIGHT / 2)) + float(box.get("height", 0)) * 0.5))
    scene = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head><meta charset="utf-8"><meta name="viewport" content="width={WIDTH},height={HEIGHT}"><script src="../assets/vendor/gsap.min.js"></script></head>
  <body>
    <template>
      <style>
        #root {{ position:absolute; inset:0; width:{WIDTH}px; height:{HEIGHT}px; overflow:hidden; background:#F7FAF8; }}
        #scene-visual {{ position:absolute; inset:0; width:{WIDTH}px; height:{HEIGHT}px; overflow:hidden; opacity:0; transform-origin:{focal_x:.1f}px {focal_y:.1f}px; }}
        #ui-shot {{ position:absolute; left:0; top:0; width:{WIDTH}px; height:{SCREEN_HEIGHT}px; object-fit:cover; }}
      </style>
      <div id="root" data-composition-id="screen-scene" data-width="{WIDTH}" data-height="{HEIGHT}">
        <div id="scene-visual" data-layout-allow-overflow>
          <img id="ui-shot" class="clip" data-start="0" data-duration="{duration:.3f}" data-track-index="0" src="{html.escape(image_path, quote=True)}" alt="Tangkapan layar aplikasi RAPI" />
        </div>
      </div>
      <script>
        const tl = gsap.timeline({{ paused:true }});
        tl.fromTo("#scene-visual", {{ opacity:0, scale:1.018 }}, {{ opacity:1, scale:1, duration:0.24, ease:"power2.out" }}, 0);
        tl.to("#scene-visual", {{ scale:1.035, duration:{max(0.8, duration - 0.24):.3f}, ease:"sine.inOut" }}, 0.24);
        window.__timelines = window.__timelines || {{}};
        window.__timelines["screen-scene"] = tl;
        tl.seek(0);
      </script>
    </template>
  </body>
</html>
'''
    destination.write_text(scene, encoding="utf-8")


def screen_slots(segments: list[dict], screenshots: list[dict], duration: float) -> list[dict]:
    slots: list[dict] = []
    seen: set[int] = set()
    for segment_index, segment in enumerate(segments):
        shot_index = min(
            len(screenshots) - 1,
            round(segment_index * max(1, len(screenshots) - 1) / max(1, len(segments) - 1)),
        )
        if shot_index in seen:
            continue
        seen.add(shot_index)
        slots.append({"index": shot_index, "start": float(segment["start"]), "screenshot": screenshots[shot_index]})
    for index, slot in enumerate(slots):
        next_start = slots[index + 1]["start"] if index + 1 < len(slots) else duration
        slot["duration"] = max(0.5, duration - slot["start"] if index + 1 == len(slots) else next_start - slot["start"] + 0.22)
    return slots


def write_project(guide: dict, capture: list[dict], project: Path) -> dict:
    voice_dir = project / "assets" / "voice"
    voice_meta = json.loads((voice_dir / "segments.json").read_text(encoding="utf-8"))
    segments = voice_meta["segments"]
    duration = float(voice_meta["duration"]) + END_HOLD
    project_ui = project / "assets" / "ui"
    project_ui.mkdir(parents=True, exist_ok=True)
    project_bgm = project / "assets" / "bgm"
    project_bgm.mkdir(parents=True, exist_ok=True)
    if not SHARED_BGM.is_file():
        raise SystemExit(f"The existing guide music bed is missing: {SHARED_BGM}")
    shutil.copyfile(SHARED_BGM, project_bgm / "track.mp3")
    project_vendor = project / "assets" / "vendor"
    project_vendor.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SERIES_ROOT / "assets" / "vendor" / "gsap.min.js", project_vendor / "gsap.min.js")

    screenshots = []
    for index, item in enumerate(capture, start=1):
        source = SERIES_ROOT / item["path"]
        filename = f"scene-{index:02d}.png"
        destination = project_ui / filename
        shutil.copyfile(source, destination)
        screenshots.append({**item, "path": f"assets/ui/{filename}"})

    compositions = project / "compositions"
    compositions.mkdir(parents=True, exist_ok=True)
    slots = screen_slots(segments, screenshots, duration)
    screen_clips = []
    root_timeline = []
    for ordinal, slot in enumerate(slots, start=1):
        screenshot = slot["screenshot"]
        clip_id = f"screen-{ordinal:02d}"
        start = slot["start"]
        clip_duration = slot["duration"]
        write_screen_composition(screenshot, clip_duration, compositions / f"{clip_id}.html")
        screen_clips.append(
            f'''<div id="{clip_id}" class="clip" data-composition-id="{clip_id}" data-composition-src="compositions/{clip_id}.html" data-start="{start:.3f}" data-duration="{clip_duration:.3f}" data-track-index="0" data-track-kind="graphics" data-width="{WIDTH}" data-height="{HEIGHT}" style="position:absolute;inset:0;z-index:{ordinal};"></div>'''
        )

    main = f'''<!doctype html>
<html lang="id" data-resolution="landscape">
  <head>
    <meta charset="utf-8"><meta name="viewport" content="width={WIDTH},height={HEIGHT}">
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * {{ box-sizing:border-box; }} html,body {{ margin:0;width:{WIDTH}px;height:{HEIGHT}px;overflow:hidden;background:#F7FAF8; }}
      #root {{ position:relative;width:{WIDTH}px;height:{HEIGHT}px;overflow:hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{duration:.3f}" data-width="{WIDTH}" data-height="{HEIGHT}">
      {''.join(screen_clips)}
      <div id="guide-overlays" class="clip" data-composition-id="guide-overlays" data-composition-src="compositions/overlays.html" data-start="0" data-duration="{duration:.3f}" data-track-index="1" data-track-kind="graphics" data-width="{WIDTH}" data-height="{HEIGHT}" style="position:absolute;inset:0;z-index:100;"></div>
      <div id="guide-captions" class="clip" data-composition-id="guide-captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{duration:.3f}" data-track-index="2" data-track-kind="captions" data-width="{WIDTH}" data-height="{HEIGHT}" style="position:absolute;inset:0;z-index:110;"></div>
      <audio id="guide-narration" class="clip" data-start="0" data-duration="{float(voice_meta['duration']):.3f}" data-track-index="3" data-volume="1" src="assets/voice/narration.wav"></audio>
      <audio id="guide-music" class="clip" data-start="0" data-duration="{min(duration, 37.0):.3f}" data-track-index="4" data-volume="0.043" data-fade-in="0.4" data-fade-out="1.5" src="assets/bgm/track.mp3"></audio>
    </div>
    <script>
      const tl = gsap.timeline({{ paused:true }});
      {''.join(root_timeline)}
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
'''
    main = re.sub(r"(?m)^[\t ]+$", "", main).rstrip() + "\n"
    (project / "index.html").write_text(main, encoding="utf-8")
    write_captions(guide, segments, duration, compositions / "captions.html")
    write_overlays(guide, segments, screenshots, duration, compositions / "overlays.html")
    (project / "hyperframes.json").write_text(json.dumps({
        "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
        "registry": "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
        "paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"},
    }, indent=2) + "\n", encoding="utf-8")
    (project / "meta.json").write_text(json.dumps({"title": guide["title"], "language": "id", "provider": "Kokoro-82M local", "duration": round(duration, 3), "fps": 30, "width": WIDTH, "height": HEIGHT}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    vtt_path = PUBLIC_VIDEO_ROOT / f"panduan-{guide['id']}.vtt"
    vtt_path.parent.mkdir(parents=True, exist_ok=True)
    write_vtt(guide, segments, vtt_path)
    return {"id": guide["id"], "title": guide["title"], "project": str(project.relative_to(SERIES_ROOT)), "duration": round(duration, 3), "voiceDuration": voice_meta["duration"], "screenshots": len(screenshots), "vtt": str(vtt_path.relative_to(REPO_ROOT))}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--guide", help="Build one guide project; defaults to all eight.")
    args = parser.parse_args()
    content = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    capture_manifest = json.loads(CAPTURE_PATH.read_text(encoding="utf-8"))
    manifest = []
    for guide in content["series"]:
        if args.guide and guide["id"] != args.guide:
            continue
        shots = capture_manifest.get(guide["id"], [])
        if not shots:
            raise SystemExit(f"No product UI screenshots captured for {guide['id']}.")
        missing = [shot["path"] for shot in shots if not (SERIES_ROOT / shot["path"]).is_file()]
        if missing:
            raise SystemExit(f"Missing product UI captures for {guide['id']}: {missing}")
        project = PROJECTS_ROOT / guide["id"]
        manifest.append(write_project(guide, shots, project))
    output_path = SERIES_ROOT / "build-manifest.json"
    output_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
