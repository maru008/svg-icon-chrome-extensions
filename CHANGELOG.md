# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-02-19

### Added

- Initial Manifest V3 release
- Popup UI with SVG textarea, preview area, filename input, copy button, and download button
- Live preview updates with debounce and `requestAnimationFrame`
- Local persistence via `chrome.storage.local` for last SVG input and filename
- Packaging and icon generation scripts
- Public repository documentation set (`PRIVACY.md`, `SECURITY.md`, `CONTRIBUTING.md`)

### Security

- Basic SVG sanitization before preview and download
- Event-attribute stripping (`on*`) and dangerous URL scheme filtering (`javascript:`, `vbscript:`)
- Dangerous SVG/HTML-like tag filtering (`script`, `foreignObject`, `iframe`, `object`, `embed`, `link`, `meta`)
