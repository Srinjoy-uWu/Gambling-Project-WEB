# SlotForge — Browser-Based Slot Machine

A premium, browser-based slot machine game built with pure **HTML, CSS, and vanilla JavaScript** (zero dependencies, zero build step). Game logic ported directly from the original [Gambling Game CLI](https://github.com/Srinjoy-uWu/Gambling-Project-CLI) repository.

> **Note:** The frontend (HTML + CSS) is **purely vibecoded** 🎨 — entirely AI-assisted design with no manual styling work. The core JavaScript game logic (`spin`, `transpose`, `getWinnings`) is taken directly from the [Gambling Game CLI](https://github.com/Srinjoy-uWu/Gambling-Project-CLI) repository, another project from the same profile.

---

## Live Preview

Open `index.html` in any modern browser — no server required.

---

## Features

| Feature | Detail |
|---|---|
| **Zero dependencies** | Plain HTML + CSS + JS, no frameworks |
| **Faithful port** | `spin()`, `transpose()`, `getWinnings()` logic unchanged |
| **Premium UI** | Dark casino aesthetic, gold accents, glassmorphism cards |
| **Animations** | Staggered reel reveal, win-row glow pulse, confetti bursts |
| **Responsive** | Works on desktop and mobile screens |
| **Accessible** | ARIA roles, `aria-live` regions, keyboard navigation |

---

## How to Play

1. **Deposit** — Enter a starting balance (or tap a quick-amount button)
2. **Select Lines** — Toggle 1, 2, or 3 bet lines
3. **Place Bet** — Enter a bet per line (or use 10% / 25% / Half / All-in shortcuts)
4. **Spin** — Reels reveal column-by-column with staggered animation
5. **Win / Lose** — Matching rows on active lines glow gold and pay out
6. **Cash Out** — Take your balance and return to the deposit screen

---

## Slot Machine Configuration

### Symbol Pool

| Symbol | Count in Pool | Payout Multiplier | Frequency |
|:------:|:---:|:---:|:---:|
| **A** | 3 | **5×** bet | Rare |
| **B** | 4 | **4×** bet | Uncommon |
| **C** | 6 | **3×** bet | Common |
| **D** | 8 | **2×** bet | Very Common |

- 3 rows × 3 columns grid
- A win occurs when all 3 symbols on an active bet line match
- Total wager = bet per line × number of lines

---

## Ported Functions

| Function | Description |
|---|---|
| `spin()` | Builds a weighted symbol pool, randomly fills a 3×3 column-oriented reel |
| `transpose(reels)` | Converts column data into row arrays for display |
| `getWinnings(rows, bet, lines)` | Checks bet lines for matching symbols, calculates payout |

All three functions are kept **logically identical** to the CLI version. The only additions are:
- `getWinnings` now also returns `winningRows[]` (the row indices that won) so the DOM can apply glow highlights.

---

## Project Structure

```
Gambling Game - WEB/
├── index.html   # Markup — two screens (deposit / game), overlay modals
├── style.css    # Styles — dark casino aesthetic, animations, glassmorphism
├── game.js      # Logic — ported game core + DOM event handling
└── README.md    # You are here
```

---

## Design System

- **Font**: [Outfit](https://fonts.google.com/specimen/Outfit) (Google Fonts)
- **Palette**: `#06070d` base dark → gold `#f5a623` accent → teal `#38d9a9` secondary
- **Cards**: Glassmorphism (`backdrop-filter: blur`) with subtle gold border glow
- **Animations**: CSS keyframes for particles, win pulse, spin blur, confetti, overlays

---

## Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 (semantic, ARIA) |
| Style | Vanilla CSS (custom properties, grid, keyframes) |
| Logic | Vanilla JavaScript (ES2020, strict mode) |
| Fonts | Google Fonts CDN |

---

## Original CLI Project

This web version is a port of the Node.js CLI slot machine:
- **Repo**: [Gambling Game CLI](https://github.com/Srinjoy-uWu/Gambling-Project-CLI) — same GitHub profile
- **Tutorial**: JavaScript Full Course for Beginners — https://www.youtube.com/watch?v=E3XxeE7NF30

---

## Getting Started

```bash
# Clone or download the project
git clone <repo-url>

# Open directly in browser — no install needed
start index.html       # Windows
open  index.html       # macOS
xdg-open index.html   # Linux
```

---

*Play responsibly. SlotForge is a demo project only.*
