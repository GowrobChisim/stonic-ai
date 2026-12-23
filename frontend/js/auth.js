
window.Auth = {
  client: null,
  user: null,
  isSignup: false,

  async init() {
    const response = await fetch("/api/config");
    const config = await response.json();

    if (!response.ok || !config.supabaseUrl || !config.supabaseKey) {
      throw new Error("Supabase configuration missing.");
    }

    this.client = supabase.createClient(
      config.supabaseUrl,
      config.supabaseKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );

    this.bindUI();

    const { data, error } = await this.client.auth.getSession();

    if (error) throw error;

    this.user = data.session?.user || null;
    this.updateScreen();

    this.client.auth.onAuthStateChange((_event, session) => {
      this.user = session?.user || null;
      this.updateScreen();
      console.log("Auth state:", _event);
    });

    return this.user;
  },

  bindUI() {
    document.getElementById("authForm")
      .addEventListener("submit", (event) => {
        event.preventDefault();
        this.handleEmailAuth();
      });

    document.getElementById("googleLoginButton")
      .addEventListener("click", () => {
        this.handleGoogleLogin();
      });

    document.getElementById("authSwitchButton")
      .addEventListener("click", () => {
        this.toggleMode();
      });
  },

  updateScreen() {
    const authScreen = document.getElementById("authScreen");
    const appShell = document.getElementById("appShell");

    if (this.user) {
      authScreen.hidden = true;
      appShell.hidden = false;
    } else {
      authScreen.hidden = false;
      appShell.hidden = true;
    }
  },

  toggleMode() {
    this.isSignup = !this.isSignup;

    document.getElementById("authTitle").textContent =
      this.isSignup ? "Create Account" : "Welcome Back";

    document.getElementById("authSubtitle").textContent =
      this.isSignup
        ? "Create your personal AURA account."
        : "Sign in to access your personal AI assistant.";

    document.getElementById("authSubmitButton").textContent =
      this.isSignup ? "CREATE ACCOUNT" : "SIGN IN";

    document.getElementById("authSwitchText").textContent =
      this.isSignup
        ? "Already have an account?"
        : "Don't have an account?";

    document.getElementById("authSwitchButton").textContent =
      this.isSignup ? "Sign In" : "Create Account";

    document.getElementById("authMessage").textContent = "";
  },

  async handleEmailAuth() {
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const button = document.getElementById("authSubmitButton");
    const message = document.getElementById("authMessage");

    button.disabled = true;
    message.textContent = "Please wait...";

    try {
      if (this.isSignup) {
        const { data, error } = await this.client.auth.signUp({
          email,
          password
        });

        if (error) throw error;

        if (data.session) {
          message.textContent = "Account created successfully.";
        } else {
          message.textContent =
            "Account created! Please check your email and confirm your account before signing in.";
        }

      } else {
        const { error } =
          await this.client.auth.signInWithPassword({
            email,
            password
          });

        if (error) throw error;

        message.textContent = "Login successful.";
      }

    } catch (error) {
      console.error("Authentication error:", error);
      message.textContent =
        error.message || "Authentication failed. Please try again.";
    } finally {
      button.disabled = false;
    }
  },

  async handleGoogleLogin() {
    const button = document.getElementById("googleLoginButton");
    const message = document.getElementById("authMessage");

    button.disabled = true;
    message.textContent = "Connecting to Google...";

    try {
      const { error } = await this.client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin
        }
      });

      if (error) throw error;

    } catch (error) {
      console.error("Google login error:", error);
      message.textContent =
        error.message || "Google login failed.";
      button.disabled = false;
    }
  },

  async logout() {
    const { error } = await this.client.auth.signOut();

    if (error) throw error;

    this.user = null;
    this.updateScreen();
  },

  getUser() {
    return this.user;
  }
};
