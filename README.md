# Stonic AI — Phase 1 starter

A lightweight local Flask + HTML/CSS/JS starter with an animated assistant UI and
an optional ElevenLabs text-to-speech endpoint.

## Requirements
- Windows 10/11
- Python 3.11 or 3.12
- An ElevenLabs API key and voice ID (optional for UI-only mode)

## Setup (PowerShell)
```powershell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```
Edit `.env` and add your ElevenLabs API key and voice ID. Never put API keys in
frontend JavaScript or commit `.env` to Git.

## Run
```powershell
python run.py
```
Open http://127.0.0.1:5000

## Phase 1 endpoints
- `GET /api/health`
- `POST /api/voice/speak` with JSON: `{"text":"Hello from AURA"}`

The TTS route returns an MP3 response. If ElevenLabs credentials are absent,
the UI still works, but speech generation returns a configuration error.

## Notes
- The female demo style is playful and expressive, not romantic or sexual.
- Google OAuth, durable account storage, STT, streaming LLM responses, and PC
  automation are intentionally not enabled in this first skeleton.
- Keep the server bound to 127.0.0.1. Do not expose it to a public network.
- Before adding PC actions, implement a fixed command allowlist, validate every
  argument server-side, and require confirmation for actions that change files,
  settings, accounts, or other important state.
- A persona lock must be enforced server-side in the database: set it only once
  during account creation; never trust a persona value sent by the browser.
