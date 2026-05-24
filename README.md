# Next.js 14 Task Management Dashboard

A modern, responsive, and production-ready **Task Management Dashboard** built as a screening project for a Full Stack Developer Internship. It is connected end-to-end to Supabase and features a Kanban Board with drag-and-drop, inline list editing, filters/sorting, optimistic UI updates, and responsive mobile layout support.

![screenshot](./screenshot.png)

---

## 🛠 Tech Stack

| Technology | Role | Details |
| :--- | :--- | :--- |
| **Next.js 14** (App Router) | Framework | Provides React Server Components (RSC) and serverless API routes |
| **TypeScript** | Language | Static typing across database queries, APIs, and client-side code |
| **Tailwind CSS** | Styling | Modern, responsive utilities with full custom theme mapping |
| **Supabase** | Database (PostgreSQL) | Fully provisioned PostgreSQL, realtime capabilities, and client library |
| **React Query v5** | State & Caching | Manages server state, background refetches, and optimistic updates |
| **Zod** | Validation | Runtime schema validation shared between frontend forms and API endpoints |
| **Framer Motion** | Animations | Smooth layout animations for card transitions and interactive elements |
| **@hello-pangea/dnd** | Drag and Drop | Fully accessible drag-and-drop Kanban board library supporting React 18+ |
| **React Hook Form** | Forms | Fast, uncontrolled forms with validation schema integration |
| **Sonner** | Toasts | High-performance toast alerts with minimal layout shifts |

---

## 🚀 Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a region close to you, set a database password
3. Wait ~2 minutes for the project to provision

### 2. Run the Database Schema

1. In your Supabase dashboard, go to **SQL Editor** → **New Query**
2. Paste the contents of [`supabase/schema.sql`](./supabase/schema.sql)
3. Click **Run** — this creates the `tasks` table, `updated_at` trigger, and indexes

### 3. Get Your API Keys

1. In Supabase: **Project Settings** → **API**
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** (or publishable) key → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

### 4. Configure Environment Variables
Create a file named `.env.local` in the root of the project and populate it with your Supabase credentials:
```bash
# Copy the example file
cp .env.example .env.local

# Open .env.local and fill in your values:
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
```

### `.env.example` Contents
Here are the contents of the `.env.example` template:
```text
# Supabase — get these from your Supabase project dashboard:
# Project Settings → API → Project URL & Publishable key
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
```

### 5. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the dashboard.

---

## 📁 Project Structure

```
task-dashboard/
├── app/
│   ├── api/tasks/
│   │   ├── route.ts          # GET (filter+sort) + POST
│   │   └── [id]/route.ts     # PATCH + DELETE
│   ├── globals.css           # Design tokens, scrollbars, dark theme
│   ├── layout.tsx            # Root layout (fonts, SEO, Toaster)
│   ├── page.tsx              # Main dashboard page
│   └── providers.tsx         # React Query provider
├── components/
│   ├── ConfirmModal.tsx      # Accessible delete confirmation dialog
│   ├── EmptyState.tsx        # Context-aware empty states per column
│   ├── FilterBar.tsx         # Status filters + sort + view toggle
│   ├── KanbanBoard.tsx       # 3-column drag-and-drop board
│   ├── StatusBadge.tsx       # Colored pill badge with dot indicator
│   ├── TaskCard.tsx          # Kanban task card with hover actions
│   ├── TaskForm.tsx          # Create/edit modal with RHF + Zod
│   └── TaskList.tsx          # Compact list view with inline controls
├── hooks/
│   ├── useTasks.ts           # React Query fetch hook with filters
│   └── useTaskMutation.ts    # Create/update/delete with optimistic UI
├── lib/
│   ├── supabase.ts           # Typed Supabase client with env validation
│   ├── utils.ts              # cn() Tailwind class merger
│   └── validations.ts        # Zod schemas (shared API + forms)
├── types/
│   └── task.ts               # Task types + STATUS_CONFIG display metadata
├── supabase/
│   └── schema.sql            # Full DB schema with trigger + indexes
├── .env.example              # Environment variable template
└── .env.local                # Your actual secrets (git-ignored)
```

---

## 🏗 Architectural Decisions

### Optimistic Updates Strategy
All mutations use React Query's `onMutate` → `onError` (rollback) → `onSettled` (refetch) pattern. This means the UI never feels slow — a task deletion appears instant, and if the server rejects it, the data is silently restored from the pre-mutation snapshot.

### Shared Zod Schemas
`lib/validations.ts` exports schemas used in **both** API routes (`CreateTaskSchema`) and forms (`TaskFormSchema`). This prevents the classic drift where your frontend and backend accept different shapes.

### No Auth (By Design)
The spec focuses on task CRUD and UX polish. Authentication is a well-isolated concern — adding Supabase Auth or NextAuth requires changes only to `lib/supabase.ts` (add a session) and `app/api/tasks/` routes (add `userId` filter). The rest of the app is unaffected.

### `@hello-pangea/dnd` over alternatives
`react-beautiful-dnd` is archived. `@dnd-kit` is excellent but verbose for a 3-column board. `@hello-pangea/dnd` is a drop-in fork of RBD that's actively maintained and works with React 18/19 without the internal scheduling workarounds.

---

## 🤖 AI Tool Usage

This project was built and polished with the assistance of **Claude (Anthropic)** and **Antigravity (Google DeepMind)** AI coding assistants:

- **Claude**: Helped scaffold the main task structures, backend routes, React Query wrappers, and frontend layout.
- **Antigravity**: Assisted in setting up the end-to-end Supabase SSR client wrapper, fixing API route runtime errors, setting up Zod integration, resolving database RLS schema constraints, and polishing the final user interface.

All generated code was reviewed, adjusted for correctness, and tested against the actual Supabase instance. The architectural decisions (React Query over SWR, `@hello-pangea/dnd` over `@dnd-kit`, `sonner` over `react-hot-toast`) were deliberate choices with documented rationale.

---

## 📝 Available Scripts

```bash
npm run dev        # Start dev server at localhost:3000
npm run build      # Production build
npm run start      # Start production server
npm run lint       # ESLint check
```
