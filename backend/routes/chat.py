
import os
from flask import Blueprint, request, jsonify
from google import genai
from google.genai import types

chat_bp = Blueprint("chat", __name__)

SYSTEM_INSTRUCTION = """
You are AURA, an intelligent personal AI assistant.

Personality:
- Be helpful, intelligent, calm and confident.
- Understand Bengali and English.
- Reply in the language used by the user.
- Explain complex topics step by step.
- Help with Python, JavaScript and debugging.
- Never pretend to have performed an action you did not perform.
- Ask for clarification when necessary.
- Never execute computer operations yourself.
- Remember the conversation context provided to you.
- Use previous messages to understand follow-up questions.
"""

@chat_bp.post("/chat")
def chat():
    data = request.get_json(silent=True) or {}

    message = str(data.get("message", "")).strip()
    history = data.get("history", [])

    if not message:
        return jsonify(error="Message is required."), 400

    if len(message) > 8000:
        return jsonify(error="Message is too long."), 400

    if not isinstance(history, list):
        return jsonify(error="Invalid conversation history."), 400

    if len(history) > 20:
        return jsonify(error="Conversation history is too long."), 400

    contents = []

    for item in history:
        if not isinstance(item, dict):
            continue

        role = item.get("role")
        text = item.get("text")

        if role not in ("user", "model"):
            continue

        if not isinstance(text, str) or not text.strip():
            continue

        if len(text) > 4000:
            continue

        contents.append(
            types.Content(
                role=role,
                parts=[types.Part.from_text(text=text)]
            )
        )

    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=message)]
        )
    )

    api_key = os.getenv("GEMINI_API_KEY", "")
    model = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

    if not api_key:
        return jsonify(error="Gemini API key is missing."), 503

    try:
        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.7,
                max_output_tokens=2048,
            ),
        )

        reply = response.text

        if not reply:
            return jsonify(error="AI returned an empty response."), 502

        return jsonify(
            reply=reply,
            state="speaking"
        )

    except Exception:
        print("Gemini API request failed.")

        return jsonify(
            error="AURA could not connect to its AI Brain. Check API configuration."
        ), 502
