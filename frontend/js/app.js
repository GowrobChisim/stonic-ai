
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const conversation = document.getElementById("conversation");
const listenButton = document.getElementById("listenButton");
const demoSpeak = document.getElementById("demoSpeak");
const stopSpeakingButton = document.getElementById("stopSpeaking");

const settingsButton = document.getElementById("settingsButton");
const settingsOverlay = document.getElementById("settingsOverlay");
const closeSettings = document.getElementById("closeSettings");
const voiceSelect = document.getElementById("voiceSelect");
const languageSelect = document.getElementById("languageSelect");
const speedSelect = document.getElementById("speedSelect");
const saveSettings = document.getElementById("saveSettings");
const testSelectedVoice = document.getElementById("testSelectedVoice");
const settingsNote = document.getElementById("settingsNote");

let currentAudio = null;
let currentAudioUrl = null;
let conversationHistory = Memory.load();

const defaultSettings = {
  voice: "current",
  language: "auto",
  speed: "1"
};

function loadSettings() {
  try {
    return {
      ...defaultSettings,
      ...JSON.parse(localStorage.getItem("auraVoiceSettings") || "{}")
    };
  } catch {
    return {...defaultSettings};
  }
}

let voiceSettings = loadSettings();

function applySettingsToUI() {
  voiceSelect.value = voiceSettings.voice;
  languageSelect.value = voiceSettings.language;
  speedSelect.value = voiceSettings.speed;
}

applySettingsToUI();

function updateSettingsNote(message) {
  settingsNote.textContent = message;
}

function openSettings() {
  applySettingsToUI();
  settingsOverlay.hidden = false;
}

function closeSettingsPanel() {
  settingsOverlay.hidden = true;
}

settingsButton.addEventListener("click", openSettings);
closeSettings.addEventListener("click", closeSettingsPanel);

settingsOverlay.addEventListener("click", (event) => {
  if (event.target === settingsOverlay) {
    closeSettingsPanel();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !settingsOverlay.hidden) {
    closeSettingsPanel();
  }
});

saveSettings.addEventListener("click", () => {
  voiceSettings = {
    voice: voiceSelect.value,
    language: languageSelect.value,
    speed: speedSelect.value
  };

  localStorage.setItem(
    "auraVoiceSettings",
    JSON.stringify(voiceSettings)
  );

  updateSettingsNote("Settings saved successfully.");
});

function addMessage(who, text) {
  const item = document.createElement("div");
  item.className = `message ${who === "YOU" ? "user-message" : "aura-message"}`;

  const label = document.createElement("small");
  label.textContent = who;

  const body = document.createElement("p");
  body.textContent = text;

  item.append(label, body);
  conversation.append(item);
  conversation.scrollTop = conversation.scrollHeight;
}

function restoreConversation() {
  for (const item of conversationHistory) {
    if (item.role === "user") {
      addMessage("YOU", item.text);
    } else if (item.role === "model") {
      addMessage("AURA", item.text);
    }
  }
}

restoreConversation();

function stopCurrentAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }

  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowser(text, settings) {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;

    if (!synth) {
      setAssistantState("idle", "Voice is not supported.");
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const detectedBangla = /[\u0980-\u09FF]/.test(text);

    const language = settings.language === "auto"
      ? (detectedBangla ? "bn-BD" : "en-US")
      : (settings.language === "bn" ? "bn-BD" : "en-US");

    utterance.lang = language;
    utterance.rate = Number(settings.speed);
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = synth.getVoices();

    const preferredVoice = voices.find(voice =>
      voice.lang.toLowerCase().startsWith(
        language.startsWith("bn") ? "bn" : "en"
      )
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setAssistantState("speaking", "AURA is speaking...");
    };

    utterance.onend = () => {
      setAssistantState("idle", "AURA is ready.");
      resolve();
    };

    utterance.onerror = (event) => {
      console.error("Browser voice error:", event.error);
      setAssistantState("idle", "Browser voice failed.");
      resolve();
    };

    synth.speak(utterance);
  });
}

async function speak(text, settings = voiceSettings) {
  stopCurrentAudio();

  try {
    setAssistantState("thinking", "Preparing AURA voice...");

    const audioUrl = await API.speak(text, settings);
    currentAudioUrl = audioUrl;

    const audio = new Audio(audioUrl);
    currentAudio = audio;

    audio.onplay = () => {
      setAssistantState("speaking", "AURA is speaking...");
    };

    audio.onended = () => {
      if (currentAudio === audio) {
        currentAudio = null;
        URL.revokeObjectURL(audioUrl);
        currentAudioUrl = null;
        setAssistantState("idle", "AURA is ready.");
      }
    };

    audio.onerror = async () => {
      if (currentAudio !== audio) return;

      currentAudio = null;
      URL.revokeObjectURL(audioUrl);
      currentAudioUrl = null;

      console.warn("Audio playback failed. Using browser voice.");
      await speakWithBrowser(text, settings);
    };

    try {
      await audio.play();
    } catch (error) {
      if (currentAudio === audio) {
        currentAudio = null;
        URL.revokeObjectURL(audioUrl);
        currentAudioUrl = null;

        console.warn("Audio playback blocked:", error);
        await speakWithBrowser(text, settings);
      }
    }

  } catch (error) {
    console.error("Voice error:", error.message);

    if (error.message.toLowerCase().includes("not configured")) {
      setAssistantState("idle", error.message);
      updateSettingsNote(error.message);
      return;
    }

    console.warn("Using browser voice fallback.");
    await speakWithBrowser(text, settings);
  }
}


form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) return;

  input.value = "";
  addMessage("YOU", message);

  conversationHistory.push({
  role: "user",
  text: message
});

conversationHistory = conversationHistory.slice(-20);

Memory.save(conversationHistory);

  setAssistantState("thinking", "AURA is processing your message...");

  try {
    const result = await API.chat(message, conversationHistory);

    addMessage("AURA", result.reply);

    // Save this conversation for future messages
    conversationHistory.push({
  role: "model",
  text: result.reply
});

    // Keep only the latest 20 messages
    conversationHistory = conversationHistory.slice(-20);

    Memory.save(conversationHistory);

    await speak(result.reply);

  } catch (error) {
    addMessage("SYSTEM", error.message);
    setAssistantState("idle", "Connection issue. Check the Flask server.");
  }
});


demoSpeak.addEventListener("click", () => {
  speak("Hello. I am AURA. Your personal assistant is online.");
});

testSelectedVoice.addEventListener("click", () => {
  const testSettings = {
    voice: voiceSelect.value,
    language: languageSelect.value,
    speed: speedSelect.value
  };

  const testText = testSettings.language === "bn"
    ? "হ্যালো। আমি AURA। আপনার ব্যক্তিগত সহকারী প্রস্তুত।"
    : "Hello. I am AURA. Your personal assistant is ready.";

  speak(testText, testSettings);
});


const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;



if (SpeechRecognition) {
  recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    listenButton.textContent = "◉ STOP LISTENING";
    setAssistantState("listening", "AURA is listening...");
  };

  recognition.onresult = (event) => {
    let transcript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }

    input.value = transcript;

    const finalResult =
      event.results[event.results.length - 1];

    if (finalResult.isFinal) {
      input.value = transcript.trim();
    }
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);

    isListening = false;
    listenButton.textContent = "🎙 START LISTENING";

    if (event.error === "not-allowed") {
      setAssistantState("idle", "Microphone permission denied.");
    } else {
      setAssistantState("idle", "Speech recognition error: " + event.error);
    }
  };

  recognition.onend = () => {
    isListening = false;
    listenButton.textContent = "🎙 START LISTENING";

    if (input.value.trim()) {
      setAssistantState("idle", "Speech captured. Processing...");
      form.requestSubmit();
    } else {
      setAssistantState("idle", "AURA is ready.");
    }
  };
}

listenButton.addEventListener("click", () => {
  if (!recognition) {
    setAssistantState(
      "idle",
      "Speech recognition is not supported in this browser. Try Chrome."
    );
    return;
  }

  if (isListening) {
    recognition.stop();
    return;
  }

  recognition.lang =
    voiceSettings.language === "bn"
      ? "bn-BD"
      : "en-US";

  try {
    recognition.start();
  } catch (error) {
    console.error(error);
    setAssistantState("idle", "Could not start microphone.");
  }
});

stopSpeakingButton.addEventListener("click", () => {
  stopCurrentAudio();

  window.speechSynthesis.cancel();

  setAssistantState("idle", "AURA is ready.");
});


Auth.init()
  .then((user) => {
    if (user) {
      console.log("AURA authenticated:", user.email);
    } else {
      console.log("AURA: No active session.");
    }
  })
  .catch((error) => {
    console.error("AURA authentication error:", error);
  });


ChatManager.init();