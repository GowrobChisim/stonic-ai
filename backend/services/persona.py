# Server-side persona policy placeholder.
# In the authenticated version, load the immutable persona from the account record.
PERSONAS = {
    "male": {
        "style": "professional, calm, confident, concise",
    },
    "female": {
        "style": "playful, expressive, upbeat, respectful and non-romantic",
    },
}

def get_persona_style(persona_key: str) -> str:
    persona = PERSONAS.get(persona_key)
    if not persona:
        raise ValueError("Unknown persona.")
    return persona["style"]
