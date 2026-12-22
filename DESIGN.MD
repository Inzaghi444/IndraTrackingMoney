# DESIGN.md — IndraTrackingMoney (Finora Warm Fintech)

## Brand & Tone
- Warm editorial fintech: tenang, bersih, fokus pada keterbacaan saldo, arus kas, dan batas anggaran.
- Mobile-first reference frame: 390x844 (auto-layout compatible), tetap rapi di desktop shell.

## Color Tokens
- Canvas / Page BG: #ECE5D8 (warm sand/cream)
- Surface Card: #FAF8F4
- Surface Elevated / Pill: #F2ECE1
- Primary Brand (Hero Card / Active Dark): #143D2B
- Accent (Primary CTA / Peak Bars): #E6A832
- Accent Soft (Badges / Highlights): #F6E6B8
- Ink Primary: #161A17
- Ink Muted: #5C635D
- Semantic Income / Positive: #1E7A4B
- Semantic Expense / Negative: #B83A2D
- Border Subtle: rgba(22, 26, 23, 0.10)

## Typography & Numbers
- Sans: Inter / Plus Jakarta Sans (fallback system-ui).
- Financial figures (KPI, balance, amounts, dates): always use tabular-nums.
- Scale: Hero balance 32-36px bold, section title 16-18px semibold, meta/caption 11-12px.

## Layout, Radius & Spacing
- Screen padding: 16px (mobile), 24px (desktop).
- Card radius: 20-24px (hero & wallet cards), 16px (list/chart cards), 9999px (action pills & badges).
- Quick actions: 4 equal icon+label buttons; bottom-nav max 5 destinations with clear active indicator.

## Guardrails
- Keep src/server/*, prisma/schema.prisma, validators, and API contracts untouched during visual redesign.
- Avoid heavy drop shadows; separate layers with surface contrast and hairline borders.
