# CleanLC

CleanLC is a static pre-bank export-document audit mockup for Bangladesh’s garment exporters. Team six-seven at North South University CSE prepared it for AetherMind 2026, Round 1, Category 2.5 (Industry & Enterprise Automation).

**Team** · Md. Rakib Hasan (Team Leader) and Safnur Islam Shemanto (Member 2).

## Try the sample

1. Load the Dhaka RMG bundle to simulate four audit modules and open the discrepancy auditor.
2. Select each of the five findings to inspect the linked SWIFT field and document evidence. Confirm the low-confidence stamp text before marking that finding reviewed.
3. Open Routing outputs to copy or print the three internal fixes, or copy the buyer amendment email draft.
4. Open Architecture to see the proposed processing pipeline, pilot measures, and sample breakdown.

The readiness meter tracks review progress for the synthetic case. It does not predict bank acceptance. File selection previews filenames locally. The app uses hardcoded sample data and runs entirely in the browser, with no backend, authentication, external AI calls, or uploads.

## Run locally

Use Node.js 22.13 or later.

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Vercel builds the app with `npm run build` and serves `dist/`. The build requires no environment variables. The frontend uses React, TypeScript, Vite, Tailwind CSS, Lucide, and Recharts. The single audit fixture lives in `src/data/mockAuditData.ts`.

## Attribution and license

OpenAI Codex assisted development, sample data authoring, and verification. OpenAI ImageGen assisted earlier design exploration. The rendered document artwork uses HTML and CSS. The project is released under the [MIT License](LICENSE).
