const API = {
  async chat(message) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Chat request failed");
    return data;
  },
  async speak(text) {
    const response = await fetch("/api/voice/speak", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({text})
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Voice request failed");
    }
    return URL.createObjectURL(await response.blob());
  }
};
