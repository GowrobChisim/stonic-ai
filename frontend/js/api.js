
const API = {
  async chat(message, history = []) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        message,
        history
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Chat request failed");
    }

    return data;
  },

  async speak(text, settings = {}) {
    const response = await fetch("/api/voice/speak", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        text,
        voice: settings.voice || "current",
        language: settings.language || "auto",
        speed: Number(settings.speed || 1)
      })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Voice request failed");
    }

    return URL.createObjectURL(await response.blob());
  },

  async googleLogin() {
    const response = await fetch("/api/auth/google");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Google login failed");
    }

    window.location.href = data.url;
  }
};
