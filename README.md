# Prysm Sales Navigator

AI-powered B2B and B2C sales outreach dashboard for **Prysm Algo** — targeting HNWI investors, wealth managers, and IRA/SIPP holders across USA, UK, India, and the Middle East.

## Features

- **Command Center** — Chat console with sales automation commands (`research`, `draft`, `sequence`, `full run`)
- **Apollo.io Prospector** — Search, enrich, and launch outreach on qualified leads
- **Notion Pipeline CRM** — 7-stage kanban board with next-action guidance
- **Outlook Drafts Hub** — Review fluff-free emails under 100 words with rule compliance checks
- **Zoom Calendar** — Schedule discovery calls and log proposal outcomes
- **API Integrations** — Connect Make.com/Zapier webhooks for live CRM, email, and Zoom automation
- **Firebase Firestore** — Persistent `leads` collection replaces browser localStorage

## Quick Start

```bash
npm install
cp .env.example .env
# Add your Firebase credentials to .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Firebase Firestore Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Firestore Database** (start in test mode for development)
3. Register a **Web app** and copy the config values
4. Paste them into `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

5. Restart the dev server — leads auto-seed into the `leads` collection on first load

### Firestore Collection

| Collection | Document ID | Contents |
|---|---|---|
| `leads` | Lead `id` (e.g. `"1"`) | Full prospect object (name, company, status, research, outreach, etc.) |

### Service Functions (`src/services/firestore.js`)

- `getLeads()` — fetch all leads
- `createLead(lead)` — add a new lead
- `updateLead(id, data)` — update lead fields
- `deleteLead(id)` — remove a lead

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
- Firebase Firestore
- Lucide React icons
