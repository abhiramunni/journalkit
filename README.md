# JournalKit — Ten Quiet Minutes, One Honest Page

A private daily journal and mood companion. Pick how the day felt, answer a prompt or write freely, and watch your streak grow. No account, no cloud, no audience — everything stays on your device.

**Live:** https://abhiramunni.github.io/journalkit/

## What it does

- **Today's page** — pick one of 5 moods (Bright, Calm, Okay, Tired, Low), write freely with a live word count and reading-time estimate, add "one good thing", and save. One entry per day; saving again updates today's page, never duplicates it.
- **Prompt of the day** — a fresh writing prompt every day (12 in the deck), with "another prompt" and "start with this prompt" actions.
- **Week at a glance** — 7-day writing dots, total words, most common mood, longest streak, starred pages, plus a 2-minute writing timer for blank-page days.
- **Month in moods** — a calendar grid where every written day carries its mood colour. Tap any coloured day to re-read that page. Month navigation included.
- **Past pages** — newest-first timeline with full-text expand, starring, delete, and filters (All / Starred / Bright days / Low days).
- **What your pages say** — a 7-day mood chart (canvas), mood distribution bars, and an auto-written plain-words summary of your week.
- **Prompt deck** — all 12 prompts to browse, draw, and use.
- **Gratitude jar** — every "one good thing" lands here, with a quick-add box for the small things.
- **Six plain-language guides** — start tiny, morning vs evening pages, mood first, blank-page fixes, re-reading without judging, and privacy.
- **Settings** — evening reminder time, remove sample pages (your own pages are never touched), two-tap erase-all, and a copyable journal summary.

Seeded with 6 sample pages (4–9 Dec 2026, 340 words) so every feature is visible on first open; remove them in one tap.

## Design

Warm editorial palette (ivory paper, espresso ink, bronze/amber/gold/terracotta), Fraunces + Inter, cinematic intro animation with tap-to-skip (quick version on return visits), 3-step onboarding tour, Ken Burns photography, and inline SVG icons only — no emoji.

## Privacy

LocalStorage only. There is no account, no server, and no sync. Clearing this browser's data erases the journal, so copy your summary out if a page matters to you.

## Tech

Single self-contained `index.html` (no backend, no build step). Runs entirely client-side. Photos are AI-generated warm-editorial images shipped as local `.webp` files.

## QA

- 76/76 headless jsdom assertions pass (seed numbers, save flow, star/filter/delete, calendar navigation, prompt deck, gratitude jar, timer, remove-samples, erase-all), `node --check` clean on both script blocks, zero uncaught JS errors.
- 1 real bug found and fixed pre-publish: the week-summary line was only updated inside the canvas draw function, so it stayed on its placeholder text when the canvas context was unavailable — it now updates in the insights render path.
- Hand-verified seed numbers: 6 entries (Dec 4–9), 340 words total, ~57 words a page, 6-day streak, top mood Bright (2 of 6), 7-day mood average 3.5/5, prompt of the day #9 ("What is the one thing you keep avoiding? Name it in one line.").
Live verification: 2026-12-10 — site renders, QA 76/76.
