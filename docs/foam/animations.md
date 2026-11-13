# Scroll Animations Architecture

## Overview
Added a `Reveal` wrapper component in `src/components/ui/Reveal.tsx` to handle scroll-triggered micro-animations across the site, elevating the premium aesthetic of Hypersound Music.

## Technology
- **Library**: `framer-motion`
- **Hook used**: `useInView` to detect when the element enters the viewport.

## Usage
Wrap any block-level element (especially sections or grids) with `<Reveal direction="up" delay={0.1}>`. 
This allows server components (like `ArtistGrid`) to remain Server Components while being animated on the client by wrapping them in this Client Component.

## Relevant Files
- `src/components/ui/Reveal.tsx`
- `src/app/[lang]/page.tsx`
