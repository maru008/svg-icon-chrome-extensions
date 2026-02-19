# Contributing

Thank you for contributing to SVG Preview Downloader.

## Development Setup

1. Clone the repository.
2. Load it as an unpacked extension in Chrome via `chrome://extensions`.
3. Make your changes.
4. Manually test popup behavior:
   - valid SVG preview
   - invalid SVG error states
   - copy and download
   - storage restore after reopening popup

## Coding Guidelines

- Keep dependencies minimal.
- Preserve Manifest V3 compatibility.
- Keep permissions minimal (`storage` only unless strongly justified).
- Prioritize secure defaults when handling untrusted SVG.

## Pull Requests

- Use a descriptive title.
- Explain what changed and why.
- Include test/reproduction steps.
- Update docs when behavior changes.
- Add/update `CHANGELOG.md` for user-visible changes.

## Reporting Bugs

Please use the issue templates in `.github/ISSUE_TEMPLATE/`.

For security-sensitive reports, see `SECURITY.md`.
