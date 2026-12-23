from flask import Flask, render_template
from .config import Config
from .routes.voice import voice_bp
from .routes.chat import chat_bp
from .routes.auth import auth_bp

def create_app():
    app = Flask(
        __name__,
        template_folder="../frontend",
        static_folder="../frontend",
        static_url_path="/static",
    )
    app.config.from_object(Config)
    app.register_blueprint(voice_bp, url_prefix="/api/voice")
    app.register_blueprint(chat_bp, url_prefix="/api")

    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    @app.get("/")
    def index():
        return render_template("index.html")

    @app.get("/api/health")
    def health():
        return {"status": "ok", "service": "stonic-ai"}



    @app.get("/api/config")
    def public_config():
        return {
            "supabaseUrl": Config.SUPABASE_URL,
            "supabaseKey": Config.SUPABASE_KEY
        }

    return app
