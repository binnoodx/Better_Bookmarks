# 🍞 Creamy New Tab — Browser Extension

A clean, minimal new tab page with a warm creamy aesthetic. Cross-browser compatible (Chrome, Firefox, Edge).

---

## Features

| Feature | Details |
|---|---|
| 🕐 **Clock & Date** | Live clock updated every 10 seconds |
| 🌤 **Weather** | Uses your geolocation + Open-Meteo (free, no API key needed) |
| 💬 **Quote of the Day** | Rotates daily, cached locally |
| 🔍 **Search Bar** | Switch between Google, DuckDuckGo, Bing |
| 📌 **Bookmarks** | Emoji icons, add/delete, per-profile |
| 👤 **Profiles** | Multiple profiles, each with own bookmarks. Right-click to delete. |
| 🗓 **Calendar** | Navigate months, today highlighted |
| ✅ **To-Do** | Persistent tasks with check/delete |
| 🕑 **Recent Tabs** | Shows recently closed tabs (requires extension permissions) |

---

## Installation

### Chrome / Edge
1. Open `chrome://extensions` (or `edge://extensions`)
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `newtab-extension` folder

### Firefox
1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Select the `manifest.json` file inside the folder

> For permanent Firefox install, the extension needs to be signed via [addons.mozilla.org](https://addons.mozilla.org).

---

## File Structure

```
newtab-extension/
├── manifest.json      # Extension manifest (MV3, cross-browser)
├── newtab.html        # Main new tab page
├── newtab.css         # Styles (creamy palette, Cormorant + DM Sans)
├── newtab.js          # All logic (profiles, widgets, storage)
└── icons/             # Add icon16.png, icon48.png, icon128.png
```

---

## Adding Icons

Place PNG icons in an `icons/` subfolder:
- `icon16.png` — 16×16px
- `icon48.png` — 48×48px  
- `icon128.png` — 128×128px

Or remove the `icons` block from `manifest.json` if you don't need them yet.

---

## Customization

All design tokens are CSS variables at the top of `newtab.css`:
```css
--cream, --oat, --biscuit, --ink, --accent ...
```
Change these to retheme the entire extension instantly.
