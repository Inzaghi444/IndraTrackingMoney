# DESIGN.md — IndraTrackingMoney (Dark Fintech)

## Brand & Tone
- Dark modern fintech: kontras tinggi, fokus pada keterbacaan saldo, arus kas, dan riwayat transaksi.
- Mobile-first reference frame: 390x844 (auto-layout compatible), tetap rapi di desktop shell.

## Color Tokens
- Canvas / Page BG: #0B1211 (deep dark teal-charcoal)
- Surface Card: #151E1D
- Surface Elevated / Pill: #1E2A29
- Primary Accent (CTA / Active Pill / Delta Badge): #C8F03A (lime-chartreuse)
- Secondary Chart Accent (Bar / Highlight): #3B82F6 (blue) & #22C55E (emerald)
- Ink Primary: #F3F6F4
- Ink On Accent: #0B1211
- Ink Muted: #8B9A97
- Semantic Income / Positive: #34D399
- Semantic Expense / Negative: #F87171
- Border Subtle: rgba(243, 246, 244, 0.10)

## Typography & Numbers
- Sans: Inter / Plus Jakarta Sans (fallback system-ui).
- Financial figures (KPI, balance, amounts, dates): always use tabular-nums.
- Scale: Hero balance 32-36px bold, section title 16-18px semibold, meta/caption 11-12px.

## Layout, Radius & Spacing
- Screen padding: 16px (mobile), 24px (desktop).
- Card radius: 20-24px (balance & card widgets), 16px (chart & list cards), 9999px (capsule action pills & bottom-nav).
- Quick actions: 4 equal icon+label buttons; bottom-nav capsule with clear active state.

## Screens to Design in FigCraft
1. Dashboard / Wallet (hero balance, 4 quick actions, quick-transaction/shortcut row, wallet cards, recent activity).
2. History & Insights (Daily / Weekly / Monthly segmented toggle, peak value callout, multi-color bar chart, transactions list).
3. Wallets & Cards (multi-card stack, status/limit indicators, recent card activity).
4. Transaction Detail (nominal, status badge, metadata, notes, edit/duplicate/delete actions).

## Guardrails
- Keep src/server/*, prisma/schema.prisma, validators, and API contracts untouched during visual redesign.
- Avoid heavy blur/glow that hurts legibility; keep hairline borders and high contrast on accent pills.
