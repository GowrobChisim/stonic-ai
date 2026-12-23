
import requests


def synthesize_cartesia_mp3(
    text,
    api_key,
    voice_id,
    language="auto",
    speed=1.0
):
    if not api_key:
        raise RuntimeError("Cartesia API key is missing.")

    if not voice_id:
        raise RuntimeError("Selected Cartesia voice is not configured.")

    if language == "auto":
        language = (
            "bn"
            if any("\u0980" <= char <= "\u09ff" for char in text)
            else "en"
        )

    if language not in ("bn", "en"):
        raise RuntimeError("Unsupported language selection.")

    speed = float(speed)

    if speed not in (0.85, 1.0, 1.15):
        raise RuntimeError("Invalid speaking speed.")

    response = requests.post(
        "https://api.cartesia.ai/tts/bytes",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Cartesia-Version": "2026-08-14",
            "Content-Type": "application/json",
        },
        json={
            "model_id": "sonic-3.6",
            "transcript": text,
            "voice": {
                "mode": "id",
                "id": voice_id
            },
            "language": language,
            "generation_config": {
                "speed": speed
            },
            "output_format": {
                "container": "mp3",
                "sample_rate": 44100,
                "bit_rate": 128000
            }
        },
        timeout=60
    )

    if not response.ok:
        raise RuntimeError(
            f"Cartesia error {response.status}: {response.text[:300]}"
        )

    return response.content
