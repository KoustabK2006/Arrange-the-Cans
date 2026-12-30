# 🥫 Arrange the Cans

**A logic puzzle for the browser: match the hidden order of the cans, when Check only tells you *how many* are in the right spot.**

## ✨ Features

- **Realistic cans and cabinets:** SVG cans with metallic shading, a pull tab and 12 label designs, on lit cabinet shelves
- **Drag or tap:** drag cans with mouse, touch or pen (with spring physics and a tilt), or tap two cans to swap them
- **Four modes:** Easy (4 cans, unlimited checks), Medium (6 cans, 20 checks), Hard (8 cans, 30 checks) and Custom (3-12 cans). The check limit is always 5N − 10
- **Grades:** A++ to F, based on how many of your checks you used
- **Check log:** every arrangement you've checked, with one tap to set your shelf back to it
- **Undo** and a **timer** that pauses when you switch tabs
- **Two themes:** Chiller (a cold drinks fridge, the default) and Walnut (warm wood)
- **Sound and feel:** synthesized clinks and fanfares, vibration on phones, and confetti
- **Accessible:** full keyboard play, screen-reader labels, a symbol on every can (colour is never the only clue) and a reduced-motion setting
- **Share:** copy your result, or use the share sheet on phones
- **Installable:** a manifest and service worker for offline play, with self-hosted fonts
- **Nothing is saved:** no accounts, no tracking, no local storage
- **Tested:** 7 unit tests for the rules and 50 browser tests that use real mouse, keyboard and touch input

## 🚀 Getting Started

1. Clone the project:
   ```bash
   git clone https://github.com/KoustabK2006/Arrange-the-Cans.git
   cd Arrange-the-Cans
   ```
2. Play straight away by double-clicking `index.html`.
3. To install it as an app and play offline, serve it over HTTP instead:
   ```bash
   python -m http.server 8765
   ```
   Then open http://127.0.0.1:8765 and choose **Install** in your browser's menu.
4. Run the tests (Node.js 18 or newer):
   ```bash
   npm test
   npm install
   npm run test:e2e
   ```
   `npm test` runs the rule tests. `npm install` is needed once for the browser tests, and `npm run test:e2e` needs the server from step 3 running and Microsoft Edge installed.

## 🧩 Usage

1. Pick a mode on the menu and press **Start game**.
2. Swap cans on **your shelf** until you think they match the **hidden order** in the boxes.
3. Press **Check**. The LED shows how many cans are in the right spot, but not which ones.
4. Use the check log to compare your guesses, and solve it before you run out of checks.

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Swap two cans | Drag one onto the other, or tap both | Arrows to move, `Enter` on both |
| Check | **Check** button | `C` |
| Undo | ↶ button | `U` or `Ctrl+Z` |
| Cancel a selection | Tap the can again | `Esc` |
| Restore an older arrangement | ↺ in the check log | Tab to it, `Enter` |

Grades use the share of your checks used: **A++** ≤ 20% · **A+** ≤ 35% · **A** ≤ 50% · **B** ≤ 65% · **C** ≤ 80% · **D** ≤ 100% · **F** out of checks.

## 🎨 Customization

| What | Where |
|---|---|
| Check limit formula | `checkLimit()` in `javascript/logic.js` |
| Grade thresholds | `GRADES` in `javascript/logic.js` |
| Mode sizes (Easy / Medium / Hard) | `MODES` in `javascript/logic.js` |
| Can flavours, colours, symbols, label patterns | `CAN_COLOURS` and `PATTERNS` in `javascript/cans.js` |
| Default settings (theme, sound, motion) | `Settings.values` in `javascript/settings.js` |
| Cabinet themes (wood, LED, glass) | Variables at the top of `styles/scene.css` |
| Page colours, buttons, fonts | Variables at the top of `styles/base.css` |
| Drag feel (spring stiffness and damping) | `STIFFNESS` and `DAMPING` in `javascript/drag.js` |
| Sounds | `Sound` in `javascript/sound.js` |
| Logo size | `--logo-scale` in `styles/base.css` |

## 📁 Project Structure

```
Arrange-the-Cans/
├── index.html              # Page, dialogs, shared SVG gradients
├── manifest.webmanifest    # App install info
├── sw.js                   # Offline cache (service worker)
├── javascript/
│   ├── logic.js            # Pure rules: shuffle, scoring, grades, share text
│   ├── settings.js         # Settings kept in memory
│   ├── sound.js            # Synthesized sounds + vibration
│   ├── cans.js             # Can artwork and label patterns
│   ├── board.js            # Icons, shelves, swap animations, toast, confetti
│   ├── game.js             # Game state, check, undo, log, clock, result
│   ├── drag.js             # Pointer dragging with spring physics
│   ├── panel.js            # Confirm, how to play, settings, share
│   ├── menu.js             # Start menu and custom options
│   └── main.js             # Start-up and wiring
├── styles/
│   ├── fonts.css           # Self-hosted fonts
│   ├── logo-style.css      # Lotus logo
│   ├── base.css            # Theme tokens, page, buttons, menu
│   ├── scene.css           # Cabinets, shelves, cans, boxes, HUD
│   └── panel.css           # Result, log, dialogs, toast
├── assets/                 # Fonts, icons, preview images
├── tests/
│   ├── logic.test.js       # Unit tests (node --test)
│   └── e2e.js              # Browser tests (puppeteer-core + Edge)
├── package.json
├── LICENSE
└── README.md
```

## 🛠️ Built With

- HTML5 and CSS3 (custom properties, `:has()`, `color-mix()`, `<dialog>`)
- Vanilla JavaScript (no frameworks, no build step)
- SVG for every can, the Web Animations API and canvas confetti
- Pointer Events, Web Audio API, Vibration API, Web Share and Clipboard APIs
- Service Worker and Web App Manifest
- Node.js test runner, and Puppeteer for the browser tests

## 📸 Preview

| Menu | Walnut theme |
|---|---|
| ![Menu](assets/previews/menu.png) | ![Walnut theme](assets/previews/walnut.png) |

| Win | Phone, 12 cans |
|---|---|
| ![Win](assets/previews/win.png) | ![Phone](assets/previews/phone.png) |

## 📄 License

MIT License © 2026 Koustab Koley. See [LICENSE](LICENSE).

## 👤 Author

**Koustab Koley**
- GitHub: [@KoustabK2006](https://github.com/KoustabK2006/)
- LinkedIn: [koustab-koley](https://www.linkedin.com/in/koustab-koley/)
