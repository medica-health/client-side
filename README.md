# MediCare: client-side

The web front end for **MediCare**, an online doctor appointment system. Patients find doctors near them and book clinic appointments. Doctors manage their availability, appointments and prescriptions. Receptionists book and check in patients, and admins manage users, doctors and specializations.

This repo is one part of the MediCare workspace. The other parts are:

| Repo | Role |
|---|---|
| [`client-side`](https://github.com/medica-health/client-side) | **This repo.** Next.js front end and BFF (backend for frontend) |
| [`spring-api`](https://github.com/medica-health/spring-api) | Auth service: users, login, JWTs (port 8080) |
| [`express-api`](https://github.com/medica-health/express-api) | Domain API: doctors, clinics, slots, appointments, records (port 5000) |
| [`receptionist`](https://github.com/medica-health/receptionist) | AI phone receptionist (Twilio) |
| [`.github`](https://github.com/medica-health/.github) | Org profile, PR template and the full-stack `docker-compose.yml` |

> **New to the project?** Read [CONTRIBUTING.md](CONTRIBUTING.md). It walks through the whole Git workflow, from cloning to getting your pull request merged.

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack, Cache Components) |
| UI | React 19, TypeScript, [Tailwind CSS v4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com), [Lucide](https://lucide.dev) icons |
| Runtime and package manager | [Bun](https://bun.sh) 1.3 |
| Linting | ESLint 9 (`eslint-config-next`) |

> **Next.js 16 has breaking changes** compared with older versions and with most tutorials (for example, `middleware.ts` is now `proxy.ts`). Before relying on a pattern you know from elsewhere, check the docs bundled in `node_modules/next/dist/docs/`.

## Getting started

### Prerequisites

- [Git](https://git-scm.com)
- [Bun](https://bun.sh) 1.3 or newer
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), if you want to run the APIs and databases without installing them

### 1. Clone and install

```bash
git clone https://github.com/medica-health/client-side.git
cd client-side
bun install
```

### 2. Configure the environment

```bash
cp .env.example .env.local
```

The defaults point at the APIs on `localhost`, which is right for local development. See [Environment variables](#environment-variables).

### 3. Start the backend

The front end needs `spring-api` and `express-api`. The easiest way to get them, with all their databases, is the workspace-level Compose file. Clone the other repos next to this one (see [CONTRIBUTING.md](CONTRIBUTING.md#1-set-up-the-workspace-first-time-only)), then from the **workspace root**:

```bash
docker compose -f .github/docker-compose.yml --project-directory . up --build spring-api express-api
```

### 4. Run the dev server

```bash
bun dev
```

Open <http://localhost:3000>. Pages reload as you edit them.

## Scripts

| Command | What it does |
|---|---|
| `bun dev` | Start the dev server on port 3000 |
| `bun run build` | Production build (also typechecks) |
| `bun run start` | Serve the production build |
| `bun run lint` | Run ESLint |

There are no tests yet. CI (`.github/workflows/ci.yml`) runs `bun run lint` and `bun run build` on every pull request, so run both before you push.

## Environment variables

| Variable | Read by | When | Description |
|---|---|---|---|
| `SPRING_API_URL` | Server code | Runtime | spring-api URL as seen from the Next.js server |
| `EXPRESS_API_URL` | Server code | Runtime | express-api URL as seen from the Next.js server |
| `NEXT_PUBLIC_SPRING_API_URL` | Browser | **Build time** | spring-api URL as seen from the browser |
| `NEXT_PUBLIC_EXPRESS_API_URL` | Browser | **Build time** | express-api URL as seen from the browser |

`NEXT_PUBLIC_*` values are written into the JavaScript bundle when you build, so changing them means rebuilding. Never put secrets in them.

Never commit `.env` or `.env.local`. They're already in `.gitignore`; only `.env.example` is tracked. If you add a variable, add it to `.env.example` and to both Compose files.

## Running with Docker

**Just the client**, with the APIs running on your machine:

```bash
docker compose up --build        # from client-side/
```

The container's server code reaches your machine's APIs through `host.docker.internal`. All four URLs can be overridden in a `.env` file.

**The whole stack** (Postgres, Mongo, Redis, both APIs and the client), from the workspace root:

```bash
docker compose -f .github/docker-compose.yml --project-directory . up --build
```

Both files publish port 3000, so don't run them at the same time.

## Project structure

```
client-side/
├── app/
│   ├── (public)/        # Home page and the public doctor search (/doctors)
│   ├── (auth)/          # Login, register, password reset, email verification
│   ├── patient/         # Patient area: book, appointments, prescriptions, records, profile
│   ├── doctor/          # Doctor area: appointments, availability, clinics, time off, patients
│   ├── reception/       # Receptionist area: calendar, book on behalf, check-in
│   ├── admin/           # Admin area: users, doctors, specializations, reviews, audit logs
│   ├── api/x/[...path]/ # BFF proxy: forwards browser calls to the APIs with the user's token
│   ├── layout.tsx       # Root layout (fonts, global CSS)
│   └── globals.css      # Tailwind and the shadcn theme
├── components/
│   ├── ui/              # shadcn/ui components (generated, see below)
│   └── *.tsx            # App components: nav, doctor card, slot picker, map picker…
├── lib/                 # API client, session, auth actions, shared types, utils
├── proxy.ts             # Next.js 16 proxy (formerly middleware): route guards
├── components.json      # shadcn/ui config
└── Dockerfile
```

Folders in parentheses, like `(auth)`, are route groups: they share a layout but don't appear in the URL.

**Most pages are still placeholders.** The comment at the top of each `page.tsx` is the spec for that page, so read it before implementing.

## How it talks to the APIs

The client is a **BFF**. The login tokens issued by spring-api are stored in **httpOnly cookies** on the Next.js origin, so browser JavaScript never sees them.

- **Server components and server actions** call the APIs directly at `SPRING_API_URL` / `EXPRESS_API_URL`, attaching the token from the cookie.
- **The browser** calls `/api/x/...`. That route handler reads the cookie, forwards the request with the token and refreshes the token when it expires.
- **`proxy.ts`** does quick checks only (is there a cookie, does the role match the area). Real authorization happens in the APIs on every request.

The design is written up in comments in `lib/session.ts`, `lib/api.ts`, `lib/auth-actions.ts`, `proxy.ts` and `app/api/x/[...path]`. It isn't implemented yet.

Both APIs reply with the same envelope:

```json
{ "success": true, "message": "…", "data": { }, "timestamp": "2026-12-01T10:00:00.000Z" }
```

## UI components (shadcn/ui)

Components live in `components/ui/` and are added with the shadcn CLI, which copies the source into the repo so you can edit it:

```bash
bunx shadcn@latest add select       # add one component
bunx shadcn@latest add dialog tabs  # or several
```

Use them like any other component:

```tsx
import { Button } from "@/components/ui/button";

export default function Example() {
  return <Button variant="destructive">Delete</Button>;
}
```

- Theme colours are CSS variables in `app/globals.css` (`--primary`, `--destructive`…), with a `.dark` variant. Change the theme there, not in each component.
- Merge class names with `cn()` from `@/lib/utils`.
- The style is `base-nova`, which is built on **Base UI**, not Radix, so check the Base UI docs for component props.

## Common pitfalls

- **`return` on its own line returns nothing.** JavaScript ends the statement at the line break. Wrap multi-line JSX in parentheses:
  ```tsx
  return (
    <div>…</div>
  );
  ```
- **Reading cookies outside `<Suspense>` fails the build.** With `cacheComponents` on, anything that calls `cookies()` has to render inside a Suspense boundary. Never await the session at the top of a layout.
- **A changed `NEXT_PUBLIC_*` value doesn't show up.** These values are fixed at build time, so restart `bun dev` or rebuild the image.
- **Don't delete `AGENTS.md`.** `next dev` regenerates part of it, so commit it as it is.

## Contributing

`main` is protected. Every change goes through a branch and a pull request, which needs one approval and a green CI run before it's squash-merged. The full step-by-step guide is in **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## License

See [LICENSE](LICENSE).
