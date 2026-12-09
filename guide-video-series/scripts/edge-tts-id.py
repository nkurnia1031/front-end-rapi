"""Synthesize natural Indonesian neural VO with exact word-level timestamps via edge-tts,
plus subtle synthesized UI SFX and low-volume BGM mixing."""

from __future__ import annotations

import argparse
import asyncio
import json
import math
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts


SERIES_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERIES_ROOT.parent
PUBLIC_VIDEO_ROOT = REPO_ROOT / "public" / "videos"
SHARED_BGM = REPO_ROOT / "marker-trash-guide" / "assets" / "bgm" / "track.mp3"
SAMPLE_RATE = 48000


def vtt_timestamp(seconds: float) -> str:
    total_ms = max(0, round(seconds * 1000))
    hours, rem = divmod(total_ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{millis:03d}"


def write_vtt(segments: list[dict], destination: Path) -> None:
    lines = ["WEBVTT", ""]
    for index, seg in enumerate(segments, start=1):
        start = float(seg["start"])
        end = float(seg["end"]) + min(0.25, float(seg.get("pauseAfter", 0.0)))
        lines.extend([str(index), f"{vtt_timestamp(start)} --> {vtt_timestamp(end)}", seg["text"], ""])
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text("\n".join(lines), encoding="utf-8")


def decode_mp3_to_pcm_f32(mp3_path: Path) -> tuple[bytes, float]:
    """Decode mp3 to 48kHz mono s16le PCM and return raw bytes + duration in seconds."""
    res = subprocess.run(
        [
            "ffmpeg", "-v", "error", "-i", str(mp3_path),
            "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "s16le", "pipe:1",
        ],
        check=True,
        capture_output=True,
    )
    raw = res.stdout
    num_samples = len(raw) // 2
    return raw, num_samples / SAMPLE_RATE


def silence_pcm(seconds: float) -> bytes:
    num_samples = max(0, round(seconds * SAMPLE_RATE))
    return b"\x00\x00" * num_samples


async def synth_segment(text: str, voice: str, rate: str, tmp_dir: Path, seg_id: str) -> tuple[bytes, float, list[dict]]:
    mp3_path = tmp_dir / f"{seg_id}.mp3"
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words: list[dict] = []
    with mp3_path.open("wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_s = chunk["offset"] / 1e7
                dur_s = chunk["duration"] / 1e7
                words.append({
                    "text": chunk["text"],
                    "start": round(start_s, 4),
                    "end": round(start_s + dur_s, 4),
                })
    pcm, dur = decode_mp3_to_pcm_f32(mp3_path)
    return pcm, dur, words


def generate_sfx_samples(kind: str) -> list[float]:
    """Generate clean, subtle UI sound effects (click, modal, success) at 48kHz."""
    if kind == "click":
        n = int(SAMPLE_RATE * 0.045)
        out = []
        for i in range(n):
            t = i / SAMPLE_RATE
            env = math.exp(-t * 95.0)
            sig = 0.28 * math.sin(2 * math.pi * 1150 * t) + 0.16 * math.sin(2 * math.pi * 2400 * t)
            out.append(sig * env)
        return out
    if kind == "modal":
        n = int(SAMPLE_RATE * 0.16)
        out = []
        for i in range(n):
            t = i / SAMPLE_RATE
            env = math.sin(math.pi * (i / n)) * math.exp(-t * 14.0)
            freq = 420 + 260 * (t / 0.16)
            out.append(0.14 * math.sin(2 * math.pi * freq * t) * env)
        return out
    if kind == "success":
        n = int(SAMPLE_RATE * 0.36)
        out = []
        for i in range(n):
            t = i / SAMPLE_RATE
            s1 = 0.16 * math.sin(2 * math.pi * 659.25 * t) * math.exp(-t * 10.0)
            s2 = 0.16 * math.sin(2 * math.pi * 987.77 * max(0.0, t - 0.08)) * math.exp(-max(0.0, t - 0.08) * 9.0) if t >= 0.08 else 0.0
            out.append(s1 + s2)
        return out
    return []


def mix_sfx_into_pcm(pcm: bytes, sfx_events: list[tuple[float, str]]) -> bytes:
    samples = list(struct.unpack(f"<{len(pcm)//2}h", pcm))
    cache = {k: generate_sfx_samples(k) for k in ("click", "modal", "success")}
    total = len(samples)
    for t_sec, kind in sfx_events:
        sfx = cache.get(kind, [])
        offset = int(round(t_sec * SAMPLE_RATE))
        for j, val in enumerate(sfx):
            idx = offset + j
            if 0 <= idx < total:
                mixed = samples[idx] + int(val * 32767 * 0.55)
                samples[idx] = max(-32767, min(32767, mixed))
    return struct.pack(f"<{total}h", *samples)


async def synthesize_all(content_path: Path, guide_ids: list[str] | None, output_root: Path) -> None:
    content = json.loads(content_path.read_text(encoding="utf-8"))
    voice = str(content.get("voice", "id-ID-GadisNeural"))
    rate = str(content.get("rate", "+4%"))
    selected = [g for g in content["series"] if not guide_ids or g["id"] in guide_ids]
    if not selected:
        raise SystemExit(f"No guides match: {', '.join(guide_ids or [])}")

    for guide in selected:
        gid = guide["id"]
        dest = output_root / gid / "assets" / "voice"
        dest.mkdir(parents=True, exist_ok=True)
        pcm_parts: list[bytes] = []
        segment_records: list[dict] = []
        # Lead-in silence so opening animation breathes smoothly
        lead_in = 0.35
        pcm_parts.append(silence_pcm(lead_in))
        cursor = lead_in

        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            for idx, seg in enumerate(guide["segments"]):
                pcm, dur, raw_words = await synth_segment(seg["text"], voice, rate, tmp_dir, seg["id"])
                start = cursor
                end = start + dur
                shifted_words = [
                    {
                        "text": w["text"],
                        "start": round(start + w["start"], 4),
                        "end": round(start + w["end"], 4),
                    }
                    for w in raw_words
                ]
                pause_after = float(seg.get("pauseAfter", 0.45 if idx < len(guide["segments"]) - 1 else 0.8))
                segment_records.append({
                    "id": seg["id"],
                    "stepLabel": seg.get("stepLabel", ""),
                    "text": seg["text"],
                    "start": round(start, 4),
                    "end": round(end, 4),
                    "duration": round(dur, 4),
                    "pauseAfter": pause_after,
                    "words": shifted_words,
                })
                pcm_parts.append(pcm)
                cursor = end
                if pause_after > 0:
                    pcm_parts.append(silence_pcm(pause_after))
                    cursor += pause_after

        # Tail hold for smooth outro
        tail = 0.9
        pcm_parts.append(silence_pcm(tail))
        cursor += tail

        full_pcm = b"".join(pcm_parts)

        # Add subtle UI SFX aligned with segment transitions (click on step starts, modal on step 2, success on wrap)
        sfx_events: list[tuple[float, str]] = []
        for i, sr in enumerate(segment_records):
            if i == 1:
                sfx_events.append((sr["start"] + 0.35, "click"))
                sfx_events.append((sr["start"] + 0.65, "modal"))
            elif 2 <= i <= len(segment_records) - 2:
                sfx_events.append((sr["start"] + 0.25, "click"))
            elif i == len(segment_records) - 1:
                sfx_events.append((sr["start"] + 0.15, "success"))
        full_pcm = mix_sfx_into_pcm(full_pcm, sfx_events)

        narration_wav = dest / "narration.wav"
        with wave.open(str(narration_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SAMPLE_RATE)
            wf.writeframes(full_pcm)

        total_dur = round(len(full_pcm) / (2 * SAMPLE_RATE), 4)

        # Mix with gentle BGM bed if available
        mixed_wav = dest / "audio-mix.wav"
        if SHARED_BGM.is_file():
            fade_out_start = max(0.0, total_dur - 1.6)
            subprocess.run(
                [
                    "ffmpeg", "-v", "error", "-y",
                    "-i", str(narration_wav),
                    "-stream_loop", "-1", "-i", str(SHARED_BGM),
                    "-filter_complex",
                    (
                        f"[0:a]aformat=sample_fmts=fltp:sample_rates={SAMPLE_RATE}:channel_layouts=stereo,"
                        f"loudnorm=I=-16:TP=-1.5:LRA=11[vo];"
                        f"[1:a]atrim=0:{total_dur:.3f},asetpts=PTS-STARTPTS,"
                        f"aformat=sample_fmts=fltp:sample_rates={SAMPLE_RATE}:channel_layouts=stereo,"
                        f"volume=0.055,afade=t=in:st=0:d=0.6,afade=t=out:st={fade_out_start:.3f}:d=1.6[bgm];"
                        f"[vo][bgm]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[out]"
                    ),
                    "-map", "[out]", "-c:a", "pcm_s16le", "-ar", str(SAMPLE_RATE),
                    str(mixed_wav),
                ],
                check=True,
            )
        else:
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(narration_wav), "-ac", "2", "-ar", str(SAMPLE_RATE), str(mixed_wav)],
                check=True,
            )

        meta = {
            "provider": "Microsoft Edge Neural TTS (edge-tts)",
            "voice": voice,
            "rate": rate,
            "language": "id-ID",
            "sampleRate": SAMPLE_RATE,
            "duration": total_dur,
            "segments": segment_records,
        }
        (dest / "segments.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        write_vtt(segment_records, PUBLIC_VIDEO_ROOT / f"panduan-{gid}.vtt")
        print(f"[VO] {gid}: {total_dur:.2f}s ({len(segment_records)} segs, {sum(len(s['words']) for s in segment_records)} words) -> {mixed_wav.name}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--guide", action="append", help="Synthesize specific guide id(s).")
    parser.add_argument("--content", type=Path, default=SERIES_ROOT / "content.json")
    parser.add_argument("--output-root", type=Path, default=SERIES_ROOT / "projects")
    args = parser.parse_args()
    asyncio.run(synthesize_all(args.content, args.guide, args.output_root))


if __name__ == "__main__":
    main()
