const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const conversation = document.getElementById("conversation");
const listenButton = document.getElementById("listenButton");
const demoSpeak = document.getElementById("demoSpeak");
let currentAudio = null;

function addMessage(who, text) {
  const item = document.createElement("div");
  item.className = `message ${who === "YOU" ? "user-message" : "aura-message"}`;
  const label = document.createElement("small");
  label.textContent = who;
  const body = document.createElement("p");
  body.textContent = text; // textContent prevents HTML injection.
  item.append(label, body);
  conversation.append(item);
  conversation.scrollTop = conversation.scrollHeight;
}

async function speak(text) {
  setAssistantState("thinking", "Preparing voice synthesis...");
  try {
    const url = await API.speak(text);
    if (currentAudio) currentAudio.pause();
    currentAudio = new Audio(url);
    currentAudio.onplay = () => setAssistantState("speaking", "AURA is speaking...");
    currentAudio.onended = () => {
      setAssistantState("idle", "AURA is ready for your next instruction.");
      URL.revokeObjectURL(url);
    };
    currentAudio.onerror = () => setAssistantState("idle", "Audio playback failed.");
    await currentAudio.play();
  } catch (error) {
    setAssistantState("idle", error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  input.value = "";
  addMessage("YOU", message);
  setAssistantState("thinking", "AURA is processing your message...");
  try {
    const result = await API.chat(message);
    addMessage("AURA", result.reply);
    await speak(result.reply);
  } catch (error) {
    addMessage("SYSTEM", error.message);
    setAssistantState("idle", "Connection issue. Check the Flask server.");
  }
});

demoSpeak.addEventListener("click", () => speak("Hello. I am AURA. Your personal assistant is online."));
listenButton.addEventListener("click", () => {
  // Visual demo only. Real microphone/STT is a later phase.
  setAssistantState("listening", "Listening animation demo — microphone is not recording.");
  listenButton.textContent = "◉  STOP DEMO";
  setTimeout(() => {
    setAssistantState("idle", "Demo finished. No audio was recorded.");
    listenButton.textContent = "◉  LISTENING DEMO";
  }, 2500);
});
