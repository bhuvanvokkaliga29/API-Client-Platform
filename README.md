# Postman Clone

A full-stack functional clone of the Postman API client.

## Tech Stack
- **Frontend**: Next.js (TypeScript), Tailwind CSS, Zustand, React-Resizable-Panels, CodeMirror.
- **Backend**: Python (FastAPI), Uvicorn, SQLAlchemy, HTTPX.
- **Database**: SQLite.

## Features Implemented
- **Workspace Layout**: Resizable split panes mimicking Postman. Sidebar for Collections/History, Top bar for Environments, and Main Workspace for tabs.
- **Request Builder**: Full HTTP request building with Method, URL, Params (Key/Value), Headers (Key/Value), Auth, and Body (JSON with syntax highlighting).
- **Response Viewer**: Render real responses sent via the backend proxy. Displays status code, response time, response size, pretty JSON body, and headers.
- **Collections & History**: Sidebar fetches collections and history from the database. Clicking them opens a new tab populated with the saved data. Sending a request logs it to History automatically.
- **Environments**: Define variables like `baseUrl` or `token`. Use them in URLs via `{{var}}` syntax. The environment selector in the top bar resolves them at send time.
- **Dark Mode**: High-quality dark aesthetics by default, closely matching a premium developer tool interface.

## Architecture Overview
The application is split into two independent services:
1. **Frontend (Next.js)**: Runs as an SPA using React components. It manages complex layout state (tabs, active views, panels) entirely client-side using Zustand.
2. **Backend (FastAPI)**: Serves two purposes. First, it manages persistent state (Collections, Environments, History) via REST endpoints hooked up to SQLite. Second, it exposes a `/api/proxy` endpoint that takes request definitions from the frontend, uses HTTPX to execute the actual HTTP request, and returns the full response back. This completely bypasses browser CORS limitations, making it a true API client.

## Database Schema
- **Environments**: `id`, `name`, `variables` (JSON list).
- **Collections**: `id`, `name`, `parent_id` (for folders).
- **SavedRequests**: `id`, `collection_id`, `name`, `method`, `url`, `headers` (JSON), `query_params` (JSON), `body_type`, `body_content`, `auth` (JSON).
- **History**: `id`, `method`, `url`, `headers`, `query_params`, `body_type`, `body_content`, `response_status`, `response_time`, `response_size`, `created_at`.

## Setup Instructions

### Backend
1. `cd backend`
2. `python -m venv venv`
3. Activate: `.\venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. `python seed.py` (Creates the DB and populates sample collections and environments)
6. `uvicorn main:app --reload --port 8000`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`
4. Open `http://localhost:3000`

## Assumptions Made
- Collections are currently single-level (no deep nesting) to keep the UI simple for the demo.
- Body parsing defaults to "raw" (JSON/text). Form-data and x-www-form-urlencoded tabs are placeholders.
- A single default "logged-in user" is assumed, so no real user authentication is enforced.
