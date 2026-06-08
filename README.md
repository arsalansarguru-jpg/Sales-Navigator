# Prysm Sales Navigator

AI-powered B2B and B2C sales outreach dashboard for **Prysm Algo** — targeting HNWI investors, wealth managers, and IRA/SIPP holders across USA, UK, India, and the Middle East.

## Features

- **Command Center** — Chat console with sales automation commands (`research`, `draft`, `sequence`, `full run`)
- **Apollo.io Prospector** — Search, enrich, and launch outreach on qualified leads
- **Notion Pipeline CRM** — 7-stage kanban board with next-action guidance
- **Outlook Drafts Hub** — Review fluff-free emails under 100 words with rule compliance checks
- **Zoom Calendar** — Schedule discovery calls and log proposal outcomes
- **API Integrations** — Connect Make.com/Zapier webhooks for live CRM, email, and Zoom automation

## Sales Rules Engine

1. **Company Custom Hook** — Every email references the target company
2. **Pre-Research First** — AI dossier before drafting outreach
3. **Under 100 Words** — No fluff phrases allowed
4. **5-Touch Sequences** — Full follow-up cadence generated at once
5. **Next Action Guidance** — Every step suggests what to do next

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Production Webhooks

1. Go to **API Integrations** in the sidebar
2. Paste your Make.com webhook URLs
3. Toggle **Activate Live Production**
4. Run **Full Run Automation** or approve Outlook drafts to dispatch live payloads

### Webhook Events

| Event | Trigger |
|---|---|
| `full_run_completed` | Full Run automation finishes |
| `pipeline_stage_update` | Lead moved on Notion board |
| `outlook_draft_approved` | Email approved in Outlook Drafts |
| `zoom_meeting_scheduled` | Discovery call scheduled |
| `zoom_call_completed` | Call logged as successful |

## Build

```bash
npm run build
npm run preview
```

## Tech Stack

- React 19 + Vite 8
- Lucide React icons
- LocalStorage persistence for pipeline state
