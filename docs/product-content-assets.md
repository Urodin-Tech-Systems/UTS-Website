# Product Content Assets

## Genuine product screenshots (copied read-only from product repositories)

| Website path                                           | Source repository | Source relative path                                                  |
| ------------------------------------------------------ | ----------------- | --------------------------------------------------------------------- |
| `public/images/products/opspilot-inventory-assets.png` | UTS-OpsPilot      | `docs/quality/evidence/s3.4/inventory-assets-desktop.png`             |
| `public/images/products/opspilot-inventory-sites.png`  | UTS-OpsPilot      | `docs/quality/evidence/s3.4/inventory-sites-desktop.png`              |
| `public/images/products/mova-dashboard.png`            | MOVA              | `docs/implementation/screenshots/dashboard-authenticated.png`         |
| `public/images/products/mova-organization-profile.png` | MOVA              | `docs/implementation/screenshots/organization-profile-configured.png` |

All four were visually inspected before copying: they show real development
builds with demonstration data only — no credentials, tokens, personal
email addresses or private customer data. Captions on the product pages
state "development build, demonstration data". Product repositories were
not modified. Screenshots are versioned static assets referenced by
`src/lib/product-visuals.ts`; product copy itself remains CMS-managed
(seeded by `scripts/seed-data.ts` with status _In Development_).

## AI-generated illustrative visuals

Two illustrative images were generated with Canva's image tool for optional
supporting use: an IT-infrastructure/network-operations visual (job
`AaJwCl9Z4d9pwS7kITe-0A`, media `MAHdn2fkZxQ`) and a construction-site visual
for the historical Anek Construction reference (job
`AaJwCvaS6xhtgIyxnuX1pA`, media `MAHdn6xOT3w`). The tool only exposed
signed 200px thumbnails (resizing invalidates the signature), so these were
**not** embedded at unacceptable resolution. They remain available in Canva
for a future high-resolution export. When used, they must be captioned as
illustrative imagery — never as real product interfaces or real Anek
projects. No fake screenshots were created.

## Motion and accessibility decisions

- `Reveal` (`src/components/content/Reveal.tsx`): IntersectionObserver-based
  one-shot fade/rise. Content is visible without JavaScript; the hidden
  state is armed only after mount. The global `prefers-reduced-motion`
  reset in `globals.css` makes transitions instant for reduced-motion users.
- `.card-lift`: subtle hover lift on existing service/product cards and
  screenshot figures; keyboard focus states are unchanged (`:focus-visible`).
- No new animation dependency, no parallax, no continuous background motion,
  no layout animation — explicit image dimensions prevent layout shift.
