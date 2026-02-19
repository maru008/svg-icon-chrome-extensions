# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |

## Reporting a Vulnerability

If you discover a security issue, please use one of these channels:

1. Preferred: GitHub Security Advisory (`Report a vulnerability` in the repository security tab)
2. Alternative: Open an issue and clearly mark it as a security concern

Please include:

- A clear description of the issue
- Reproduction steps
- Impact assessment
- Suggested fix (if available)

## Response Expectations

- Initial triage target: within 7 days
- Fix timeline: depends on severity and maintainer availability
- Public disclosure: after a fix is available when possible

## Scope Notes

This extension handles untrusted SVG input locally and applies basic sanitization before preview/download. Sanitization is best-effort and should not be treated as a formally verified sandbox.
