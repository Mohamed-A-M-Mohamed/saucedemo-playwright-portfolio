What AI agents suggested or did in this repo, and what I decided.

| Date | Agent said / did | My decision | Why |
|---|---|---|---|
| 24.12.2026 | Claude Code: login spec should use the fixture and users.ts | Keep the login steps explicit; only move the credentials to USERS (to do) | Login is what's under test; the logged-in fixture would skip it, and the steps should stay visible |
| 25.12.2026 | Planner (background) stalled ~20 min | Stopped it and reran with a narrower brief (asked for foreground; it still ran in the background) | Cause unconfirmed; the second run showed the save-plan approval and finished |
| 25.12.2026 | Planner wrote 20 scenarios in 6 areas (no limit given) | Selected 5 for generation (1.2, 1.3, 2.1, 2.3, 4.6); rest kept as backlog | Broad brief → broad plan; choosing what's worth automating is my job |
| 25.12.2026 | Plan hardcodes product orders, prices and ids | Compute the expected order from the page | Repo rule: no hardcoded data |
| 25.12.2026 | Plan 1.3 expects the two $15.99 items in a fixed order ("observed tie order") | Dropped that expect; only check prices are descending | Irrelevant observation, not a requirement; the test would fail without a real bug |
| 25.12.2026 | Planner found a Reset App State defect (4.6): badge clears, buttons still show "Remove" | Keep it, marked test.fail | Real bug, documented as expected vs observed |
