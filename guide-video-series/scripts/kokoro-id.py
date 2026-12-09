"""Synthesize the Indonesian guide scripts locally with Kokoro-82M."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


REPO_ROOT = Path(__file__).resolve().parents[2]
SERIES_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MODEL_ROOT = Path.home() / ".cache" / "hyperframes" / "tts"


def synthesize(content_path: Path, guide_ids: list[str] | None, output_root: Path, model_path: Path, voices_path: Path) -> None:
    content = json.loads(content_path.read_text(encoding="utf-8"))
    voice = str(content.get("voice", "af_heart"))
    model = Kokoro(str(model_path), str(voices_path))
    sample_rate: int | None = None
    selected = [item for item in content["series"] if not guide_ids or item["id"] in guide_ids]
    if not selected:
        raise SystemExit(f"No guides match: {', '.join(guide_ids or [])}")

    for guide in selected:
        clips: list[np.ndarray] = []
        segment_records: list[dict] = []
        cursor_seconds = 0.0
        destination = output_root / guide["id"] / "assets" / "voice"
        destination.mkdir(parents=True, exist_ok=True)

        for index, segment in enumerate(guide["segments"]):
            audio, rate = model.create(
                segment["text"],
                voice,
                speed=0.96,
                lang="id",
                sentence_pause=0.25,
                clause_pause=0.10,
            )
            if sample_rate is not None and sample_rate != rate:
                raise RuntimeError(f"Sample rate changed from {sample_rate} to {rate}.")
            sample_rate = rate
            start = cursor_seconds
            duration = len(audio) / rate
            end = start + duration
            segment_records.append({
                "id": segment["id"],
                "text": segment["text"],
                "start": round(start, 4),
                "end": round(end, 4),
                "duration": round(duration, 4),
                "pauseAfter": float(segment.get("pauseAfter", 0.38 if index < len(guide["segments"]) - 1 else 0)),
                "quiz": bool(segment.get("quiz")),
                "answer": bool(segment.get("answer")),
            })
            clips.append(audio.astype(np.float32, copy=False))
            cursor_seconds = end
            pause_after = segment_records[-1]["pauseAfter"]
            if pause_after:
                silence = np.zeros(round(rate * pause_after), dtype=np.float32)
                clips.append(silence)
                cursor_seconds += len(silence) / rate

        if sample_rate is None:
            raise RuntimeError(f"No speech segments in {guide['id']}.")
        combined = np.concatenate(clips)
        sf.write(destination / "narration.wav", combined, sample_rate, subtype="PCM_16")
        meta = {
            "provider": "Kokoro-82M local",
            "voice": voice,
            "language": "id (eSpeak phonemizer)",
            "sampleRate": sample_rate,
            "duration": round(len(combined) / sample_rate, 4),
            "segments": segment_records,
        }
        (destination / "segments.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{guide['id']}: {meta['duration']:.2f}s Kokoro narration → {destination / 'narration.wav'}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--guide", action="append", help="Synthesize one guide id; repeat to select several. Defaults to all eight.")
    parser.add_argument("--content", type=Path, default=SERIES_ROOT / "content.json")
    parser.add_argument("--output-root", type=Path, default=SERIES_ROOT / "projects")
    parser.add_argument("--model", type=Path, default=DEFAULT_MODEL_ROOT / "models" / "kokoro-v1.0.onnx")
    parser.add_argument("--voices", type=Path, default=DEFAULT_MODEL_ROOT / "voices" / "voices-v1.0.bin")
    args = parser.parse_args()
    synthesize(args.content, args.guide, args.output_root, args.model, args.voices)


if __name__ == "__main__":
    main()
