
const Memory = {
  STORAGE_KEY: "auraConversationHistory",
  MAX_MESSAGES: 20,

  load() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      const history = saved ? JSON.parse(saved) : [];

      return Array.isArray(history) ? history : [];
    } catch (error) {
      console.error("Memory load failed:", error);
      return [];
    }
  },

  save(history) {
    try {
      const limitedHistory = history.slice(-this.MAX_MESSAGES);

      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify(limitedHistory)
      );

      return true;
    } catch (error) {
      console.error("Memory save failed:", error);
      return false;
    }
  },

  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
};
