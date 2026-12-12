# PRAXIA — first prototype

Solar project execution for rooftop and ground-mounted projects: standard plans, field updates read by AI, human approval, issues and a portfolio dashboard.

One Next.js app serves both the interface and the backend (server components, server actions, route handlers). The design follows Khitta's "Kashi" design system (tokens in `src/styles/globals.css`, components in `src/components/ui`), and package versions match Khitta's.

## Scope (prototype)

- Sign-in for one user role
- Projects: create, edit, search, archive and restore, with filters by type and status
- Rooftop and ground-mounted templates (`src/lib/templates.ts`) that generate tasks and milestones
- Tasks with owner, dates, status, progress, weight and milestone flag; CSV export
- Field updates by web form, or by PDF or image upload with clear typed text. The AI reads the text and suggests task status and progress changes
- Review: approve (and amend if needed) or reject each suggestion. Nothing changes a task until a person approves it
- Update history with the original text and file, the date, the AI reading and every decision (before and after values)
- Issue list with severity, owner, status, due date and related task
- Dashboard with progress, late tasks, upcoming milestones and open issues
- Works in phone and desktop browsers

## Stack

| Layer | Choice |
| --- | --- |
| App (frontend and backend) | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 with Khitta tokens, lucide-react icons, Sonner toasts |
| Database | PostgreSQL through Drizzle ORM. Local development uses embedded PGlite automatically |
| Files | Amazon S3. Local development stores them in `.data/uploads` |
| AI | OpenAI API behind one adapter (`src/lib/ai`). Without a key, everything still works offline: PDFs are read from their text layer, images with Tesseract OCR (English model bundled), and a keyword matcher proposes task changes |
| Auth | One user, bcrypt password hash, signed JWT session cookie (jose) |

## Run locally

```powershell
pnpm install
copy .env.example .env.local   # then set AUTH_SECRET, ADMIN_PASSWORD and, optionally, OPENAI_API_KEY
pnpm dev
```

Open http://localhost:3000 and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The user is created on the first sign-in. The local database lives in `.data/pglite`. Delete that folder to start fresh.

No API key is needed. Typed PDFs and images with clear typed text are read on the server, offline. Setting `OPENAI_API_KEY` switches to OpenAI for better matching.

## Deploy (AWS)

1. Create a PostgreSQL database (RDS) and an S3 bucket.
2. Build and push the image: `docker build -t praxia .`
3. Run it on ECS/Fargate (port 3000) with these environment variables: `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `S3_BUCKET` and `S3_REGION`. Give the task role `s3:GetObject` and `s3:PutObject` on the bucket. `OPENAI_API_KEY` and `OPENAI_MODEL` are optional.
4. Migrations run on first use. To run them yourself: `pnpm db:migrate` with `DATABASE_URL` set.

After changing `src/db/schema.ts`, run `pnpm db:generate` to create a new migration in `drizzle/`.

## Scripts

`pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm typecheck`, `pnpm db:generate`, `pnpm db:migrate`

## Public site

`/`, `/features`, `/how-it-works`, `/roles` and `/contact` are open without sign-in. Contact
requests are stored in the `contact_requests` table.

## Roles and demo accounts

| Role | Can do |
| --- | --- |
| Administrator | Everything |
| Project Director | Projects, issues, send and review updates (no task editing) |
| Project Manager | Everything in a project |
| Site Engineer | Send field updates, log and edit issues |
| Executive Viewer | Read only |

The sign-in page shows one-click demo accounts for each role (`*@demo.praxia.app`). They are on
by default outside production; set `DEMO_ACCOUNTS=false` to hide them, or `DEMO_ACCOUNTS=true`
to show them in production. Set `DEMO_PASSWORD` to also allow password sign-in for them.
