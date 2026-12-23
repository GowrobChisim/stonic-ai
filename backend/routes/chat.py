from flask import Blueprint, request, jsonify

chat_bp = Blueprint("chat", __name__)

@chat_bp.post("/chat")
def chat():
    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    if not message:
        return jsonify(error="Message is required."), 400

    # Phase 1 placeholder. Connect a server-side LLM client in Phase 2.
    return jsonify(
        reply=f"I received: {message}. My AI reasoning engine will be connected in Phase 2.",
        state="speaking",
    )
