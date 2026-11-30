# Prompt for your Today's AI coding agent

Integrate the attached Engineering Field Guide into the existing Today's AI repository. Inspect the actual project structure, navigation, routing, styling, authentication, data layer and test setup before making changes; do not assume React or any particular framework. Do not replace existing routes or alter unrelated features.

## Product goal

A permanent, mobile-first Engineering tab in the left sidebar, with a nested or responsive category navigator. The user wants to learn and revisit senior software engineering knowledge anywhere, not follow a forced course schedule. Preserve concise lesson cards, long-form details only on demand, and no code outside coding/SQL problems unless necessary. Use the existing design system.

## Requirements

- Add route `/engineering` (or equivalent appropriate to existing router). Main sections: overview, system design, design cases, algorithms & data structures, databases, coding problems, SQL practice, coding & engineering, behavioral & leadership, portfolio projects, review/saved, references.
- Load `content/library.json` with stable IDs. Make data searchable by title, concept, problem cue and linked tags. Implement category, difficulty and progress filters. Link both ways between concept and coding problems. Keep explanations, examples, traps, recall questions, alternate fits and complexities visible in appropriate order; hide answers and solutions until requested.
- Use the supplied standalone `index.html` as functional reference, not as a mandate to copy styling. Native app component preferred if existing stack makes this reasonable. Code snippets shown as text, not evaluated in browser. Render user content safely; never use unsanitized HTML.
- Save per-user progress, bookmarks, personal notes and last-opened lesson. If authenticated persistence already exists, add a minimal user-scoped data table/collection keyed by `(user_id, lesson_id)`, with appropriate authorization, created/updated timestamps and status. If not, use localStorage with clear local-only disclosure and import/export. Do not claim cross-device sync until tested. Do not store private notes in the public repository.
- Provide a readable mobile layout, keyboard access, dark mode following current app style, and deep links for individual lessons. Add a visible continue-reading entry. Optional review mode with recall before revealing answer.
- Preserve extensibility: new custom lessons can be added through `content/custom.json` and rebuilt; optionally support an admin-only authoring UI that validates schema, unique IDs and link targets. Do not let arbitrary users write the repository or shared curriculum.
- Add tests for data schema, unique IDs, valid links, filter/search, progress and notes persistence, reveal/hide solutions and small-screen navigation. If server sync is implemented, test tenant isolation and authorization. Run existing tests and builds; report exact commands and results. No destructive migration or external deployment without user approval.
- Create a short architecture note, screenshots of the implemented feature if your environment supports them, and a portfolio README section explaining the data-driven design, cross-linked concepts, test strategy and limitations. Do not falsely claim the example portfolio projects have been implemented.

## Acceptance criteria

All 152 initial entries accessible; all 40 Python and 8 SQL solutions displayed; bidirectional links resolve; mobile and desktop views usable; notes and progress survive refresh; clear code/answer reveal; no regression in existing app; verified test/build report. If a dependency or access blocker exists, document it and implement what is possible without compromising existing functionality.
