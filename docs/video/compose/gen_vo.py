#!/usr/bin/env python3
"""Generate the scene narration with edge-tts, saving an MP3 + word-boundary timings per scene.
Usage: python3 gen_vo.py   (writes ../audio/s1.mp3 … s8.mp3 and ../audio/vo_words.json)
Requires: edge-tts (pip install edge-tts). Voice/rate chosen for a calm, natural, human read."""
import asyncio, json, os, subprocess, sys
try:
    import edge_tts
except ImportError:
    sys.exit("edge-tts missing: pip install edge-tts")

VOICE = "en-US-AndrewNeural"
RATE = "+6%"
PITCH = "-2Hz"
SCENES = {
    "s1": "One stolen wallet key can drain your savings.",
    "s2": "Seed phrases and hardware wallets help. But they still protect a single signing key.",
    "s3": "Meet PQ Vault: a capped OKB and USDT savings vault on X Layer, where every withdrawal takes two independent factors.",
    "s4": "Your EVM wallet sends the transaction. An ML-DSA-65 key, encrypted in your browser, authorizes it. The vault verifies that signature through X Layer's onchain precompile. Wrong wallet, or a bad signature? Rejected.",
    "s5": "It's live on X Layer mainnet, verified on Sourcify. Register, deposit, check in, withdraw, rotate, recover: nine real transactions, all confirmed onchain.",
    "s6": "First deposit mints a soulbound PQ Saver SBT. Daily ML-DSA check-ins build an onchain streak. No monetary value.",
    "s7": "Keys can be rotated. Normal rotation takes forty-eight hours with both keys. Lost your PQ key? Recovery is EVM-only, takes seven days, and your PQ key can cancel it. After a cancel, recovery locks for seven more days.",
    "s8": "Unaudited beta. Hard caps. No admin, no upgrade, no yield. PQ Vault: a stolen EVM key alone cannot drain your savings.",
}
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio")
os.makedirs(OUT, exist_ok=True)


async def synth(sid, text):
    c = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
    audio = b""; words = []
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"t": round(ch["offset"] / 1e7, 3), "d": round(ch["duration"] / 1e7, 3), "text": ch["text"]})
    path = os.path.join(OUT, sid + ".mp3")
    with open(path, "wb") as f:
        f.write(audio)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode().strip())
    print(f"{sid}: {dur:.2f}s  words={len(words)}")
    return {"text": text, "dur": round(dur, 3), "words": words}


async def main():
    meta = {}
    for sid, text in SCENES.items():
        meta[sid] = await synth(sid, text)
    with open(os.path.join(OUT, "vo_words.json"), "w") as f:
        json.dump(meta, f, indent=1)
    print("TOTAL VO", round(sum(v["dur"] for v in meta.values()), 2))


if __name__ == "__main__":
    asyncio.run(main())
