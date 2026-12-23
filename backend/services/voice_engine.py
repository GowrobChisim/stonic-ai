from io import BytesIO
from elevenlabs.client import ElevenLabs

def synthesize_mp3(text: str, api_key: str, voice_id: str, model_id: str) -> bytes:
    if not api_key or not voice_id:
        raise RuntimeError("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env.")
    client = ElevenLabs(api_key=api_key)
    chunks = client.text_to_speech.convert(
        text=text,
        voice_id=voice_id,
        model_id=model_id or "eleven_flash_v2_5",
        output_format="mp3_44100_128",
    )
    output = BytesIO()
    for chunk in chunks:
        output.write(chunk)
    return output.getvalue()
