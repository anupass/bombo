# GSS Notes – Modern Website

A fully modernised, standalone version of the GSS Notes educational portal.

## 📁 Files included

| File | Description |
|---|---|
| `index.html` | Homepage with hero, subject cards, latest notes, contact form |
| `physics.html` … `botany.html` | Class 11 subject pages (8 subjects) |
| `physics12.html` … `botany12.html` | Class 12 subject pages (8 subjects) |
| `about.html` | About page |
| `contact.html` | Contact page with form |
| `privacy.html` | Privacy policy page |
| `modern-style.css` | Main modern stylesheet (dark mode, CSS variables, glassmorphism) |
| `modern-manager.js` | Notes fetching, filtering, theme toggle, animations |
| `manifest.json` | PWA manifest |

## 🖼️ Image assets (place in the root of your new repo)

These image files are referenced with absolute paths (`/GSS.png` etc.) and must exist alongside the HTML files:

```
GSS.png         – site logo
dimension.png   – physics thumbnail
vector.png      – chemistry thumbnail
heat.png        – mathematics thumbnail
bir purkha.png  – nepali thumbnail
set.png         – english thumbnail
selfish.png     – computer thumbnail
corona.png      – zoology thumbnail
sharing tradition.png – botany thumbnail
yog.png         – founder photo
user.png        – team member photo
```

## 🚀 Deploy to a new repo

1. Create a new GitHub repository (e.g. `gss-notes-modern`)
2. Copy **all** files from this `new-site/` folder into the root of the new repo
3. Also copy the image assets listed above from the parent `anupass/bombo` repo
4. Enable **GitHub Pages** (Settings → Pages → Deploy from `main` branch)
5. Your site will be live at `https://<username>.github.io/<repo>/`

## ✨ Features

- 🌙 **Dark / Light mode** (toggle button in header, persisted in `localStorage`)
- 📱 **Fully responsive** – mobile, tablet, desktop breakpoints
- ⚡ **Dynamic notes** – fetched live from `notes.json` on GitHub raw CDN
- 🎨 **Glassmorphism cards** with smooth hover & reveal animations
- 🔍 **Subject filtering** – each page shows only its subject's notes
- 📄 **PDF viewer** – notes open via jsDelivr CDN for fast loading
