# Today's AI — Engineering Field Guide

A mobile-friendly, offline-capable learning library for experienced software engineers. No backend, sign-in, framework, npm dependencies or paid API is needed for the standalone edition. Open `index.html` in a browser, or publish it under GitHub Pages / your app's static assets.

## What is included

152 entries: 30 system design lessons, 12 architecture cases, 23 algorithm/data-structure lessons, 40 coding problems with Python implementations and variants, 15 database lessons, 8 SQL exercises, 13 engineering/coding lessons, 5 behavioral topics and 6 portfolio project specifications. Representative questions rather than guaranteed Google/Amazon questions. Scale estimates are illustrative; the projects are specifications, not implemented systems.

Each lesson has a purpose, mechanism, example, pitfall, recall question, answer and stable IDs linking related concepts. Coding problems include recognition cues, alternate problem fit, complexity, solution and sample tests. Algorithms link back to related problems automatically in the reader.

## Open and integrate

1. Open `index.html` (generated standalone reader) on your PC. On mobile, serve it from your app or GitHub Pages. No internet is needed once the page is loaded, except for external references. A hosted deployment is not included here.
2. Add a parent navigation tab **Engineering** in Today's AI and mount a route, e.g. `/engineering`. The supplied `INTEGRATION.md` gives a prompt for the coding agent to adapt the actual repo. Do not replace your existing navigation or authentication.
3. Either serve `index.html` under the app, or use the structured `content/library.json` directly in a native component. The latter allows authenticated progress sync.

Progress, notes and saved items are stored in browser localStorage (same browser and origin only). Export/import provides manual portability; cross-device sync requires your app backend. Some file:// browsers may restrict localStorage. No user data is sent to a server by this reader.

## Extend and rebuild

- Built-in content: `build.py` is the source of truth; Python implementation functions live in `practice/solutions.py`.
- Add new standalone lessons to `content/custom.json` using `content/example-lesson.json` as a shape example. Keep stable unique IDs and link only to existing IDs. The example file itself is not loaded.
- Generated content: `content/library.json` and per-section JSON. Do not edit these directly if you intend to rebuild. `interface.html` is the UI source template; `index.html` is generated.

```bash
python3 build.py
python3 tests/check.py
python3 render.py
```

Python 3.9+ recommended, SQLite 3.25+ for SQL windows. Standard library only. The tests run 104 sample cases across 40 Python implementations and 8 SQL exercises against a fixture. This is sample coverage, not exhaustive proof. Linked-list test adapters intentionally add conversion overhead beyond the actual algorithms. Browser code has not been manually tested across devices. Use your own application tests before integrating.

## Studying without overload

Pick a category, search, read one lesson, attempt its question before opening the answer, mark Learning/Review/Mastered, or save it. Follow reverse links to practice where a concept is applied. No fixed daily plan. Suggested mastery: explain it from memory, solve a different variant, and defend the trade-off. Use the six portfolio specifications to create separate real, tested projects rather than posting only copied notes.

## Reference material

The reader includes Amazon interview guidance, Google SRE, AWS Well-Architected, database and algorithm references. `content/handbook.md` preserves the previous long-form study guide. The library is independently written educational content, not proprietary interview material.
