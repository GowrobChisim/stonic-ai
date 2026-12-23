# Phase 2: issue short-lived, one-time confirmation tokens for sensitive actions.
# Never accept a browser-provided `confirmed: true` as sufficient authorization.
def requires_confirmation(action_name: str) -> bool:
    return action_name not in {"open_calculator", "open_notepad"}
