# Daily Journal & Habit Tracker

## Overview

A minimalist web application for daily journaling and habit tracking. Users can write one journal entry per day, track multiple daily habits with completion status, and view weekly progress. The application emphasizes calm, focused design inspired by Notion, Linear, and wellness apps to encourage daily reflection without distraction.

**Core Features:**
- Daily journal entries with date-based navigation
- Habit creation and daily completion tracking
- Weekly habit progress visualization
- Reminder banners for incomplete tasks
- Historical journal entry browsing

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized builds
- Wouter for client-side routing (lightweight React Router alternative)

**UI Component System:**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design system follows "calm minimalism" principles with generous spacing
- Typography hierarchy uses Inter (system font stack) for UI and Lora (serif) for journal content
- Custom CSS variables for theming (light mode primary, with dark mode infrastructure)

**State Management:**
- TanStack Query (React Query) for server state management, caching, and automatic refetching
- Local component state with React hooks for UI-specific state
- Query invalidation patterns for optimistic updates after mutations

**Data Fetching Strategy:**
- Centralized API request helper with credential handling
- Custom query functions that handle 401 responses
- Infinite stale time with manual invalidation for predictable caching behavior

### Backend Architecture

**Server Framework:**
- Node.js with Express for RESTful API endpoints
- Separate development and production entry points for environment-specific configuration
- Custom middleware for request logging with timestamps

**API Design:**
- RESTful endpoints organized by resource type (journal, habits, habit-checks)
- Zod schema validation for request payloads using drizzle-zod integration
- JSON response format with consistent error handling

**Key Endpoints:**
```
GET/POST /api/journal          - List/create journal entries
GET /api/journal/:date         - Get entry for specific date
GET /api/habits                - List all habits
POST /api/habits               - Create new habit
DELETE /api/habits/:id         - Delete habit
GET /api/habit-checks/:date    - Get completions for date
POST /api/habit-checks         - Create/update completion status
```

### Data Storage

**Current Implementation:**
- In-memory storage using Map data structures (MemStorage class)
- Implements full IStorage interface for easy swap to persistent backend
- Data structure: JournalEntry (date-keyed), Habit (ID-keyed), HabitCheck (habit+date composite)

**Database Schema (PostgreSQL ready via Drizzle):**
- `journal_entries` table: id (UUID), date (YYYY-MM-DD unique), content (text)
- `habits` table: id (UUID), name (text), createdAt (ISO string)
- `habit_checks` table: id (UUID), habitId (foreign key), date (YYYY-MM-DD), completed (boolean)

**Migration Strategy:**
- Drizzle ORM configured for PostgreSQL with schema definitions in `shared/schema.ts`
- Schema uses `drizzle-zod` for automatic validation schema generation
- Ready to connect to Neon Database (serverless PostgreSQL) via environment variable
- Migration files output to `./migrations` directory via Drizzle Kit

### Authentication & Session Management

**Current State:**
- Single-user MVP with no authentication layer
- Session infrastructure commented out in codebase (connect-pg-simple dependency present)
- All data assumed to belong to single user

**Future-Ready Architecture:**
- Session management dependencies already installed (express-session, connect-pg-simple)
- Database schema can be extended with userId foreign keys
- API routes structured to accept user context once auth is implemented

### Code Organization

**Monorepo Structure:**
```
/client          - React frontend application
  /src
    /components  - Reusable UI components (navigation, banners)
    /pages       - Route-level page components
    /hooks       - Custom React hooks (toast, mobile detection)
    /lib         - Utility functions (date helpers, API client, query setup)
/server          - Express backend
  routes.ts      - API endpoint definitions
  storage.ts     - Storage abstraction layer
  app.ts         - Express app setup
/shared          - Code shared between client and server
  schema.ts      - Drizzle schema + Zod validation schemas
```

**Path Aliases:**
- `@/` maps to `client/src/`
- `@shared/` maps to `shared/`
- `@assets/` maps to `attached_assets/`

### Design System Integration

**Tailwind Configuration:**
- Custom border radius values (9px, 6px, 3px for lg/md/sm)
- HSL color system with CSS custom properties for theming
- Extended color palette: background, foreground, primary, secondary, muted, accent, destructive
- Each color has associated border and foreground variants
- Typography uses custom font family variables (sans, serif, mono)

**Component Variants:**
- Button: default, destructive, outline, secondary, ghost (with size variants)
- Card: elevated with shadow-sm and custom border colors
- All components support elevation states via hover/active classes

## External Dependencies

### Third-Party Libraries

**UI Framework:**
- `@radix-ui/*` (v1.x): Accessible, unstyled component primitives for dialogs, dropdowns, tooltips, etc.
- `react` (v18): Core framework
- `react-dom`: React rendering
- `wouter`: Lightweight routing library

**State & Data:**
- `@tanstack/react-query` (v5): Server state management
- `drizzle-orm` (v0.39): TypeScript ORM for PostgreSQL
- `drizzle-zod`: Schema validation integration
- `zod`: Runtime type validation

**Styling:**
- `tailwindcss`: Utility-first CSS framework
- `class-variance-authority`: Component variant management
- `clsx` + `tailwind-merge`: Conditional class composition

**Utilities:**
- `date-fns` (v3): Date manipulation and formatting
- `lucide-react`: Icon library
- `nanoid`: Unique ID generation for dev server

### Database & Infrastructure

**Neon Database:**
- Serverless PostgreSQL provider (@neondatabase/serverless)
- Connection via DATABASE_URL environment variable
- WebSocket-based connection pooling for serverless environments

**Session Store (configured but not active):**
- `connect-pg-simple`: PostgreSQL session store for express-session
- Ready to enable when multi-user authentication is implemented

### Development Tools

**Vite Plugins:**
- `@vitejs/plugin-react`: React Fast Refresh and JSX transform
- `@replit/vite-plugin-runtime-error-modal`: Enhanced error overlay
- `@replit/vite-plugin-cartographer`: Replit integration (dev only)
- `@replit/vite-plugin-dev-banner`: Dev environment banner (dev only)

**Build Tools:**
- `esbuild`: Fast TypeScript/JavaScript bundler for production server build
- `tsx`: TypeScript execution for development server
- `drizzle-kit`: Database migration management
- `typescript`: Type checking and compilation

### API Integration Patterns

**No External API Dependencies:**
- Application is fully self-contained
- All data operations use local storage interface
- No third-party services required for core functionality

**Future Integration Points:**
- Push notification services (for reminders beyond in-app banners)
- Cloud storage sync (for cross-device journal access)
- Export integrations (PDF, Markdown, etc.)