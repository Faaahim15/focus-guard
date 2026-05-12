# 🛡 FocusGuard

**A minimal Chrome extension that blocks distracting websites on a schedule.**

No accounts. No telemetry. No bloat — just a clean blocklist with timetable scheduling, built entirely with Chrome's native APIs.

---

## ✨ Features

- **Instant blocking** — add any domain and it's blocked immediately
- **Timetable scheduling** — block sites only during specific hours and days (e.g. Reddit blocked Mon–Fri, 9am–5pm)
- **Multiple schedules per site** — stack rules like "block mornings AND evenings"
- **Always-on or scheduled** — sites without a schedule are blocked 24/7 when toggled on
- **Weekly overview** — visual timeline of all your active block windows
- **Works offline** — no external dependencies, everything runs locally

---

## 📦 Installation

### Option A — Download the ZIP (easiest)

1. Go to the [**Releases**](../../releases/latest) page and download `focus-guard.zip`
2. Unzip the file anywhere on your computer
3. Open Chrome and navigate to `chrome://extensions`
4. Enable **Developer mode** using the toggle in the top-right corner
5. Click **Load unpacked** and select the unzipped `focus-guard` folder
6. The 🛡 icon will appear in your toolbar — pin it for easy access

### Option B — Clone and load from source

```bash
git clone https://github.com/YOUR_USERNAME/focus-guard.git
```

Then follow steps 3–6 above, selecting the cloned `focus-guard` folder.

---

## 🚀 How to use

### Blocking a site

1. Click the FocusGuard toolbar icon
2. Type a domain (e.g. `youtube.com`) in the input bar
3. Press **Enter** or **+**
4. The site is now blocked immediately

### Adding a schedule

By default, a site is blocked **all the time** when its toggle is on.  
To restrict blocking to certain hours:

1. Click the **🕐 clock icon** next to a site
2. Select the days of the week
3. Set a start and end time
4. Click **Save**

You can add multiple schedules per site. Sites with no schedule remain blocked 24/7 while enabled.

### Schedule overview

Switch to the **Schedule** tab to see a visual weekly timeline of all your block windows.

---

## 🔒 Privacy

FocusGuard stores your blocklist locally in Chrome's `storage.local` — nothing ever leaves your browser. There are no analytics, no network calls, and no third-party dependencies.

---

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| Extension API | Chrome Manifest V3 |
| Blocking | `declarativeNetRequest` (dynamic rules) |
| Scheduling | `chrome.alarms` (1-minute checks) |
| Storage | `chrome.storage.local` |
| UI | Vanilla HTML/CSS/JS |

---

## 🤝 Contributing

Pull requests are welcome! To get started:

```bash
git clone https://github.com/YOUR_USERNAME/focus-guard.git
cd focus-guard
# Load the folder as an unpacked extension in chrome://extensions
```

Please open an issue first for major changes.

---

## 📄 License

MIT — free to use, modify, and distribute.
