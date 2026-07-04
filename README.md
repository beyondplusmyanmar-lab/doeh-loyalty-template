# DOEH Loyalty Template

A **reference app** for the [DOEH loyalty SDK](https://developers.doehpos.com) — a
working example of building on `@beyondplusmm/doehpos-sdk`: SDK-first screens, one-file
branding (`brand.json`), a production token-broker pattern, and EAS build/submit docs.
Fork it to learn the SDK or bootstrap a custom integration.

> **Not a merchant app you publish.** Shops manage loyalty — reward rules, members,
> transactions, QR check-in, tiers — in **pos-bo** (the back office), so there is no
> merchant app to fork and ship. This repo's role is a **developer reference / SDK
> example**. Customer-facing loyalty apps are a **separate** clone-and-own product
> (the consumer starter kit), on a different API plane.

> Status: **v1.2.1 — Loyalty Starter. FROZEN** (maintenance mode — bug fixes, SDK
> parity, docs, and Expo upgrades only; see [`STATUS.md`](./STATUS.md)). It demonstrates
> the stable `loyalty` SDK module end-to-end against the sandbox. The **M8 publishable
> key** design ([`docs/M8-ADR.md`](./docs/M8-ADR.md)) is the seam a real embedded key
> would slot into.

> **New here? Start with [docs/ONBOARDING.md](./docs/ONBOARDING.md)** — the
> clone-to-running-app walkthrough (SDK setup → sandbox), with a checklist and links.

## What it does today

- **Loyalty** — look up a member, earn points (by purchase amount → points), redeem
  points, and read the history ledger. Backed by the stable `loyalty` SDK module.
- **Branding** — name, colours, native ids, and points scheme all live in **one**
  schema-validated file, `brand.json` (single source of truth for the app *and* the
  Expo build). A swap takes a couple of minutes (see [docs/BRANDING.md](./docs/BRANDING.md)).
- **SDK-first** — every network call goes through `@beyondplusmm/doehpos-sdk`.
  There is **no raw HTTP** anywhere in the app.
- **Developer tools** — `pnpm bootstrap` / `pnpm doctor`, a no-key **mock mode**,
  and a dev-only **Sandbox Inspector** (Settings → Developer Tools).

## What's intentionally gated

Sign in, Shop (catalog), and Cart ship as **flagged-off stubs** — visible parts of
the frame that make **no API calls**, because the platform surface behind them does
not exist yet. They turn on when their epics ship (`src/config/features.ts`).

## Quick start

```bash
git clone <your-fork> my-rewards-app && cd my-rewards-app
pnpm bootstrap                          # installs deps, sets up .env, checks your toolchain
EXPO_PUBLIC_DOEH_MODE=mock pnpm start   # build the UI with NO key (in-memory data)
```

That's it — **mock mode** lets you explore earn/redeem/history with no sandbox key.
To use the real sandbox instead, paste an `sk_test_` key in **Settings** (or set
`EXPO_PUBLIC_DOEH_API_KEY` in `.env`) and run `pnpm start`. Run `pnpm doctor`
anytime to validate your config. Full walkthrough: [docs/QUICKSTART.md](./docs/QUICKSTART.md).

## Going to production

The app **never** embeds an `sk_live_` key. Production publishing uses a thin
**token broker** you run (shipped in [`broker/`](./broker)) — it holds the secret
server-side and issues short-lived tokens to the app. See
[docs/PRODUCTION.md](./docs/PRODUCTION.md), [docs/EAS.md](./docs/EAS.md) (build &
submit), and [broker/README.md](./broker/README.md).

## Layout

```
app/              expo-router screens (index, loyalty, settings + gated stubs)
src/api/          SDK client factory (the only network seam)
src/hooks/        useDoehClient, useLoyalty
src/store/        secure credential store
src/config/       brand, env, feature flags
src/components/   themed UI kit (colours from brand.json)
brand.json        ← your white-label config (single source of truth)
brand.schema.json JSON schema for brand.json (editor + CI validation)
app.config.js     derives the Expo/native config from brand.json
scripts/          bootstrap, doctor, validate-brand, validate-examples, loyalty.smoke
broker/           reference token broker for production (you deploy + own it)
examples/         ready-to-copy brand packs (coffee-shop, salon, bakery, …)
docs/             ONBOARDING · QUICKSTART · BRANDING · PRODUCTION · EAS · SUBMISSION
```

## Example brands

Want to see it as your business? Copy a pack from [`examples/`](./examples) —
coffee shop, beauty salon, bakery, restaurant, or bookstore — run `pnpm doctor`,
and you have a branded app in minutes. Branding only, no business logic.

## License

See [LICENSE](./LICENSE).
