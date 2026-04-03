/**
 * modern-manager.js
 * Notes manager with modern UI interactions for the redesigned GSS Notes site.
 * Compatible with modern-index.html and modern-math.html (and any future modern-*.html pages).
 */

const NOTES_JSON_URL =
  "https://raw.githubusercontent.com/anuprasnepal/notes-storage/refs/heads/main/pdfs/notes.json";
const LATEST_NOTES_LIMIT = 8;

let allNotes = [];

// ─── Initialise ──────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async () => {
  initTheme();
  initHeader();
  initMobileNav();
  initRevealAnimations();

  try {
    const response = await fetch(NOTES_JSON_URL);
    if (!response.ok) throw new Error("Failed to fetch notes");
    allNotes = await response.json();

    const path = window.location.pathname;

    // modern-math.html uses URL params set by inline script
    if (window._subjectPageSubject) {
      displayNotesBySubject(window._subjectPageSubject);
    } else if (
      path.includes("modern-index") ||
      path === "/" ||
      !path.endsWith(".html")
    ) {
      displayLatestNotes();
    } else if (path.includes("physics")) {
      displayNotesBySubject("physics");
    } else if (path.includes("chemistry")) {
      displayNotesBySubject("chemistry");
    } else if (path.includes("math")) {
      displayNotesBySubject("mathematics");
    } else if (path.includes("nepali")) {
      displayNotesBySubject("nepali");
    } else if (path.includes("english")) {
      displayNotesBySubject("english");
    } else if (path.includes("computer")) {
      displayNotesBySubject("computer");
    } else if (path.includes("zoology")) {
      displayNotesBySubject("zoology");
    } else if (path.includes("botany")) {
      displayNotesBySubject("botany");
    } else {
      displayLatestNotes();
    }
  } catch (error) {
    console.error("Error loading notes:", error);
    showError("Failed to load notes. Please refresh the page.");
  }
});

// ─── Theme ────────────────────────────────────────────────────────────────────

function initTheme() {
  const saved = localStorage.getItem("m-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  applyTheme(theme);

  const btn = document.getElementById("m-theme-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("m-theme", theme);
  const btn = document.getElementById("m-theme-toggle");
  if (btn) {
    btn.innerHTML =
      theme === "dark"
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
}

// ─── Header scroll behaviour ─────────────────────────────────────────────────

function initHeader() {
  const header = document.getElementById("m-header");
  if (!header) return;

  let lastY = 0;

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (y > lastY && y > 80) {
        header.classList.add("hidden");
      } else {
        header.classList.remove("hidden");
      }
      header.classList.toggle("scrolled", y > 20);
      lastY = y;
    },
    { passive: true }
  );

  // Desktop dropdowns – toggle on click, close on outside click
  document.querySelectorAll(".m-dropdown-trigger").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const dropdown = trigger.nextElementSibling;
      const isOpen = dropdown.classList.contains("open");
      closeAllDropdowns();
      if (!isOpen) dropdown.classList.add("open");
    });
  });

  document.addEventListener("click", closeAllDropdowns);
}

function closeAllDropdowns() {
  document.querySelectorAll(".m-dropdown.open").forEach((d) =>
    d.classList.remove("open")
  );
}

// ─── Mobile navigation ────────────────────────────────────────────────────────

function initMobileNav() {
  const btn = document.getElementById("m-menu-btn");
  const nav = document.getElementById("m-mobile-nav");
  if (!btn || !nav) return;

  btn.addEventListener("click", () => {
    const isOpen = nav.classList.contains("open");
    if (isOpen) {
      nav.classList.remove("open");
      btn.classList.remove("open");
      document.body.style.overflow = "";
    } else {
      nav.classList.add("open");
      btn.classList.add("open");
      document.body.style.overflow = "hidden";
    }
  });

  // Close when a real link is clicked
  nav.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      btn.classList.remove("open");
      document.body.style.overflow = "";
    });
  });
}

// ─── Reveal animations (IntersectionObserver) ────────────────────────────────

function initRevealAnimations() {
  const els = document.querySelectorAll(".m-reveal");
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  els.forEach((el) => observer.observe(el));
}

// ─── Mobile sub-menu toggle (called from HTML) ───────────────────────────────

function toggleMobileSubMenu(btn) {
  const sub = btn.nextElementSibling;
  if (!sub) return;
  sub.classList.toggle("open");
  const icon = btn.querySelector("i");
  if (icon) icon.classList.toggle("fa-rotate-180");
}

// expose for HTML onclick
window.toggleMobileSubMenu = toggleMobileSubMenu;

// ─── Subject tab switching (homepage) ────────────────────────────────────────

function switchClass(classNum) {
  document.querySelectorAll(".m-class-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.class === String(classNum));
  });
  document.querySelectorAll(".m-subjects-pane").forEach((p) => {
    p.style.display = p.dataset.class === String(classNum) ? "" : "none";
  });
}

window.switchClass = switchClass;

// ─── Display: latest notes cards (homepage) ──────────────────────────────────

function displayLatestNotes() {
  const container = document.getElementById("m-latest-notes");
  if (!container) return;

  const latest = [...allNotes]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, LATEST_NOTES_LIMIT);

  if (latest.length === 0) {
    container.innerHTML = emptyState("No notes available yet.");
    return;
  }

  container.className = "m-notes-grid";
  container.innerHTML = latest.map(createNoteCard).join("");
}

function createNoteCard(note) {
  const url = convertToViewableUrl(note.url);
  const thumb = note.thumbnail || getThumbnailForSubject(note.subject);
  const subjectLabel =
    note.subject
      ? note.subject.charAt(0).toUpperCase() + note.subject.slice(1)
      : "Notes";

  return `
    <a href="${url}" target="_blank" rel="noopener noreferrer" class="m-note-card m-reveal">
      <div class="m-note-card-thumb">
        <img src="${thumb}" alt="${escapeHtml(note.title)}"
             onerror="this.src='${getThumbnailForSubject(note.subject)}'">
        <div class="m-note-card-overlay">
          <span class="m-note-subject-chip">${escapeHtml(subjectLabel)}</span>
        </div>
      </div>
      <div class="m-note-card-body">
        <div class="m-note-card-title">${escapeHtml(note.title)}</div>
        <div class="m-note-card-meta">
          <span class="m-note-card-date">
            <i class="fa-regular fa-calendar fa-xs"></i>
            ${formatDate(note.date)}
          </span>
        </div>
      </div>
    </a>`;
}

// ─── Display: notes list (subject page) ──────────────────────────────────────

function displayNotesBySubject(subject) {
  const container =
    document.getElementById("m-notes-container") ||
    document.getElementById("notes-container") ||
    createNotesContainer();

  const notes = [...allNotes]
    .filter((n) => n.subject?.toLowerCase() === subject.toLowerCase())
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Update count badge
  const countEl = document.getElementById("m-notes-count");
  if (countEl) {
    countEl.textContent = `${notes.length} note${notes.length !== 1 ? "s" : ""}`;
  }

  if (notes.length === 0) {
    container.innerHTML = emptyState("No notes available for this subject yet.");
    return;
  }

  container.className = "m-notes-list";
  container.innerHTML = notes.map(createNoteItem).join("");

  // Trigger reveal animations
  requestAnimationFrame(() => {
    container.querySelectorAll(".m-reveal").forEach((el, i) => {
      setTimeout(() => el.classList.add("visible"), i * 60);
    });
  });
}

function createNoteItem(note) {
  const url = convertToViewableUrl(note.url);
  return `
    <div class="m-note-item m-reveal">
      <div class="m-note-item-icon">📄</div>
      <div class="m-note-item-text">
        <div class="m-note-item-title">${escapeHtml(note.title)}</div>
        <div class="m-note-item-meta">
          <i class="fa-regular fa-calendar fa-xs"></i>
          ${formatDate(note.date)}
        </div>
      </div>
      <a href="${url}" target="_blank" rel="noopener noreferrer" class="m-note-item-btn">
        <i class="fa-regular fa-file-pdf fa-sm"></i> View
      </a>
    </div>`;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function convertToViewableUrl(url) {
  if (!url) return "#";
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "raw.githubusercontent.com") {
      parsed.hostname = "cdn.jsdelivr.net";
      // /anuprasnepal/notes-storage/refs/heads/main/… → /gh/anuprasnepal/notes-storage@main/…
      parsed.pathname = "/gh" + parsed.pathname.replace("/refs/heads/", "@");
      return parsed.toString();
    }
  } catch {
    // Not a full URL — return as-is
  }
  return url;
}

function getThumbnailForSubject(subject) {
  const map = {
    physics: "/dimension.png",
    chemistry: "/vector.png",
    mathematics: "/heat.png",
    nepali: "/bir purkha.png",
    english: "/set.png",
    computer: "/selfish.png",
    zoology: "/corona.png",
    botany: "/sharing tradition.png",
  };
  return map[subject?.toLowerCase()] || "/GSS.png";
}

function formatDate(dateString) {
  if (!dateString) return "";
  try {
    return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function emptyState(msg) {
  return `
    <div class="m-state-msg">
      <span class="m-state-icon">📭</span>
      ${escapeHtml(msg)}
    </div>`;
}

function showError(message) {
  const containers = [
    document.getElementById("m-latest-notes"),
    document.getElementById("m-notes-container"),
    document.getElementById("notes-container"),
  ];
  const container = containers.find(Boolean);
  if (container) {
    container.innerHTML = `
      <div class="m-state-msg" style="color:#ef4444;">
        <span class="m-state-icon">⚠️</span>
        ${escapeHtml(message)}
      </div>`;
  }
}

function createNotesContainer() {
  const div = document.createElement("div");
  div.id = "m-notes-container";
  div.className = "m-notes-list";
  document.body.appendChild(div);
  return div;
}

// ─── Expose globals ───────────────────────────────────────────────────────────
window.displayNotesBySubject = displayNotesBySubject;
window.displayLatestNotes = displayLatestNotes;
window.switchClass = switchClass;
