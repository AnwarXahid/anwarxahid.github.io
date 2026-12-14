# Anwar Zahid · handoff for Claude and Codex

The owner wants a distinctive research site built around an interactive investigation of unsupported AI claims. The previous mint knot and generic card design were rejected. Keep chat replies to one sentence unless asked otherwise.

- Astro static site, TypeScript, master → GitHub Actions “Test and deploy” → https://anwarzahid.tech. Keep CNAME, the workflow and working tools intact. The owner authorized pushing the redesign.
- Start with src/components/research/Home.astro, Hero.astro, src/layouts/Research.astro, src/styles/research.css and src/data/. See docs/research-site.md for media and Markdown paths. Use the real portrait, real work, and label examples honestly.
- Preserve localized routes, sticky nav, theme, motion preferences, publication filters, videos, CV and links. Quick Pass depends on the separate Cloudflare Worker allowing the custom domain. Do not deploy the development Worker configuration.
- Run npm run check, npm run build, npm run inventory and node scripts/verify-build.mjs. Check phone and desktop, then inspect gh run list and the live URL. Leave untracked output/ alone.
- Progress: initial handoff written. Inspect git status and recent commits for in-progress work. The last published revision before the new visual direction was d5ab079.

## Current implementation

The evidence landscape is implemented in Hero.astro, src/styles/atlas.css and src/data/experiments.ts. Regenerate the two terrain images with node scripts/evidence-landscape.mjs. The landscape is an illustration, never a quantitative measurement. Clicking the claim fragments updates the evidence and the marker. The earlier Field.astro is unused. The “Test and deploy” workflow handles production automatically after push. Local check, build, inventory and interaction checks passed at 390, 820 and 1440 pixels. For the latest deployment result use gh run list --workflow ship.yml --limit 2 and verify the live page contains “Select a claim”.
