# Mock Trading Platform

A platform for price markets to read market data and place bets through an API.

## Architecture

```mermaid
flowchart LR
    Web[Website] --> API[Go API]
    Admin[Admin dashboard] --> API
    Bot[Competitor bot] --> API

    Worker[Background worker] --> Exchange[Price sources]
    Exchange --> Worker
    Worker --> Redis[(Redis)]
    API --> Redis
    API --> Postgres[(Postgres)]
    API --> Ledger[Formance ledger]
    Ledger --> LedgerDB[(Ledger database)]

    Infra[Local Compose services] -. runs .-> Postgres
    Infra -. runs .-> Redis
    Infra -. runs .-> Ledger
```

The API serves market data, account actions, and bets. The worker handles background jobs such as price ingestion and odds refresh. Postgres stores application records, Redis serves cached data and job state, and Formance records money movements.

## Repository layout

```text
.
├── apps/
│   ├── api/                    # Go HTTP API
│   │   ├── cmd/api/             # API executable entry point
│   │   ├── internal/config/     # Environment-based API configuration
│   │   ├── go.mod               # API Go module and dependencies
│   │   ├── go.sum               # Checksums for Go dependencies
│   │   ├── package.json         
│   │   └── .golangci.yml        # Go lint configuration
│   └── web/                    # Website workspace (not scaffolded yet)
├── packages/
│   └── config/                 # TypeScript env and tool config
├── .env.example                
├── .bun-version                
├── .nvmrc                      
├── .github/workflows/ci.yml    # JavaScript and Go CI jobs
├── docker-compose.yml          # Local Postgres, Redis, and Formance
├── go.work                     
├── package.json                
├── bun.lock                    
└── turbo.json                  # Turborepo task graph and cache settings
```

## Getting started

Requirements: Bun, Node.js, Go, and Docker Compose. Install JavaScript dependencies and start local services:

```sh
bun install
bun run dev:infra
```

The API requires `DATABASE_URL` and `REDIS_URL`. You can use the values in `.env.example`; the Go API reads process environment variables and does not load `.env` automatically. For example, in a Bash or Zsh shell:

```sh
cp .env.example .env  # once, if .env does not exist
bun run dev:api
```

The API listens on `:8080`

## Scripts

Run root scripts from the repository root with `bun run <script>`.

| Script | Purpose |
|---|---|
| `build` | Run available workspace build tasks through Turborepo. |
| `dev` | Start workspace development tasks that define a `dev` script. Currently the API is the only app with one. |
| `dev:api` | Start the Go API with `go run`. Requires API environment variables. |
| `dev:web` | Start the web workspace's `dev` script. The web workspace is not scaffolded yet. |
| `lint` | Run available workspace lint tasks through Turborepo. |
| `typecheck` | Run TypeScript type checks and Go vet through workspace scripts. |
| `test` | Run workspace tests, including Go tests with the race detector. |
| `format` | Format supported files in the repository with Prettier. |
| `format:check` | Check formatting without changing files. |
| `dev:infra` | Start Postgres, Redis, and Formance in the background and wait for health checks. |
| `dev:infra:logs` | Follow logs from the Compose services. |
| `dev:infra:down` | Stop services and remove Compose volumes, including local database data. |

The API also defines these scripts, runnable from the root with `bun run --filter @atp/api <script>`:

| API script | Purpose |
|---|---|
| `dev` | Run the API directly with `go run ./cmd/api`. |
| `build` | Compile the API binary to `apps/api/bin/api`. |
| `lint` | Run `golangci-lint`. |
| `typecheck` | Run `go vet ./...`. |
| `test` | Run Go tests with the race detector. |

The shared config package provides `lint`, `typecheck`, and `test` scripts for its TypeScript sources. The `web` workspace does not define scripts yet, so its root shortcuts become useful when the app is scaffolded.

## Setup order
1. Start Postgres
2. Start the Go API. On startup it creates the auth tables
   (user, session, account, verification) and api_keys if they are missing.
3. Start the web app

If you change the Better Auth config, run `bun run auth:migrate` in the
web app folder to add any extra columns.