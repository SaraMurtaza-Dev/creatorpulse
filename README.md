# CreatorPulse AI

**An Autonomous Influencer Discovery, Content Intelligence & Campaign Outreach Platform**  
CS619 Final Year Project (Fall 2026 – Spring 2027) · Group ID: `F26PROJECT38927` · Student: `BC230409347`

## Technical Monorepo Architecture (`NFR-09`)

```text
creatorpulse/
├── apps/
│   ├── api/                        # FastAPI Backend (3-Tier Modular Architecture)
│   │   ├── app/
│   │   │   ├── core/               # Security, JWT/RBAC (FR-01), Fernet Crypto (NFR-02), Audit Logs (NFR-07)
│   │   │   ├── db/                 # Data Access Layer: Async PostgreSQL session, ORM models, startup init
│   │   │   ├── schemas/            # Strict Pydantic Request/Response Contracts (NFR-05)
│   │   │   ├── routers/            # HTTP Presentation Layer (Admin, Campaigns, Creators, AI, Analytics)
│   │   │   ├── services/           # External Integrations & Business Logic (Email, Listener, Scheduling)
│   │   │   ├── ai/                 # AI Prompt & Agent Orchestration Layer (Outreach, Scoring, Triage)
│   │   │   └── main.py             # FastAPI Entrypoint & Middleware
│   │   ├── tests/                  # Automated Unit & Integration Tests
│   │   ├── pyproject.toml          # uv / Python Dependencies
│   │   ├── Procfile & railway.toml # Containerized Cloud Deployment (NFR-10)
│   │   └── .env.example
│   │
│   └── web/                        # Next.js Frontend (App Router + TypeScript + Zod)
│       ├── app/                    # Presentation Routes (Auth, Onboarding, Dashboard Modules)
│       │   └── (dashboard)/dashboard/
│       │       ├── targeting/      # Creator Discovery Hub (FR-05, FR-06)
│       │       ├── campaigns/      # Brand Campaigns & HITL Sequences (FR-04, FR-08, FR-09)
│       │       ├── inbox/          # Autonomous Reply Triage & Simulator (FR-10)
│       │       ├── analytics/      # Executive ROI Funnel & Exports (FR-11)
│       │       ├── import/         # Bulk CSV Ingestion (FR-03, Admin)
│       │       ├── audit-logs/     # Immutable Audit Trail (NFR-07, Admin)
│       │       └── settings/       # Profile, Brand & Encrypted API Connectors (FR-02)
│       ├── components/
│       │   ├── ui/                 # shadcn/ui Design Primitives (WCAG 2.1 AA)
│       │   ├── dashboard/          # Feature Modules & Interactive Panels
│       │   └── landing/            # Marketing & Public Landing Sections
│       ├── lib/
│       │   ├── api.ts              # Typed REST Client
│       │   ├── schemas.ts          # Strict Zod Validation Schemas (NFR-05)
│       │   └── utils.ts            # Shared Utilities
│       ├── data/                   # Sample Creator CSV Datasets
│       └── middleware.ts           # Route Protection Middleware
│
├── docs/                           # CS619 Documentation (SRS, Design Doc, Theme Guide, Test Reports)
├── .gitignore
└── README.md
```

## Quick Start

### 1. Backend (`apps/api`)
```bash
cd apps/api
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`apps/web`)
```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

## Testing & Verification
```bash
# Backend unit tests
cd apps/api && .venv/bin/python -m unittest discover -s tests -v

# Frontend TypeScript check
cd apps/web && npx tsc --noEmit
```

## Deployment (`NFR-10`)
* **Frontend (`apps/web`):** Vercel (set Root Directory to `apps/web`).
* **Backend (`apps/api`) & PostgreSQL:** Railway (set Root Directory to `apps/api`).
