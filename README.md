# FitTrack Pro

A modern fitness tracking application built with React, TypeScript, and Supabase.

## Features

- User authentication and profiles
- Track workouts with calories and duration
- View daily and weekly statistics
- Set and track calorie goals
- Responsive design with modern UI

## Technologies

- **Frontend**: React 18, TypeScript, Vite
- **UI Components**: shadcn/ui, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Authentication)
- **State Management**: TanStack Query

## Getting Started

### Prerequisites

- Node.js 18+ and npm installed
- Supabase account and project

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd fittrack-pro-main
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:
   Create a `.env` file in the root directory with your Supabase credentials:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

4. Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:8080`

## Docker Deployment

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed (includes Docker Compose)
- Supabase credentials ready

**Note for Windows users**: Make sure Docker Desktop is running before executing Docker commands.

### Using Docker Compose (Recommended)

**Note**: Docker Compose V2 uses `docker compose` (space) instead of `docker-compose` (hyphen). If you have an older version, use `docker-compose` instead.

1. Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

2. Build and run with Docker Compose:

```bash
docker compose up -d --build
```

Or for older Docker Compose versions:

```bash
docker-compose up -d --build
```

The application will be available at `http://localhost:8080`

3. View logs:

```bash
docker compose logs -f
```

4. Stop the container:

```bash
docker compose down
```

### Docker Image Details

- **Base Image**: Node.js 20 Alpine (build stage), Nginx Alpine (production)
- **Port**: 80 (internal), mapped to 8080 (host)
- **Health Check**: Included at `/health` endpoint
- **SPA Routing**: Configured for React Router
- **Production Optimizations**:
  - Code splitting and chunk optimization
  - Minification with Terser (console.logs removed)
  - Gzip compression enabled
  - Static asset caching (1 year)
  - Security headers configured
  - Optimized build with manual chunks
  - Source maps disabled for production
