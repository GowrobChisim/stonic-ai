const ChatManager = {
  init() {
    const newChatButton = document.getElementById("newChatButton");
    const clearMemoryButton = document.getElementById("clearMemoryButton");

    newChatButton.addEventListener("click", () => {
      this.newChat();
    });

    clearMemoryButton.addEventListener("click", () => {
      this.clearMemory();
    });
  },

  newChat() {
    stopCurrentAudio();
    window.speechSynthesis.cancel();

    conversationHistory = [];
    conversation.innerHTML = "";

    setAssistantState("idle", "New conversation started.");

    input.focus();
  },

  clearMemory() {
    const confirmed = confirm(
      "Are you sure you want to delete all saved conversations?"
    );

    if (!confirmed) return;

    Memory.clear();

    conversationHistory = [];
    conversation.innerHTML = "";

    stopCurrentAudio();
    window.speechSynthesis.cancel();

    setAssistantState("idle", "Memory cleared.");

    input.focus();
  }
};