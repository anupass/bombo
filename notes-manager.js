// Fetch notes from external JSON and manage display
const NOTES_JSON_URL = "https://raw.githubusercontent.com/anuprasnepal/notes-storage/refs/heads/main/pdfs/notes.json";
const LATEST_NOTES_LIMIT = 8; // Display 8 latest notes on homepage

// Track current page/filter
let allNotes = [];
let currentFilter = "all";

// Initialize on page load
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const response = await fetch(NOTES_JSON_URL);
    if (!response.ok) throw new Error("Failed to fetch notes");
    allNotes = await response.json();
    
    // Determine which page we're on and display accordingly
    const currentPage = window.location.pathname;
    
    if (currentPage.includes("index.html") || currentPage === "/" || currentPage.endsWith(".html") === false) {
      displayLatestNotes();
    } else if (currentPage.includes("physics")) {
      displayNotesBySubject("physics");
    } else if (currentPage.includes("chemistry")) {
      displayNotesBySubject("chemistry");
    } else if (currentPage.includes("math")) {
      displayNotesBySubject("mathematics");
    } else if (currentPage.includes("nepali")) {
      displayNotesBySubject("nepali");
    } else if (currentPage.includes("english")) {
      displayNotesBySubject("english");
    } else if (currentPage.includes("computer")) {
      displayNotesBySubject("computer");
    } else if (currentPage.includes("zoology")) {
      displayNotesBySubject("zoology");
    } else if (currentPage.includes("botany")) {
      displayNotesBySubject("botany");
    }
  } catch (error) {
    console.error("Error loading notes:", error);
    showError("Failed to load notes. Please refresh the page.");
  }
});

/**
 * Display the 8 latest notes on the homepage - CARD FORMAT
 */
function displayLatestNotes() {
  const latestNotesContainer = document.getElementById("latestNotes");
  if (!latestNotesContainer) return;

  const latestNotes = allNotes
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, LATEST_NOTES_LIMIT);

  if (latestNotes.length === 0) {
    latestNotesContainer.innerHTML = '<div class="state-msg">No notes available yet.</div>';
    return;
  }

  latestNotesContainer.className = "subject";
  latestNotesContainer.innerHTML = latestNotes
    .map((note, index) => createNoteCard(note, index))
    .join("");
}

/**
 * Display all notes for a specific subject on subject pages - LIST FORMAT
 */
function displayNotesBySubject(subject) {
  const notesContainer = document.getElementById("notes-container") || 
                         document.getElementById("newNotes") ||
                         createNotesContainer();

  // Filter notes by subject (case-insensitive)
  const subjectNotes = allNotes
    .filter(note => note.subject?.toLowerCase() === subject.toLowerCase())
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (subjectNotes.length === 0) {
    notesContainer.innerHTML = '<div class="state-msg">No notes available for this subject.</div>';
    return;
  }

  // Use list format instead of card grid
  notesContainer.className = "notes-list";
  notesContainer.innerHTML = subjectNotes
    .map((note) => createNoteListItem(note))
    .join("");
}

/**
 * Create a text-based note list item (for subject pages)
 */
function createNoteListItem(note) {
  const viewableUrl = convertToViewableUrl(note.url);
  
  return `
    <div class="note-list-item">
    <hr>
      <div class="note-title">${note.title} </div>
      <a href="${viewableUrl}" target="_blank" rel="noopener noreferrer" class="note-button">
        Note
      </a>
      <hr>
    </div>
  `;
}

/**
 * Create a card-based note (for homepage latest notes)
 */
function createNoteCard(note, index) {
  const viewableUrl = convertToViewableUrl(note.url);
  
  return `
    <div class="box${(index % 8) + 1}">
      <a href="${viewableUrl}" target="_blank" rel="noopener noreferrer">
        <div class="image-container">
          <img src="${note.thumbnail || getThumbnailForSubject(note.subject)}" 
               alt="${note.title}" 
               onerror="this.src='${getThumbnailForSubject(note.subject)}'">
          <div class="text-overlay">
            <h3>${note.title}</h3>
          </div>
        </div>
      </a>
    </div>
  `;
}

/**
 * Convert GitHub raw URLs to JSDelivr CDN URLs for PDF viewing
 */
function convertToViewableUrl(url) {
  if (!url) return "#";
  
  // Convert raw.githubusercontent.com URLs to cdn.jsdelivr.net/gh
  if (url.includes("raw.githubusercontent.com")) {
    return url
      .replace("raw.githubusercontent.com", "cdn.jsdelivr.net/gh")
      .replace("/refs/heads/", "@");
  }
  
  // Handle OneDrive URLs
  if (url.includes("1drv.ms")) {
    return url;
  }
  
  // Handle other URL formats
  return url;
}

/**
 * Get thumbnail image for a subject (fallback)
 */
function getThumbnailForSubject(subject) {
  const thumbnails = {
    "physics": "/dimension.png",
    "chemistry": "/vector.png",
    "mathematics": "/heat.png",
    "nepali": "/bir purkha.png",
    "english": "/set.png",
    "computer": "/selfish.png",
    "zoology": "/corona.png",
    "botany": "/sharing tradition.png",
  };
  
  return thumbnails[subject?.toLowerCase()] || "/GSS.png";
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
  try {
    const date = new Date(dateString + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  } catch (error) {
    console.warn("Error formatting date:", error);
    return dateString;
  }
}

/**
 * Show error message
 */
function showError(message) {
  const container = document.getElementById("latestNotes") || 
                    document.getElementById("newNotes") ||
                    document.getElementById("notes-container");
  if (container) {
    container.innerHTML = `<div class="state-msg" style="color: red;">⚠ ${message}</div>`;
  }
}

/**
 * Create notes container if it doesn't exist
 */
function createNotesContainer() {
  const container = document.createElement("div");
  container.id = "notes-container";
  container.className = "notes-list";
  document.body.appendChild(container);
  return container;
}

/**
 * Manually trigger display based on current page
 */
function initializeNotesDisplay() {
  const currentPage = window.location.pathname;
  
  if (currentPage.includes("index.html") || currentPage === "/" || currentPage.endsWith(".html") === false) {
    displayLatestNotes();
  } else if (currentPage.includes("physics")) {
    displayNotesBySubject("physics");
  } else if (currentPage.includes("chemistry")) {
    displayNotesBySubject("chemistry");
  } else if (currentPage.includes("math")) {
    displayNotesBySubject("mathematics");
  } else if (currentPage.includes("nepali")) {
    displayNotesBySubject("nepali");
  } else if (currentPage.includes("english")) {
    displayNotesBySubject("english");
  } else if (currentPage.includes("computer")) {
    displayNotesBySubject("computer");
  } else if (currentPage.includes("zoology")) {
    displayNotesBySubject("zoology");
  } else if (currentPage.includes("botany")) {
    displayNotesBySubject("botany");
  }
}

/**
 * Get all notes for a specific subject
 */
function getNotesForSubject(subject) {
  return allNotes
    .filter(note => note.subject?.toLowerCase() === subject.toLowerCase())
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

/**
 * Get latest notes
 */
function getLatestNotes(limit = LATEST_NOTES_LIMIT) {
  return allNotes
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}

/**
 * Search notes by title or chapter
 */
function searchNotes(query) {
  const lowerQuery = query.toLowerCase();
  return allNotes.filter(note => 
    note.title?.toLowerCase().includes(lowerQuery) ||
    note.chapter?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get all available subjects
 */
function getAvailableSubjects() {
  const subjects = new Set();
  allNotes.forEach(note => {
    if (note.subject) {
      subjects.add(note.subject.toLowerCase());
    }
  });
  return Array.from(subjects).sort();
}

/**
 * Reload notes from URL
 */
async function reloadNotes() {
  try {
    const response = await fetch(NOTES_JSON_URL);
    if (!response.ok) throw new Error("Failed to fetch notes");
    allNotes = await response.json();
    console.log("Notes reloaded successfully");
    initializeNotesDisplay();
  } catch (error) {
    console.error("Error reloading notes:", error);
    showError("Failed to reload notes. Please refresh the page.");
  }
}

// Expose functions globally for use in HTML
window.displayNotesBySubject = displayNotesBySubject;
window.displayLatestNotes = displayLatestNotes;
window.initializeNotesDisplay = initializeNotesDisplay;
window.getNotesForSubject = getNotesForSubject;
window.getLatestNotes = getLatestNotes;
window.searchNotes = searchNotes;
window.getAvailableSubjects = getAvailableSubjects;
window.reloadNotes = reloadNotes;

/**
 * Display all notes for a specific subject on subject pages - LIST FORMAT
 */
function displayNotesBySubject(subject) {
  const notesContainer = document.getElementById("notes-container") || 
                         document.getElementById("newNotes") ||
                         createNotesContainer();

  // Filter notes by subject (case-insensitive)
  const subjectNotes = allNotes
    .filter(note => note.subject?.toLowerCase() === subject.toLowerCase())
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (subjectNotes.length === 0) {
    notesContainer.innerHTML = '<div class="state-msg">No notes available for this subject.</div>';
    return;
  }

  // Add heading dynamically
  const subjectName = subject.charAt(0).toUpperCase() + subject.slice(1);
  const heading = `<h2 style="text-align: center; margin: 20px 0; color: #021b43;"><u>CLASS 11 ${subjectName}</u></h2>`;
  const bar = `<hr>`;

  // Use list format instead of card grid
  notesContainer.className = "notes-list";
  notesContainer.innerHTML = heading + bar + subjectNotes
    .map((note) => createNoteListItem(note))
    .join("");
}