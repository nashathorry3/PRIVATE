# Lindner Werkstatt – Handwerk Landing Page

Next.js (App Router) · Tailwind CSS v4 · Framer Motion · Lucide React

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
npm run export  # static site in ./out – upload to any static host (Netlify, GitHub Pages, S3…)
```

## Structure

```
app/            layout, page, global styles + design tokens (@theme in globals.css)
lib/content.ts  ALL copy, branding, links and image URLs – edit here to rebrand/translate
components/
  Header, Hero, Services, StoryScroll, BeforeAfter, Gallery,
  UploadBanner, Process, QuoteWizard, Footer, Logo
  ui/           Container, Eyebrow, Button, Reveal, SmartImage
```

## Notes

- **Imagery** lives in `public/images` (downloaded from Unsplash, Unsplash License). `SmartImage` falls back to a generated SVG
  placeholder if a photo can't load, so every section renders offline too.
- **Before/After**: with `beforeAfter.before = null`, the "Vorher" side is the same photo
  with an aged CSS treatment (always the identical room). Set a real photo URL to replace it.
- **Scroll effects**: every `useScroll` targets a non-sticky outer wrapper (hero section,
  the `min-h-[260vh]` story wrapper) – the sticky stage lives inside it.
- **Forms** are front-end only. Hook up endpoints where marked in `UploadBanner.tsx`
  (`onSubmit`) and `QuoteWizard.tsx` (`submit`).
- Colors: `paper #F7F7F5`, `surface #ECEAE4`, `surface-2 #F2F2F0`, `ink #141414`,
  `slate #5A5D62`, `accent #1D4ED8` / `accent-dark #1E40AF`.
