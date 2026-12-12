# Updating anwarzahid.tech

The homepage is static Astro with TypeScript, local fonts, GSAP scroll effects, a Canvas hero, and short WebM previews. GitHub Pages builds the master branch using the existing “Test and deploy” workflow. The root CNAME is copied into the published artifact.

## Content

| Update | File |
| --- | --- |
| Mission, bio, advisor, contact links, timeline, teaching, and current work | `src/data/profile.ts` |
| Featured directions, captions, and interactive examples | `src/data/experiments.ts` |
| Gallery and dated Google Scholar citation snapshot | `src/data/catalog.ts` |
| Papers | `_publications/YYYY-MM-DD-slug.md` with a title, date, topic, venue, authors, paperurl, permalink, thumbnail and thumbnail_alt. Optional fields are code, slides and bibtex. |
| Writing | `_posts/YYYY-MM-DD-slug.md` with a title and Markdown body |
| Localized mission copy | `src/data/hero-locales.ts` |

## Asset checklist

The site ships with a portrait, academic CV, hero art, sharing image, diagrams, and actual video previews. **No new asset or text is required.** To replace the illustrative previews with real demonstration footage later, use the following exact paths. Keep the first frame and its caption in sync.

| Optional replacement | Path |
| --- | --- |
| HalGuard recording and poster | `public/media/research/halguard.webm`, `public/media/research/halguard.webp` |
| Agent verification recording and poster | `public/media/research/agents.webm`, `public/media/research/agents.webp` |
| High-stakes advice recording and poster | `public/media/research/advice.webm`, `public/media/research/advice.webp` |
| Portrait | `assets/img/headshot@2x.jpg` |
| Academic CV | `files/Anwar_Resume_Academic.pdf` |
| Soft Assertions slides | `files/slides/soft-assertions.pdf` |
| GPU Numerics slides | `files/slides/testing-gpu-numerics.pdf` |
| Geographical contextualization slides | `files/slides/hate-speech-geographical-context.pdf` |
| Virtual internship slides | `files/slides/virtual-internship-system.pdf` |

For a slide deck, set the corresponding Markdown record’s `slides` field to its public URL, such as `/files/slides/soft-assertions.pdf`. The badge appears when the link is provided. Citation counts use a dated snapshot. Update its count and date together after checking Scholar.

Run `npm ci`, `npm run check`, `npm test`, `npm run build`, and `npm run inventory && node scripts/verify-build.mjs` to check an update. The workflow also runs Playwright before deployment.
