# Project Status

## Disposition (2026-07) — SDK reference, not a product

This repo is **not** a merchant app that shops publish. Merchant-side loyalty (reward
rules, members, transactions, QR check-in, tiers) is owned by **pos-bo** (the back office).
Its role is a **developer reference / SDK example** for `@beyondplusmm/doehpos-sdk`
(see the README + the `docs/position-as-sdk-reference` change).

- **As a product → discontinued.** There is no merchant clone-and-own app; pos-bo replaced it.
- **As an SDK reference → kept only while the merchant SDK is offered to external
  developers.** With no external integrators, this repo (and the merchant SDK's public
  surface) is a **candidate for archive**.
- **The "Merchant Mobile Starter Kit" ambition is dropped;** the gated Sign-in / Shop / Cart
  stubs will **not** grow into a product — they implied an app that won't exist.
- **Product energy is on the consumer side** — the shop's customer app (`doeh-shop-app`)
  + the CMS plugin, on the consumer `/mobile` plane. That is the clone-and-own product.

**Net:** frozen as an SDK example; not evolving; archive if the merchant SDK isn't public.

---

## DOEH Loyalty Starter — v1.2.1

```
STATUS: FROZEN

Accepted changes:
  - Bug fixes
  - SDK parity (track doehpos-sdk releases)
  - Documentation
  - Expo / React Native upgrades
  - Examples (branding-only)

Deferred:
  - M8 publishable key   (platform-gated — design only, see docs/M8-ADR.md)
  - Device walkthrough   (human validation on device/simulator)
  - Live sandbox smoke   (operator: pnpm smoke:sandbox with a real key)

Rejected (out of scope — belongs to DOEH platform / first-party apps):
  - Merchant backoffice capabilities
  - Analytics
  - Coupon CMS
  - Loyalty administration / dashboards
  - Tier CRUD / campaign builders
  - Wallet admin
```

## Why frozen

The template is a **complete SDK reference** for the merchant `loyalty` module. Further
value comes from **platform capabilities that unlock the real products** (the consumer
app + CMS plugin), not from expanding a reference kit. Engineering effort is therefore
directed at the platform and the consumer side; this repo only **consumes** what the
platform ships, as an example.

## What "frozen" means in practice

- **PRs that fit "Accepted changes" above are welcome** and reviewed normally.
- **Feature PRs that add merchant administration surfaces are declined** — those
  are first-party / platform concerns, not a clone-and-own starter's job.
- The freeze is **not** end-of-life: SDK parity and toolchain upgrades keep it
  current and shippable indefinitely.

## Open items (none are template engineering)

| Item | Type | Owner | Where |
|------|------|-------|-------|
| M8 publishable key | future, platform-gated | DOEH platform + maintainer | design in [`docs/M8-ADR.md`](./docs/M8-ADR.md) |
| Live sandbox smoke | operator run | operator | `pnpm smoke:sandbox` (needs a real `sk_test_` key) |
| Device walkthrough | human validation | you | [`docs/SUBMISSION.md`](./docs/SUBMISSION.md), [`docs/EAS.md`](./docs/EAS.md) |
