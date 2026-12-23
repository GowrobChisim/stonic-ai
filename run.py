from backend import create_app

app = create_app()

if __name__ == "__main__":
    # Local development only. Do not expose Flask's development server to the internet.
    app.run(host="127.0.0.1", port=5000, debug=True)
