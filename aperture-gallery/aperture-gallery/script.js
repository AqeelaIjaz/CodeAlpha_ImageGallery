/* =========================================================
   APERTURE — A Visual Journal
   script.js — all interactivity: routing, filtering,
   favorites (persisted via localStorage) and the lightbox.
   No backend — everything runs client-side in the browser.
========================================================= */

// ---------- 1. Photo data ----------
// Swap the picsum URLs below for your own images any time —
// just keep the same object shape (id, loc, cat).
const photos = [
  { id: 1018, loc: "Ridge Trail, Dolomites",    cat: "mountains" },
  { id: 1036, loc: "Cliffside, Faroe Islands",  cat: "mountains" },
  { id: 1043, loc: "Alpine Lake, Banff",        cat: "mountains" },
  { id: 1049, loc: "Snowline, Karakoram",       cat: "mountains" },

  { id: 1002, loc: "Tidepools, Big Sur",        cat: "coastal" },
  { id: 1015, loc: "Fjord Bend, Norway",        cat: "coastal" },
  { id: 1053, loc: "Harbor Light, Lisbon",      cat: "coastal" },
  { id: 1062, loc: "Coral Coast, Zanzibar",     cat: "coastal" },

  { id: 1024, loc: "Midnight Market, Osaka",    cat: "urban" },
  { id: 1031, loc: "Rooftops, Lahore",          cat: "urban" },
  { id: 1048, loc: "Old Quarter, Istanbul",     cat: "urban" },
  { id: 1060, loc: "Neon Alley, Seoul",         cat: "urban" },

  { id: 1069, loc: "Salt Flats, Atacama",       cat: "desert" },
  { id: 1074, loc: "Canyon Light, Utah",        cat: "desert" },
  { id: 1080, loc: "Dune Ridge, Wahiba Sands",  cat: "desert" },
  { id: 1084, loc: "Red Sands, Thar",           cat: "desert" },

  { id: 1019, loc: "Fog Line, Redwoods",        cat: "forest" },
  { id: 1039, loc: "Fern Grove, Kyoto",         cat: "forest" },
  { id: 1044, loc: "Pine Break, Bavaria",       cat: "forest" },
  { id: 1056, loc: "Canopy Walk, Amazon",       cat: "forest" },

  { id: 1025, loc: "Watering Hole, Serengeti",  cat: "wildlife" },
  { id: 1029, loc: "Reef Edge, Palawan",        cat: "wildlife" },
  { id: 1040, loc: "Meadow Grazers, Scotland",  cat: "wildlife" },
  { id: 1047, loc: "Dawn Flight, Okavango",     cat: "wildlife" },
];

const CATEGORY_LABELS = {
  all: "All Frames",
  mountains: "Mountains",
  coastal: "Coastal",
  urban: "Urban",
  desert: "Desert",
  forest: "Forest",
  wildlife: "Wildlife",
};

// ---------- 2. Favorites (persisted in localStorage) ----------
const FAV_KEY = "aperture_favorites";

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return []; // localStorage unavailable — favorites just won't persist
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  } catch (e) {
    /* ignore — non-critical */
  }
}

let favorites = loadFavorites(); // array of photo ids

function isFavorite(id) {
  return favorites.includes(id);
}

function toggleFavorite(id) {
  favorites = isFavorite(id)
    ? favorites.filter((f) => f !== id)
    : [...favorites, id];
  saveFavorites(favorites);
  updateFavBadge();
}

function updateFavBadge() {
  document.getElementById("favBadge").textContent = favorites.length;
}

// ---------- 3. App state ----------
let currentView = "home";       // "home" | "favorites"
let currentCategory = "all";    // active category filter (home view only)
let visibleList = [];           // currently rendered photo list (drives lightbox nav)

// ---------- 4. DOM refs ----------
const galleryEl = document.getElementById("gallery");
const emptyStateEl = document.getElementById("emptyState");
const pageTitleEl = document.getElementById("pageTitle");
const pageSubEl = document.getElementById("pageSub");
const eyebrowEl = document.getElementById("eyebrow");
const activeFilterEl = document.getElementById("activeFilter");
const activeFilterLabelEl = document.getElementById("activeFilterLabel");

// ---------- 5. Rendering ----------
function getPhotosForCurrentView() {
  if (currentView === "favorites") {
    return photos.filter((p) => isFavorite(p.id));
  }
  if (currentCategory === "all") return photos;
  return photos.filter((p) => p.cat === currentCategory);
}

function render() {
  visibleList = getPhotosForCurrentView();
  galleryEl.innerHTML = "";

  // Header copy per view
  if (currentView === "favorites") {
    pageTitleEl.innerHTML = "Your <em>favorites</em>";
    pageSubEl.textContent = "The frames you've pinned from the roll. Tap the heart again to remove one.";
    eyebrowEl.textContent = `Saved · ${favorites.length} Exposure${favorites.length === 1 ? "" : "s"}`;
    activeFilterEl.style.display = "none";
  } else {
    pageTitleEl.innerHTML = "Aperture — <em>a visual journal</em>";
    pageSubEl.textContent = "A contact sheet from the road: mountains, coastlines, cities, deserts, forests and the creatures in between.";
    eyebrowEl.textContent = `Roll 001 · ${photos.length} Exposures`;
    if (currentCategory === "all") {
      activeFilterEl.style.display = "none";
    } else {
      activeFilterEl.style.display = "flex";
      activeFilterLabelEl.textContent = CATEGORY_LABELS[currentCategory];
    }
  }

  // Empty state (favorites only)
  if (currentView === "favorites" && visibleList.length === 0) {
    emptyStateEl.style.display = "block";
    galleryEl.style.display = "none";
    return;
  }
  emptyStateEl.style.display = "none";
  galleryEl.style.display = "grid";

  visibleList.forEach((p, i) => {
    const frame = document.createElement("div");
    frame.className = "frame";
    frame.dataset.id = p.id;

    frame.innerHTML = `
      <img src="https://picsum.photos/id/${p.id}/700/875" alt="${p.loc}" loading="lazy">
      <div class="frame-overlay">
        <div class="frame-top">
          <span class="frame-num">${String(i + 1).padStart(2, "0")}</span>
          <button class="fav-btn ${isFavorite(p.id) ? "active" : ""}" data-id="${p.id}" aria-label="Toggle favorite">
            ${isFavorite(p.id) ? "♥" : "♡"}
          </button>
        </div>
        <div class="frame-caption">
          <div class="loc">${p.loc}</div>
          <div class="cat">${p.cat}</div>
        </div>
      </div>
    `;

    // Open lightbox on frame click (but not when the heart is clicked)
    frame.addEventListener("click", (e) => {
      if (e.target.closest(".fav-btn")) return;
      openLightbox(p.id);
    });

    // Favorite toggle
    frame.querySelector(".fav-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(p.id);
      render(); // re-render to reflect new state / remove from favorites view
    });

    galleryEl.appendChild(frame);
  });
}

// ---------- 6. Navbar: view switching ----------
function setActiveNav(view) {
  document.querySelectorAll(".nav-link[data-nav]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === view);
  });
}

document.querySelectorAll('[data-nav="home"]').forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    currentView = "home";
    setActiveNav("home");
    render();
  })
);

document.querySelector('[data-nav="favorites"]').addEventListener("click", () => {
  currentView = "favorites";
  setActiveNav("favorites");
  render();
});

// ---------- 7. Category dropdown ----------
const categoryToggle = document.getElementById("categoryToggle");
const categoryMenu = document.getElementById("categoryMenu");

categoryToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  categoryMenu.classList.toggle("open");
});

document.addEventListener("click", () => categoryMenu.classList.remove("open"));

categoryMenu.querySelectorAll(".dropdown-item").forEach((item) => {
  item.addEventListener("click", () => {
    currentCategory = item.dataset.category;
    currentView = "home";
    setActiveNav("home");
    categoryMenu.querySelectorAll(".dropdown-item").forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    categoryMenu.classList.remove("open");
    render();
  });
});

document.getElementById("clearFilter").addEventListener("click", () => {
  currentCategory = "all";
  categoryMenu.querySelectorAll(".dropdown-item").forEach((i) =>
    i.classList.toggle("active", i.dataset.category === "all")
  );
  render();
});

// ---------- 8. Lightbox ----------
const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lbImage");
const lbLoc = document.getElementById("lbLoc");
const lbCat = document.getElementById("lbCat");
const lbCount = document.getElementById("lbCount");
const lbFav = document.getElementById("lbFav");

let currentId = null;

function openLightbox(id) {
  currentId = id;
  renderLightbox();
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}

function renderLightbox() {
  const p = photos.find((ph) => ph.id === currentId);
  if (!p) return;
  lbImage.src = `https://picsum.photos/id/${p.id}/1200/1500`;
  lbImage.alt = p.loc;
  lbLoc.textContent = p.loc;
  lbCat.textContent = "· " + p.cat;

  const pos = visibleList.findIndex((ph) => ph.id === currentId) + 1;
  lbCount.textContent = `· ${String(pos).padStart(2, "0")} / ${String(visibleList.length).padStart(2, "0")}`;

  lbFav.classList.toggle("active", isFavorite(p.id));
  lbFav.textContent = isFavorite(p.id) ? "♥" : "♡";
}

function stepLightbox(dir) {
  if (visibleList.length === 0) return;
  let pos = visibleList.findIndex((ph) => ph.id === currentId);
  pos = (pos + dir + visibleList.length) % visibleList.length;
  currentId = visibleList[pos].id;
  renderLightbox();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("lbPrev").addEventListener("click", () => stepLightbox(-1));
document.getElementById("lbNext").addEventListener("click", () => stepLightbox(1));
document.getElementById("lbClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

lbFav.addEventListener("click", () => {
  toggleFavorite(currentId);
  renderLightbox();
  render(); // keep grid + badge in sync
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") stepLightbox(1);
  if (e.key === "ArrowLeft") stepLightbox(-1);
});

// ---------- 9. Init ----------
updateFavBadge();
render();
