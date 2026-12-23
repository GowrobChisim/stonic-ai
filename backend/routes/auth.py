from flask import Blueprint, request, jsonify
from backend.services.supabase_client import get_supabase_client

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/signup")
def signup():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    try:
        supabase = get_supabase_client()
        result = supabase.auth.sign_up({
            "email": email,
            "password": password
        })

        return jsonify({
            "message": "Signup request successful. Check your email if confirmation is enabled.",
            "user": {
                "id": result.user.id,
                "email": result.user.email
            } if result.user else None
        }), 201

    except Exception:
        return jsonify({"error": "Signup failed. Please check your details and try again."}), 400


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    try:
        supabase = get_supabase_client()
        result = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })

        return jsonify({
            "message": "Login successful.",
            "access_token": result.session.access_token,
            "refresh_token": result.session.refresh_token,
            "user": {
                "id": result.user.id,
                "email": result.user.email
            }
        }), 200

    except Exception:
        return jsonify({"error": "Invalid email or password."}), 401


@auth_bp.get("/google")
def google_login():
    try:
        supabase = get_supabase_client()

        result = supabase.auth.sign_in_with_oauth({
            "provider": "google",
            "options": {
                "redirect_to": "https://humble-enigma-v65w7vpvv9rx2pjg6-5000.app.github.dev/"
            }
        })

        return jsonify({
            "url": result.url
        }), 200

    except Exception:
        return jsonify({
            "error": "Google login could not be started."
        }), 400