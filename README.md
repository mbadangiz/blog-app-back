# Blog App Backend

A NestJS + TypeORM + PostgreSQL backend API for a blog application, featuring JWT authentication, category management, a feedback box, local file uploads, database seeding, and interactive Scalar API documentation.

## Tech Stack

- **Framework:** NestJS 12 (ESM) with Express
- **Database & ORM:** PostgreSQL 17 + TypeORM
- **Authentication:** JWT (`@nestjs/jwt`) with `scrypt` password hashing
- **Validation:** `class-validator` & `class-transformer` (global `ValidationPipe`)
- **API Docs:** OpenAPI (`@nestjs/swagger`) + Scalar (`@scalar/nestjs-api-reference`)
- **Testing & Tooling:** Vitest, oxlint, Prettier, pnpm

## Getting Started

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Environment Variables

Configure a `.env` file in the project root with the required environment variables (`PORT`, `DATA_BASE_CONNECTION_STRING`, `JWT_SECRET`, `JWT_EXPIRES_IN`).

### 3. Start PostgreSQL (Docker)

```bash
docker compose up -d
```

### 4. Run the Application

```bash
# Development (watch mode)
pnpm run start:dev

# Production build & run
pnpm run build
pnpm run start:prod
```

When the server starts, the API documentation URL is logged to the console:

- **API Docs (Scalar):** `http://localhost:3000/docs`
- Scalar is configured with `persistAuth: true`, so once you enter your Bearer token in the Authentication panel, it persists across page reloads.

## Database Seeding

You can idempotently seed initial categories either via CLI or via the API:

```bash
pnpm run seed
```

Or send a `POST /seed` request to the running server.

## API Endpoints

All responses follow a unified envelope (`{ data, code, message, success }`).

### Auth
- `POST /auth/register` — Register a new user account
- `POST /auth/login` — Authenticate with username or email and receive a JWT

### Categories
- `GET /categories` — List all categories
- `GET /categories/:id` — Get a category by ID
- `POST /categories` — Create a category *(Bearer token required)*
- `PATCH /categories/:id` — Update a category *(Bearer token required)*
- `DELETE /categories/:id` — Delete a category *(Bearer token required)*

### Comments
- `GET /blogs/:blogId/comments` — List paginated comments for a blog post (`page`, `perPage`, newest first)
- `POST /blogs/:blogId/comments` — Create a comment on a blog post (`content`, 2–500 chars) *(Bearer token required)*

### Feedback
- `POST /feedback` — Submit a feedback or suggestion entry
- `GET /feedback` — List all feedback entries

### Upload
- `POST /upload` — Upload a file (`multipart/form-data`, `file` field, max 5 MB) to local `./uploads` storage and return its public URL *(Bearer token required)*

### Seed
- `POST /seed` — Idempotently seed initial categories

## Scripts

```bash
pnpm test            # Run unit tests (Vitest)
pnpm run test:e2e    # Run end-to-end tests
pnpm run lint        # Run oxlint
pnpm run format      # Format code with Prettier
pnpm run build       # Build the project
pnpm run seed        # Seed initial categories into PostgreSQL
```
