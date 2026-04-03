// Header visibility on scroll
let lastScroll = 0;
const header = document.getElementById("header");

window.addEventListener("scroll", () => {
  const currentScroll = window.pageYOffset;
  
  if (currentScroll > lastScroll && currentScroll > 50) {
    header.style.transform = "translateY(-100%)";
  } else {
    header.style.transform = "translateY(0)";
  }
  
  lastScroll = currentScroll;
}, { passive: true });

// Schema.org Structured Data
document.addEventListener("DOMContentLoaded", () => {
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.text = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    url: "https://globalnotees.netlify.app",
    logo: "https://globalnotees.netlify.app/logo(4).png",
  });
  document.head.appendChild(script);
});

// Mobile dropdown toggle
function toggleMobileDropdown(element) {
  element.classList.toggle("active");
}

// Close mobile menu when clicking links
document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const menuLinks = document.querySelectorAll(".mobile-nav a[href]");

  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.checked = false;
    });
  });
});

// Service Worker Registration
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/service-worker.js")
    .then(() => console.log("Service Worker Registered"))
    .catch((err) => console.error("Service Worker registration failed:", err));
}