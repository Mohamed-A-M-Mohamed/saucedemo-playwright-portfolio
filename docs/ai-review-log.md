What AI agents suggested or did in this repo, and what I decided.

| Date | Agent said / did | My decision | Why |
|---|---|---|---|
| 24.12.2026 | Claude Code: login spec should use the fixture and users.ts | Keep the login steps explicit; only move the credentials to USERS (to do) | Login is what's under test; the logged-in fixture would skip it |