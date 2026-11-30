# Core Recap

Core Recap (formerly the Engineering Field Guide) lives at `/engineering/` and is linked from the Lab's "Learn" section.

The static `/engineering/` route is a React island within the Astro site. It reads the generated `engineering-field-guide/content/library.json`; the extracted source files, standalone reference reader, builder, Python solutions, SQL fixture, and validator remain in `engineering-field-guide/`. No server, account, or new runtime dependency is required.

The page groups the curriculum into Theory (system design, databases, algorithms, data structures, engineering practice) and Practice (coding problems, design cases, SQL, behavioral, portfolio projects), plus a daily review, the long-form handbook (`content/handbook.md`, rendered at build time with raw HTML disabled) and the four curated learning paths. Search/filtering is performed in memory. Existing stable lesson IDs power deep links and related-note navigation; the reader derives reverse links so related concepts can be traversed in both directions. Lesson answers and code are rendered as text and only exposed after a deliberate reveal action.

## Learning model

Concept notes read as recap → example → pitfall → self-check. Coding, SQL and design problems are attempt-first: the hint, approach and solution are separate reveals. Any note can be added to the daily review, a Leitner-style spaced-repetition deck (`src/features/engineering/srs.ts`) with gaps of 1, 3, 7, 14, 30 and 60 days; "Again" resets a card and repeats it in the same session. Ratings update the note's progress status.

## Storage

Bookmarks, progress, notes, the review schedule, the daily review log and the last-opened lesson are stored under one versioned localStorage key. They remain on the current browser and origin. The export/import controls provide manual portability. There is no synchronization, account isolation, or server persistence. The UI does not execute displayed code.

## Add content

1. Add a lesson to `engineering-field-guide/content/custom.json`, following `example-lesson.json`. Use a unique stable `id`, an existing section, and only valid IDs in `links`.
2. Rebuild the generated library with `python3 engineering-field-guide/build.py`.
3. Run `python3 engineering-field-guide/tests/check.py`, `npm test`, `npm run check`, and `npm run build`.
4. Add or adjust UI categorization only when a new section should appear as its own destination. Existing lessons appear automatically in the matching section and search index.

The Vitest curriculum test checks counts, unique IDs, valid links and safe text fields. `tests/engineering.test.ts` also unit-tests the review scheduler. The Playwright test (`tests/browser/engineering.spec.ts`) covers topic navigation, answer reveal, local progress/note persistence, a review session and a small viewport. The supplied Python validator exercises 104 coding examples and all eight SQL queries against the supplied fixture. Portfolio project entries are specifications, not claims that those projects have been implemented.
