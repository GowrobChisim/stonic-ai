# Safe starter allowlist. No arbitrary shell/PowerShell execution.
ALLOWED_ACTIONS = {
    "open_calculator": {"label": "Open Calculator", "confirmation": False},
    "open_notepad": {"label": "Open Notepad", "confirmation": False},
}

def is_allowed(action_name: str) -> bool:
    return action_name in ALLOWED_ACTIONS
