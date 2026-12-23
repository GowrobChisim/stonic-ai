from flask import Blueprint, current_app, request, Response, jsonify
from ..services.voice_engine import synthesize_mp3

voice_bp = Blueprint("voice", __name__)

@voice_bp.post("/speak")
def speak():
    data = request.get_json(silent=True) or {}
    text = str(data.get("text", "")).strip()
    if not text:
        return jsonify(error="Text is required."), 400
    if len(text) > 1200:
        return jsonify(error="Text is too long for this demo endpoint."), 413

    try:
        audio = synthesize_mp3(
            text=text,
            api_key=current_app.config["ELEVENLABS_API_KEY"],
            voice_id=current_app.config["ELEVENLABS_VOICE_ID"],
            model_id=current_app.config["ELEVENLABS_MODEL_ID"],
        )
        return Response(audio, mimetype="audio/mpeg")
    except RuntimeError as exc:
        return jsonify(error=str(exc)), 503
    except Exception:
        current_app.logger.exception("TTS request failed")
        return jsonify(error="Voice generation failed. Check server logs."), 502
