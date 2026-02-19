# SVG Preview Downloader

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![Chrome Extension MV3](https://img.shields.io/badge/Chrome%20Extension-MV3-blue)

A minimal Chrome Extension (Manifest V3) to paste SVG code, sanitize it, preview it, copy it, and download it as an `.svg` file.

This repository is prepared for public GitHub release and Chrome Web Store submission workflows.

## Features

- Live SVG preview while typing (150ms debounce + `requestAnimationFrame`)
- SVG validation with explicit error messages
- Basic sanitization before preview and download
  - Removes dangerous tags like `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, `<link>`, `<meta>`
  - Removes inline event handlers (`onload`, `onclick`, etc.)
  - Removes dangerous `href` / `xlink:href` schemes (`javascript:`, `vbscript:`)
  - Removes dangerous CSS `url(javascript:...)` in `style`
- Download sanitized SVG as a file
- Optional filename input (`image.svg` default)
- Copy current SVG text to clipboard
- Persists last SVG input and filename via `chrome.storage.local`
- No background service worker required

## Repository Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── pull_request_template.md
├── assets/
│   └── README.md
├── icons/
│   ├── source.svg
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── scripts/
│   ├── generate_icons.py
│   └── package.sh
├── CHANGELOG.md
├── CONTRIBUTING.md
├── icon.svg
├── LICENSE
├── PRIVACY.md
├── README.md
├── SECURITY.md
├── manifest.json
├── popup.css
├── popup.html
└── popup.js
```

## Installation (Local Development)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this repository folder.
5. Click the extension icon and open **SVG Preview Downloader**.

## Usage

1. Paste SVG code into the textarea.
2. Confirm the preview updates.
3. Optionally set a filename (default: `image.svg`).
4. Click:
   - **Copy** to copy the current textarea SVG text
   - **Download** to save the sanitized SVG as a file

If the input is empty or invalid, the popup shows an error in red.

## Development

### Prerequisites

- Google Chrome
- `python3` (for icon generation script)
- One renderer tool for icon export:
  - `rsvg-convert` (recommended), or
  - `inkscape`

### Regenerate Extension Icons

`icons/source.svg` is the canonical icon source (the repository also keeps `icon.svg` for compatibility).

```bash
python3 scripts/generate_icons.py
```

Generated files:

- `icons/icon16.png`
- `icons/icon48.png`
- `icons/icon128.png`

### Package for Release (ZIP)

```bash
bash scripts/package.sh
```

Output:

- `dist/extension.zip`

Included in ZIP:

- `manifest.json`
- `popup.html`
- `popup.css`
- `popup.js`
- `icons/icon16.png`
- `icons/icon48.png`
- `icons/icon128.png`

Not included in ZIP:

- `README.md`, `LICENSE`, `PRIVACY.md`, `SECURITY.md`, `CHANGELOG.md`
- `.github/`, `assets/`, `scripts/`, `dist/`
- `icons/source.svg`
- `icon.svg`

## Security

- The extension uses a conservative, basic SVG sanitization pass before preview/download.
- Sanitization is intentionally lightweight and not a full HTML/SVG sanitizer replacement.
- No `eval`, no remote script loading, and no external network requests are used.
- See `SECURITY.md` for reporting vulnerabilities.

## Privacy

**This extension does not collect data.**

- Data is stored only in `chrome.storage.local` on the user’s machine.
- No analytics, telemetry, tracking, or external API calls.
- See `PRIVACY.md` for details.

## Chrome Web Store Notes

Before submission:

1. Rebuild icons from `icons/source.svg` if needed.
2. Create `dist/extension.zip` via `bash scripts/package.sh`.
3. Confirm requested permission is minimal (`storage` only).
4. Verify the privacy disclosure text matches `PRIVACY.md`.
5. Prepare store assets (screenshots, descriptions) in `assets/`.

Data safety statement suggestion:

- No data collection
- No data sharing
- All user-entered content remains local to the browser profile

## FAQ

### Why is my SVG rejected?

The root element must be `<svg>`, and XML parsing must succeed. Broken markup will be reported as invalid.

### Why does the downloaded file differ from my input?

Download uses the sanitized SVG, so dangerous tags/attributes may be removed.

### Does this extension send my SVG anywhere?

No. It performs all processing locally in the popup context.

### Why is `downloads` permission not requested?

The extension uses `Blob` + `URL.createObjectURL()` + `<a download>` in the popup, so `downloads` permission is not required.

## Contributing

Contributions are welcome. Please read `CONTRIBUTING.md` before opening a PR.

## License

MIT License. See `LICENSE`.
