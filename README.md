

# nepalbank — Operations Workspace

> A demo AI-powered operations console for a fictional digital bank. Built as a
> portfolio showcase to demonstrate a full-stack Next.js + AI app with realistic
> sample data and offline-first file storage.

Key highlights:

- Dashboard with live counts for tasks, meetings, projects, and workflows
- Task manager with priorities, due-dates, and a kanban pipeline view
- Meeting capture: paste transcripts to extract summaries, decisions, and action items
- Workflow assistant: turn plain-English automation descriptions into step-by-step plans
- Debug console: AI root-cause analysis, fixes, and prevention guidance

Status: Demo — fully functional UI using bundled sample data. AI features require
an API key (optional).

demo link url: nepalbankworkspace.netlify.app

## Quickstart

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
# then open http://localhost:3000
```

3. (Optional) Enable AI features:

- Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`.
- The app will still render without the key using the bundled sample data.

## Deploy

Deploy to Vercel (recommended) or any platform that supports Next.js apps. Note:
serverless hosts typically provide a read-only filesystem — data writes will not
persist in production.

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Google Gemini API (optional, for AI features)
- File-based JSON storage under `/data` for demo persistence

## Project layout

```
app/         Next.js routes (pages + API)
components/  UI components grouped by feature
lib/         helpers: storage, AI, types
data/        bundled sample JSON records (tasks, meetings, workflows, errors)
```

## Notes

- All people, projects, and records are fictional sample data.
- In development the app writes to the local filesystem. Production deployments
  are typically read-only; treat the demo as read-only on hosted platforms.

## Contributing

This repo is a demo — contributions are welcome. If you add features or fixes,
please open a PR with a short description of the change and any manual testing
steps.

## License

This project is provided for demonstration purposes. Check the repository for
license details or include one if you plan to reuse the code.

---

Built as a portfolio demo showcasing Next.js, TypeScript, Tailwind, and AI integrations.
