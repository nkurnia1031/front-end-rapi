"""Assemble all 8 interactive mock-UI HTML/CSS/GSAP guide projects."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from mock_ui_shell import wrap_html_document
from scenes_part1 import (
    scene_manage_incident,
    scene_member_tracking,
    scene_operator_tracking,
    scene_report_incident,
)
from scenes_part2 import (
    scene_custom_markers,
    scene_logs_reports,
    scene_map_resources,
    scene_members_access,
)


SERIES_ROOT = SCRIPTS_DIR.parent
CONTENT_PATH = SERIES_ROOT / "content.json"
PROJECTS_ROOT = SERIES_ROOT / "projects"

SCENE_BUILDERS = {
    "report-incident": scene_report_incident,
    "manage-incident": scene_manage_incident,
    "member-tracking": scene_member_tracking,
    "operator-tracking": scene_operator_tracking,
    "map-resources": scene_map_resources,
    "custom-markers": scene_custom_markers,
    "members-access": scene_members_access,
    "logs-reports": scene_logs_reports,
}


def build_projects(guide_ids: list[str] | None = None) -> None:
    content = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    selected = [g for g in content["series"] if not guide_ids or g["id"] in guide_ids]
    if not selected:
        raise SystemExit(f"No guides match: {', '.join(guide_ids or [])}")

    for guide in selected:
        gid = guide["id"]
        proj_dir = PROJECTS_ROOT / gid
        seg_path = proj_dir / "assets" / "voice" / "segments.json"
        if not seg_path.is_file():
            raise SystemExit(f"Missing voice segments metadata: {seg_path}. Run edge-tts-id.py first.")
        voice_meta = json.loads(seg_path.read_text(encoding="utf-8"))
        duration = float(voice_meta["duration"])
        segments = voice_meta["segments"]

        builder = SCENE_BUILDERS[gid]
        stage_html, extra_css, scene_js = builder()
        doc = wrap_html_document(
            guide_id=gid,
            title=guide["title"],
            duration=duration,
            stage_html=stage_html,
            extra_css=extra_css,
            scene_js=scene_js,
            segments=segments,
        )
        out_html = proj_dir / "index.html"
        out_html.write_text(doc, encoding="utf-8")
        print(f"[BUILD] {gid}: {duration:.2f}s -> {out_html}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--guide", action="append", help="Build specific guide id(s).")
    args = parser.parse_args()
    build_projects(args.guide)


if __name__ == "__main__":
    main()
