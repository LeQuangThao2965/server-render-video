import asyncio
import json
import os
import subprocess
import edge_tts

OUT_DIR = r"D:\Notebook\ProjectYoutube\monatize-youtube-channel\remotion-studio\public\episodes\button-four-paths"
os.makedirs(OUT_DIR, exist_ok=True)
RAW_MP3 = os.path.join(OUT_DIR, "voiceover_raw.mp3")
FINAL_MP3 = os.path.join(OUT_DIR, "voiceover.mp3")
CAP_JSON = os.path.join(OUT_DIR, "captions.json")

TEXT = (
    "There's a red button in the middle of nowhere. "
    "Press it once for a million bucks, but four versions of Rick make four very different choices. "
    "Green Rick never touches it — he charges tourists fifty bucks just to look. "
    "Gold Rick smashes it fifty times until a vault of cash crushes him flat. "
    "Blue Rick drops a rock on it, takes a nap, and wins by accident. "
    "And Purple Rick brings a buzzsaw to steal the power inside — tearing reality wide open. "
    "One button. Four choices. Which Rick are you?"
)


async def main() -> None:
    comm = edge_tts.Communicate(TEXT, "en-US-AndrewNeural", rate="+12%")
    words = []
    with open(RAW_MP3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_s = chunk["offset"] / 10_000_000.0
                dur_s = chunk["duration"] / 10_000_000.0
                words.append(
                    {
                        "text": chunk["text"],
                        "startFrame": round(start_s * 30),
                        "endFrame": round((start_s + dur_s) * 30),
                        "startSec": round(start_s, 3),
                        "endSec": round(start_s + dur_s, 3),
                    }
                )
    with open(CAP_JSON, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=2)
    print(f"WORDS={len(words)} END_SEC={words[-1]['endSec'] if words else 0}")


if __name__ == "__main__":
    asyncio.run(main())
    subprocess.run(
        ["ffmpeg", "-y", "-i", RAW_MP3, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", FINAL_MP3],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(RAW_MP3)
    dur = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            FINAL_MP3,
        ],
        text=True,
    ).strip()
    print(f"FINAL_DUR={dur}s FRAMES={round(float(dur) * 30)}")
