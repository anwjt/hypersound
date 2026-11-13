# Homepage & Flagship Label Architecture

Overview of `/[lang]` ([src/app/[lang]/page.tsx](file:///Users/anw/Desktop/Project_ai/hypersound/src/app/[lang]/page.tsx) and [src/styles/home.module.css](file:///Users/anw/Desktop/Project_ai/hypersound/src/styles/home.module.css)).

## Section Flow (`v0.3.1`)
1. **Top Navigation & Marquee (`headerWrapper`):** Brand logo, direct links to `SYNC`, `DEMOS`, `DISCOVER`, `SearchModal`, `CATALOG // estYear`, and `LanguageSwitcher`.
2. **Collective Hero (`aboutSection`):** Displays `INDEPENDENT RECORD COLLECTIVE` / `06 ACTIVE DIVISIONS`, typographic centerpiece (`HYPERSOUND LABELS`), and dynamic hero title/subtitle.
3. **Flagship Primary Label Spotlight (`#asap-music-label`):** Placed directly beneath the Hero to establish that **ASAP MUSIC LABEL** operates as the primary flagship label under **Hypersound Music** (`HYPERSOUND → ASAP MUSIC LABEL`). Includes 4-language copy (`en`, `th`, `zh`, `ko`), direct CTA to `/[lang]/labels/asap-label` and `/[lang]/sync`, and a structured hierarchy card linking `ASAP MUSIC LABEL`, `M3AN division`, and `Kagi Division`.
4. **Artist Roster Grid (`#artists`):** Dynamic Suspense-backed `ArtistGrid` displaying signed artists and linking to `/[lang]/artists`.
5. **Label Divisions Grid (`#labels`):** 6 interactive division cards (`DIV-01 · FLAGSHIP` for `ASAP MUSIC LABEL` through `DIV-06` for `Kagi Division`).

## Related Notes
- [[index]]
- [[seo]]
- [[artists-ux]]

