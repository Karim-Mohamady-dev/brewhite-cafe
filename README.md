# Brewhite — Specialty Micro-Roastery & Cafe

An **original rebuild** of a specialty micro-roastery & cafe landing + store page,
inspired by the description of a Facebook reel by "Umair Web app developer"
showing a concept called "BREWHITE". All code, copy and design were written
from scratch for this project — no source code, assets or text from the video
or any seller were copied.

## What it is

A bilingual (English / Arabic, with full RTL support) single-page cafe site:

- Sticky nav with live menu search, language toggle and a bag (cart) counter
- Hero with a CSS/SVG iced-coffee glass visual
- Menu with Espresso / Brews / Pastries tabs (13 items), live search, and
  favorite hearts persisted in localStorage
- Slide-in cart drawer with quantity controls, subtotal and a clearly-labeled
  **demo checkout** (no payment, no real order)
- Interactive roast-process stepper (Source → Roast → Brew → Serve)
- "Visit us" section with opening-hours table that highlights today's row,
  address, phone and a Google Maps directions link
- Footer newsletter with email validation and a success state

## Demo data

All menu items, prices (USD), hours, address and phone number are
**illustrative demo data**. Checkout is a demo only: it shows a confirmation
message and clears the bag — nothing is charged and no order is sent anywhere.

## Tech

React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react`.
Language preference, cart and favorites persist in localStorage
(`brewhite-lang`, `brewhite-cart`, `brewhite-favorites`).

## Run

```bash
npm run build   # type-check + production build (dist/)
npm run dev     # local dev server
```
