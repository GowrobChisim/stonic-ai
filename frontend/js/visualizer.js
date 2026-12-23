// Lightweight CSS-driven orb states. No canvas or heavy animation library.
function setAssistantState(state, hint) {
  document.body.dataset.state = state;
  const labels = {idle:"STANDBY", listening:"LISTENING", thinking:"PROCESSING", speaking:"SPEAKING"};
  document.getElementById("state").textContent = labels[state] || "STANDBY";
  if (hint) document.getElementById("hint").textContent = hint;
}
