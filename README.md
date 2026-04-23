# BloodMS - Blood Matter Sync

BloodMS is a comprehensive blood donation management system designed to connect blood donors with those in need efficiently. This repository contains the mobile application, backend API, and shared libraries in a monorepo structure.

## Project Structure

This project uses **pnpm workspaces** to manage multiple packages:

- **`apps/mobile-app`**: An Expo-powered React Native application for donors and recipients.
- **`apps/api-server`**: An Express.js backend server handling data and business logic.
- **`lib/db`**: Database schema and Drizzle ORM configuration.
- **`lib/api-spec`**: OpenAPI specifications for the API.
- **`lib/api-client-react`**: Generated React Query hooks for the mobile app.
- **`lib/api-zod`**: Zod schemas derived from the API specification for validation.

## Tech Stack

- **Frontend**: React Native, Expo, Expo Router, React Query.
- **Backend**: Node.js, Express.js (v5), Pino for logging.
- **Database**: PostgreSQL with Drizzle ORM.
- **Language**: TypeScript throughout the stack.
- **API Tooling**: OpenAPI/Orval for type-safe client generation.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v24 or later recommended)
- [pnpm](https://pnpm.io/) (v9 or later)
- PostgreSQL database

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Blood-Matter-Sync
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

### Database Setup

1. Configure your database connection string (set the `DATABASE_URL` environment variable).
2. Push the schema to your database:
   ```bash
   pnpm --filter @workspace/db run push
   ```

### Running the Application

#### 1. Start the API Server
```bash
pnpm --filter @workspace/api-server run dev
```

#### 2. Start the Mobile App
```bash
pnpm --filter @workspace/bloodms run dev
```

## Development Workflow

- **Type Checking**: Run `pnpm run typecheck` from the root to check types across all packages.
- **API Changes**: 
  1. Update the OpenAPI spec in `lib/api-spec`.
  2. Run codegen: `pnpm --filter @workspace/api-spec run codegen`.
  3. The updated hooks and types will be available in `lib/api-client-react` and `lib/api-zod`.
- **Database Changes**:
  1. Modify schemas in `lib/db/src/schema`.
  2. Run `pnpm --filter @workspace/db run push` to sync with the database.

## License

MIT
