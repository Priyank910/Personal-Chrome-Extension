# Aura

A minimal obsidian Chrome New Tab extension (`Manifest V3`) that turns every new tab into a fast, calm personal launchpad—with zero bloat and local-only storage.

![Aura New Tab — Obsidian Minimal (Masked Notes)](assets/aura-masked.png)

---

## Features

- **Obsidian Minimal UI** — Deep black canvas (`#050506`), translucent floating glass cards, subtle pointer-following ambient spotlight, and `Albert Sans` + `JetBrains Mono` typography.
- **Live Clock & Orbital Day/Night Arc** — Real-time tabular clock with seconds, AM/PM, date, time-aware greeting, and a thin progress arc tracking daylight (`06:00–18:00`) and night (`18:00–06:00`).
- **Command Search** — Press `/` from anywhere to focus search. Instantly filters saved favorites with keyboard navigation or searches Google on `Enter`.
- **Floating Favorites Dock** — Centered glass dock with website favicons, smooth hover lift, plus quick add, edit, and remove actions.
- **Privacy-Masked Notes** — Create, edit, and store quick notes or API keys locally in `chrome.storage.local`:
  - Masked by default behind segmented redaction bars (`aura_notes_masked`)
  - Per-note reveal/hide eye toggle
  - One-click **Copy** (works even while masked) with toast confirmation
  - Two-step **Delete → Confirm delete** safeguard
- **Local Weather** — Geolocation weather via `wttr.in` with IP fallback and 15-minute local caching.
- **Daily Joke** — Fresh jokes from `JokeAPI v2` (with safe local fallbacks), blur-to-sharp punchline reveal, and one-click refresh.
- **Settings & Onboarding** — First-run name setup, display name editing, and default note-masking preference using accessible native `<dialog>` modals.
- **Custom Branding** — Minimal obsidian orbital favicon (`icons/favicon.svg`) plus crisp `16px`, `48px`, and `128px` PNG extension icons.

---

## Privacy & Storage

All data stays strictly local in your browser via `chrome.storage.local` (with a `localStorage` fallback when previewing standalone):

| Key | Purpose |
| --- | --- |
| `aura_user` | Display name used in the greeting |
| `aura_favs` | Saved favorites (`name`, `url`) |
| `aura_notes` | Saved notes (`id`, `title`, `body`, `cr`, `up`) |
| `aura_notes_masked` | Default masked/visible preference for notes |
| `cache_weather_cache` / `cache_weather_cache_ip` | 15-minute weather response cache |

---

## Screenshots

| Masked Notes (Default) | Notes Revealed |
| --- | --- |
| ![Aura New Tab with masked notes](assets/aura-masked.png) | ![Aura New Tab with revealed notes](assets/aura-revealed.png) |

---

## Tech Stack

- **HTML5 / CSS3 / Vanilla JavaScript** (no framework or build step)
- **Chrome Extensions Manifest V3** (`chrome_url_overrides`, `storage`)
- **APIs**: `wttr.in` (weather), `v2.jokeapi.dev` (daily jokes), Google Fonts (`Albert Sans`, `JetBrains Mono`)

---

## Project Structure

```text
Personal-Chrome-Extension/
├── manifest.json       # Chrome Manifest V3 config (v3.0.0)
├── newtab.html         # Main new tab markup and native <dialog> modals
├── style.css           # Obsidian Minimal design tokens, glass layout & motion
├── script.js           # Clock, orbital arc, search, favorites, masked notes, weather & jokes
├── assets/
│   ├── aura-masked.png
│   └── aura-revealed.png
└── icons/
    ├── favicon.svg     # Vector orbital mark
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/Priyank910/Personal-Chrome-Extension.git
   ```
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the cloned project folder.
5. Open a new tab to launch **Aura**.

> **Updating:** Reload **Aura — Personal New Tab** from `chrome://extensions/`. All locally stored notes and favorites remain preserved.

---

## Author

**Priyank Chavda** — [@Priyank910](https://github.com/Priyank910)

## License

MIT License
