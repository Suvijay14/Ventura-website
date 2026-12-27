<div align="center">

# Ventura

**EU AI Act compliance advisory, delivered through technology.**

The website and product prototype for Ventura: a guided EU AI Act readiness assessment that maps
answers to the Act's articles, and an AI strategy pipeline that turns a company brief into a
consulting-style report.

[![Live site](https://img.shields.io/badge/Live_site-ventura--website--ten.vercel.app-0D1B2A?style=for-the-badge&logo=vercel)](https://ventura-website-ten.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-000?style=flat-square)
![Three.js](https://img.shields.io/badge/Three.js-000?style=flat-square&logo=threedotjs)

<img src="docs/screenshot.jpg" alt="Ventura homepage" width="900">

</div>

## Why

The EU AI Act puts fines of up to €35M on non-compliant AI systems, and its rules for high-risk
systems apply from 2 August 2026. Most teams don't know whether their system is high-risk, which
role they hold under the Act (provider, deployer, importer…), or which articles apply to them.

## What's built

### EU AI Act readiness assessment (`/assessment`)
A five-step guided assessment covering:
- organisation type and size, and geographic scope (EU-based, or non-EU serving the EU)
- the company's role under the Act (provider, deployer, distributor, importer and others)
- what the AI system is used for (employment and HR, credit, biometrics and more)
- current controls, checked against the Act's articles, such as Article 9 on risk management

It produces a scored report with a risk level and gaps listed article by article.

### Strategy Intel (`/app/strategy`)
An AI research pipeline built on **Gemini 2.5 Flash**. A company brief runs through structured stages:
situation parsing, market intelligence, competitive landscape, financial signals, risk identification
and strategic opportunities. The output is an executive summary with a go / no-go / conditional
recommendation, a confidence score and next steps. Runs are stored in Supabase, and their progress is tracked live.

### Website and lead capture
Platform, capabilities, industries, integrations, a glossary, learning content and insights pages.
Demo requests are saved to Supabase and trigger email notifications through Resend.

### Private assistant (`/admin/assistant`)
A chat for the team, behind the admin password. It searches the board, encrypted notes, the official AI Act
text and live news headlines, and Claude writes the answer with its sources. Requests for work go on a list
instead of being carried out. Without an API key it still works as a search.

### Experimental
`modules/experimental/3d-visualization`: a Three.js and MediaPipe hand-tracking 3D company breakdown. It works, but it isn't deployed.

> The source-code scanning shown in the site's marketing is a product concept. The dashboard's
> "New scan" route currently sends users to the assessment.

## Project structure

```
app/assessment/          Five-step assessment and report logic
app/(dashboard)/app/     Workspace: strategy runs, reports
app/api/strategy/        create · run · status/[id]
app/api/demo-requests/   Lead capture, plus notify-demo email
lib/strategy-pipeline.ts Gemini pipeline stages and JSON parsing
components/              Site sections (Hero, Capabilities, Violation demo…)
modules/experimental/    3D visualisation (not deployed)
```

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

| Service | Variables |
|---|---|
| Gemini | `GEMINI_API_KEY` |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| Assistant | `ADMIN_DASHBOARD_PASSWORD`, `ANTHROPIC_API_KEY`, and a private Vercel Blob store for the request list |
| Resend | `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NOTIFICATION_EMAIL` |
| Site | `NEXT_PUBLIC_SITE_URL` |

## Built by

**Suvijay Mahendru**. [More projects →](https://github.com/Suvijay14)
