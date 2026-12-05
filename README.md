# CleanLC

CleanLC is Team six-seven’s static pre-bank export-document audit mockup for Bangladesh’s garment exporters, prepared for AetherMind 2026, Round 1, Category 2.5 (Industry & Enterprise Automation).

[Live Round 1 mockup](https://clean-lc-round-one.vercel.app/#upload) · [GitHub repository](https://github.com/safnur007/Clean_LC)

## Team six-seven

- **RH · Md. Rakib Hasan (Team Leader)** — System architecture, SWIFT parser, 25–30 UCP/EXP rule engine & commercial-desk validation, Slide Creator.
- **AI · Afra Ibnat** — Video creator, System architecture, 25–30 UCP/EXP rule engine & commercial-desk validation.
- **SIS · Safnur Islam Shemanto** — React & Tailwind UI, PDF bounding-box viewer, PaddleOCR & clause matcher.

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

## AI tool disclosure (Rule 7.2)

OpenAI Codex assisted frontend development, sample data authoring, and verification. OpenAI ImageGen assisted earlier design exploration. The rendered document artwork uses HTML and CSS.

Used Perplexity AI for research and DaVinci Resolve for video video editing

The deck proposes PaddleOCR for layout extraction and MiniLM with RapidFuzz for clause matching, with deterministic rules for UCP and EXP checks. The Round 1 mockup simulates those steps with synthetic data.

The project is released under the [MIT License](LICENSE).
