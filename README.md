# Aperture — A Visual Journal 📸

A responsive, film-roll themed image gallery built for the **CodeAlpha Frontend Development Internship — Task 1: Image Gallery**.

🔗 **Live demo:** _add your GitHub Pages / Netlify link here after deploying_

![Aperture Gallery Preview](preview.png)

---

## ✨ Features

- **24 photos across 6 categories** — Mountains, Coastal, Urban, Desert, Forest, Wildlife
- **Navbar** with three sections:
  - **Home** — full gallery grid
  - **Category** dropdown — filter by a single category
  - **Favorites** — a saved-frames view with a live count badge
- **Favorites system** — tap the heart on any photo to save it; favorites persist across visits using `localStorage` (no backend, no database)
- **Lightbox / full-screen viewer** — click any frame to open it large, with:
  - Previous / next navigation (buttons **and** ← → arrow keys)
  - `Esc` to close, click-outside-to-close
  - Favorite toggle directly inside the lightbox
  - Position counter (e.g. `03 / 12`)
- **Smooth hover + transition effects** — image zoom, caption reveal, staggered load-in animation
- **Fully responsive** — 4 columns on desktop → 3 on tablet → 2 → 1 on small phones
- **Accessible defaults** — visible focus states, `prefers-reduced-motion` respected, semantic buttons/labels

---

## 🗂 Project Structure

```
aperture-gallery/
├── index.html      # Markup — navbar, header, gallery grid, lightbox
├── style.css        # All styling (design tokens as CSS variables)
├── script.js         # Data, rendering, routing, favorites, lightbox logic
├── preview.png       # Screenshot for this README (optional — add your own)
└── README.md
```

Three separate files, kept intentionally simple — no build tools, no frameworks, no npm install. Just open `index.html` in a browser.

---

## 🧠 How it works (plain-English, no backend)

This is a **100% front-end** project — everything runs in the browser:

- Photo data lives in a plain JavaScript array in `script.js` (`id`, `location`, `category`).
- Images are pulled live from [Picsum Photos](https://picsum.photos) placeholder URLs — swap in your own photo URLs any time, the object shape stays the same.
- **Favorites are saved with `localStorage`**, so they persist after you close the tab — but there's no server or database involved. If you ever want real multi-device sync, that's where a backend (Node/Express + a database) would come in — not needed for this task.

---

## 🚀 Getting Started

1. Clone or download this repo
2. Open `index.html` directly in your browser — that's it, no install step
3. To use your own photos, edit the `photos` array at the top of `script.js`:
   ```js
   { id: 1018, loc: "Ridge Trail, Dolomites", cat: "mountains" }
   ```
   Replace the `picsum.photos/id/...` URLs in `script.js` with your own image paths/URLs if you'd rather host local images.

---

## 📤 Submission Checklist (CodeAlpha)

- [ ] Push this folder to a repo named `CodeAlpha_ImageGallery`
- [ ] Post your internship status on LinkedIn, tagging **@CodeAlpha**
- [ ] Record a short video walkthrough and share the GitHub repo link
- [ ] Submit via the CodeAlpha submission form

---

## 🛠 Built With

- HTML5
- CSS3 (Custom Properties, Grid, Flexbox, keyframe animations)
- Vanilla JavaScript (ES6+) — no libraries or frameworks
- Google Fonts — Fraunces, Inter, JetBrains Mono

---

## 💡 Ideas for extending this further

- Drag-and-drop upload for your own images (using the File API)
- A search bar to filter by location name
- Dark / light theme toggle
- Download button on the lightbox
- Swipe gestures for mobile lightbox navigation
