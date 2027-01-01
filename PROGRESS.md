# Home Cho: progress and handoff

Read this, `ASSUMPTIONS.md` and `BRIEF.md` (specification) first.
Mode: autonomous build of 8 phases. Continue from the first unticked phase.
After each phase: tick it, run `pnpm typecheck`, commit "Phase N: <title>", push to `master`.
Never delete the owner's data or files. Never commit secrets.

- [x] Phase 1: Foundation
- [x] Phase 2: Storefront
- [x] Phase 3: Orders and checkout
- [x] Phase 4: Store admin
- [x] Phase 5: Stock and expenses
- [x] Phase 6: Sales and profit
- [x] Phase 7: Notifications and extras
- [x] Phase 8: Hardening and launch

## State after Phase 8
- All phases built. Type check, lint, unit tests and production build pass.
- Not yet run against real Clerk, Sanity or Gmail accounts: do the manual test checklist with real keys and fix what it finds.
