# World-Answerable Agency Explorer

A private, local-first epistemic atlas built from `World-Answerable_Agency.md` and the local evidence map.

The explorer has three complementary modes:

- **Learn** — eight canonical overview areas and 55 populated concept, comparison, protocol, and reference pages.
- **Watch** — three structured World Trace dossiers spanning regeneration, payoff-shaped perception, and administrative air-quality ranking.
- **Explore** — three deterministic Field Lab state machines plus optional contextual Gemini lenses.

## Run locally

```bash
npm install
npm run dev
```

Canonical reading, relations, cases, and simulations work without Gemini.

For contextual generation, copy `.env.example` to `.env` and set a server-only key:

```dotenv
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash-lite
```

Never prefix the key with `VITE_`. The local Vite middleware sends allowlisted requests to the Gemini Interactions API with `store:false`, schema-constrained JSON, and a limited local evidence packet. Generation is free only while the Google project has free-tier quota.

## Authorship model

- Canonical and authored-seed pages live in the typed atlas manifest and authored content registry.
- World Trace truth lives in validated deterministic definitions.
- Lab truth lives in scenario-specific deterministic functions.
- Gemini output is always provisional.
- Provisional output can be discarded, saved under **Field Notes**, or compared side by side and explicitly promoted.
- Production builds remove authoring controls and server secrets.

## Validation

```bash
npm test
npm run build
```

Tests cover manifest integrity, typed relationships, URL round-trips, World Trace schemas, deterministic simulation invariants, and Gemini response contracts.

## Important files

- `src/data/index.ts` — categories, page manifest, stable IDs, and slugs
- `src/data/content.ts` — authored canonical spine and overview bodies
- `src/data/worldTraces.ts` — shared schema and three flagship dossiers
- `src/data/simulations.ts` — three deterministic lab state machines
- `vite-plugin-content-api.ts` — local persistence and server-side Gemini proxy
- `src/tests/` — validation suite

