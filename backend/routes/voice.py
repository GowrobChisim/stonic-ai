
from flask import Blueprint, current_app, request, Response, jsonify

from ..services.cartesia_engine import synthesize_cartesia_mp3

voice_bp = Blueprint("voice", __name__)


@voice_bp.post("/speak")
def speak():
    data = request.get_json(silent=True) or {}

    text = str(data.get("text", "")).strip()

    if not text:
        return jsonify(error="Text is required."), 400

    if len(text) > 1200:
        return jsonify(error="Text is too long."), 413

    voice_choice = data.get("voice", "current")

    voice_ids = {
        "current": current_app.config.get("CARTESIA_VOICE_ID"),
        "male": current_app.config.get("CARTESIA_MALE_VOICE_ID"),
        "female": current_app.config.get("CARTESIA_FEMALE_VOICE_ID"),
    }

    if voice_choice not in voice_ids:
        return jsonify(error="Invalid voice selection."), 400

    voice_id = voice_ids[voice_choice]

    if not voice_id:
        return jsonify(
            error=f"{voice_choice.title()} voice is not configured yet."
        ), 503

    language = data.get("language", "auto")

    if language not in ("auto", "bn", "en"):
        return jsonify(error="Invalid language selection."), 400

    try:
        speed = float(data.get("speed", 1))

        audio = synthesize_cartesia_mp3(
            text=text,
            api_key=current_app.config.get("CARTESIA_API_KEY"),
            voice_id=voice_id,
            language=language,
            speed=speed
        )

        return Response(audio, mimetype="audio/mpeg")

    except ValueError:
        return jsonify(error="Invalid speaking speed."), 400

    except RuntimeError as exc:
        current_app.logger.error("Cartesia error: %s", exc)
        return jsonify(error=str(exc)), 503

    except Exception:
        current_app.logger.exception("Cartesia TTS request failed")
        return jsonify(error="Voice generation failed."), 502
