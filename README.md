# Scribe – Full Stack Notes Application

Scribe is a full-stack notes application built using React.js, Node.js, Express.js, and PostgreSQL. It allows authenticated users to create, manage, search, and filter their personal notes. It also includes a Profile Card Generator with shareable profile URLs.

## Project Features

### Notes Management
- Create notes with a title and body.
- View all saved notes.
- Edit existing notes.
- Delete notes with a confirmation dialog.
- Display notes in newest-first order.
- Show success and error toast notifications.
- Responsive interface for desktop and mobile devices.

### Authentication & Security
- User registration and login.
- Secure password hashing using bcryptjs.
- Server-side session authentication using express-session.
- Protected notes routes.
- Each note belongs to its authenticated user.
- Users can only access and manage their own notes.
- Logout functionality with server-side session destruction.

### Search & Filtering
- Search notes by title and body.
- Case-insensitive partial text search.
- Filter notes using multiple tags.
- Filter notes by start and end dates.
- Combine search, tag, and date filters.
- Preserve filters in URL query parameters.
- Share filtered views through their URL (authentication required).
- Display the number of matching results.
- Show a useful empty state when no notes match the filters.

### Profile Card Generator
- Create a profile card using a name, professional role, and link.
- Preview changes while editing.
- Generate a shareable profile URL.
- Copy and share the generated URL.
- Open shared profiles through a separate public route.
- Handle long names and different language characters.

## Technology Stack

| Part | Technology |
|---|---|
| Frontend | React.js |
| Frontend Tool | Vite |
| Routing | React Router |
| State Management | React Context API |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| Database Library | node-postgres (pg) |
| Authentication | express-session |
| Password Hashing | bcryptjs |
| API Communication | REST API |

## Why I Chose This Stack

I chose React.js, Node.js, Express.js, and PostgreSQL to gain practical experience in full-stack web development.

This stack helped me understand frontend-backend communication, REST API development, authentication, relational database management, SQL queries, and application state management.

## Rendering Approach

Scribe uses Client-Side Rendering (CSR).

React renders the user interface in the browser and communicates with the Express backend through HTTP requests.

I chose CSR to gain practical experience with REST API integration, asynchronous data fetching, routing, and frontend state management.

## Project Architecture

The application follows a three-layer architecture:

1. **React Frontend:** Displays the user interface, manages application state, and handles user interactions.
2. **Express REST API:** Handles HTTP requests, authentication, validation, application logic, and database communication.
3. **PostgreSQL Database:** Stores user accounts, notes, tags, and note-tag relationships.

**Data Flow:**

React Frontend → Express REST API → PostgreSQL Database

The frontend communicates with the backend through API requests. The backend processes requests, performs database operations, and sends responses back to the frontend.

## Project Structure

```text
scribe/
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── notesController.js
│   ├── routes/
│   │   └── notes.js
│   ├── scripts/
│   │   └── seed.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   ├── server.js
│   └── schema.sql
│
└── client/
    ├── .env
    ├── index.html
    ├── package.json
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

## Prerequisites

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- [PostgreSQL](https://www.postgresql.org/download/)
- Git

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/dikshantgehlot602-pixel/scribe.git
cd scribe
```

### 2. Install Backend Dependencies

```powershell
cd server
npm install
```

### 3. Install Frontend Dependencies

Open another terminal:

```powershell
cd client
npm install
```

## Database Configuration

### 1. Create the PostgreSQL Database

Connect to PostgreSQL:

```powershell
psql -U postgres
```

Create the database:

```sql
CREATE DATABASE scribe;
```

Connect to the database:

```sql
\c scribe
```

### 2. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=scribe
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

Replace `your_postgres_password` with your local PostgreSQL password.

### 3. Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. Database Schema

The database must contain the tables required by the application:

- `users` – Stores registered user accounts.
- `notes` – Stores notes and their owner IDs.
- `tags` – Stores available note tags.
- `note_tags` – Connects notes with their assigned tags.

**Important:** Use the complete database schema matching the current application version. Do not execute an outdated schema over an existing database, as it may not contain the authentication and tagging tables or columns.

### Database migrations

Migration SQL files are stored in `server/migrations/` in numerical filename order:

- `001_create_users.sql`
- `002_create_notes.sql`
- `003_create_tags.sql`
- `004_create_note_tags.sql`
- `005_add_note_tag_indexes.sql`
- `006_align_notes_foreign_key.sql`

From the `server` directory, apply pending PostgreSQL migrations:

```powershell
npm run migrate
```

To inspect migration status without changing the database:

```powershell
npm run migrate:status
```

Each migration and its `schema_migrations` record are committed atomically. Re-running migrations skips applied migrations and does not delete or truncate existing data. A PostgreSQL advisory lock prevents concurrent migration runners.

Every migration is tracked with a SHA-256 checksum. If an applied migration file changes, the runner stops with a checksum-mismatch error and never updates the old checksum. Applied migration files must never be edited.

Legacy `schema_migrations` rows that do not have checksums are baselined only after required tables, columns, types, NOT NULL behavior, primary keys, foreign keys, unique constraints, and indexes are verified. Baseline updates occur transactionally and do not rerun migration SQL.

When adding a new migration:

1. Create the next numbered SQL file in `server/migrations/`.
2. Use PostgreSQL-compatible, additive SQL whenever existing data must be preserved.
3. Use `IF NOT EXISTS` for objects that may already exist.
4. Never edit or rename an already-applied migration.
5. Run `npm run migrate` on a separate test database first.
6. Run `npm run migrate:status` and confirm every migration has a matching checksum.

Migration verification completed with a fresh PostgreSQL database and existing PostgreSQL databases. Repeat runs reported no pending migrations. Existing application counts remained unchanged: 3 users, 401 notes, 8 tags, and 400 note-tag relationships. Checksum mismatch rejection, advisory-lock rejection, failed-migration rollback, foreign-key alignment, and read-only status behavior were also verified.

## Seed Sample Notes

Scribe includes an idempotent PostgreSQL seed script that creates a dedicated demo account and 400 sample notes.

First configure the demo account variables in `server/.env`:

```env
SEED_DEMO_EMAIL=<your-demo-account-email>
SEED_DEMO_PASSWORD=<your-demo-account-password>
```

Run migrations before seeding:

```powershell
cd server
npm run migrate
npm run seed
```

The seed script:

- Verifies that all migration files are applied and their checksums match.
- Creates the demo account only if the configured email is not already present.
- Uses bcryptjs with 12 salt rounds for a new demo password.
- Never overwrites an existing user's password or account data.
- Inserts or restores only the 400 missing demo note records for the demo account.
- Inserts eight category tags and note-tag relationships safely.
- Uses parameterized SQL inside one database transaction.
- Rolls back all seed changes if an operation fails.
- Skips seeding if the existing demo account password does not match the configured password.
- Avoids duplicate demo notes and relationships when run repeatedly.

Do not use real credentials in README or `.env.example`. Keep the real demo password only in the local, ignored `server/.env`.

Seed verification was performed against isolated PostgreSQL databases. Empty-database seeding created one demo user, 400 notes, eight tags, and 400 note-tag relationships; repeat execution created no duplicates. The same bcrypt verification used by application login authenticated the demo password successfully.

Populated-database testing preserved the existing user and note and repeat execution remained idempotent. A deliberate isolated trigger failure rolled back all seed changes, leaving users, notes, tags, and note-tag relationships at zero in that test database. The working database was not seeded and remained at 3 users, 401 notes, 8 tags, and 400 note-tag relationships.

## Running the Application

The backend and frontend must run in separate terminals.

### 1. Start the Backend

```powershell
cd server
npm start
```

Backend URL:

`http://localhost:5000`

### 2. Start the Frontend

```powershell
cd client
npm run dev
```

Frontend URL:

`http://localhost:3000`

Open the frontend URL in your browser to use Scribe.

## API Endpoints

### Notes API

All note endpoints are available under `/api/notes`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | Fetch notes with optional search and filters |
| POST | `/api/notes` | Create a new note |
| GET | `/api/notes/:id` | Fetch a single note |
| PUT | `/api/notes/:id` | Update an existing note |
| DELETE | `/api/notes/:id` | Delete a note |

### Search and Filter Query Parameters

The notes GET endpoint supports:

| Parameter | Description |
|---|---|
| `search` | Search note titles and bodies |
| `tag` | Filter by tag; can be repeated for multiple tags |
| `from` | Filter notes from a date |
| `to` | Filter notes up to a date |

Example:

```text
/api/notes?search=meeting&tag=Work&tag=Study&from=2026-12-01&to=2026-12-15
```

Search matches the title or body. When multiple tags are selected, a note can match any selected tag. Search, tag filtering, and date filtering are combined.

### Authentication API

All authentication endpoints are available under `/api/auth`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new account |
| POST | `/api/auth/login` | Log in and create a session |
| GET | `/api/auth/me` | Get the currently authenticated user |
| POST | `/api/auth/logout` | Destroy the current session |

## Authentication and Session Management

Scribe uses `express-session` for server-side session management.

- Passwords are hashed using bcryptjs with 12 salt rounds.
- Session cookie name: `connect.sid` (default).
- Session expiration: 24 hours.
- Cookie settings: HTTP-only and SameSite=Lax.
- The default Express MemoryStore is used during development.
- Restarting the backend clears MemoryStore sessions, requiring users to log in again.
- Logging out destroys the server-side session and clears the session cookie.

## Note Ownership and Access Control

Each note is associated with its owner through the `user_id` column in the `notes` table.

All notes routes require authentication through the `requireAuth` middleware.

Database queries use the authenticated user's ID to restrict access.

This ensures that:
- Users can only view their own notes.
- Users cannot edit another user's notes.
- Users cannot delete another user's notes.
- Unauthenticated users cannot access protected notes endpoints.

## Task 2 – Profile Card Generator

### Overview

Added a Profile Card Generator feature to Scribe.

Users can enter their name, professional role, and profile link to generate a profile card with a live preview.

### Features

- Live profile card preview.
- Shareable profile URLs using query parameters.
- Copy generated URLs.
- Public profile viewing through `/profile-card/view`.
- Long-name and multilingual character handling.
- Empty role sections are hidden.

### Edge Case Testing

| Test Case | Result |
|---|---|
| 80-character name | Pass |
| Blank role | Pass |
| Invalid link (`banana`) | Pass |
| Devanagari name | Pass |
| Tamil name | Pass |

### How to Access

Navigate to:

`/profile-card`

Enter the profile information, preview the card, and generate a shareable URL.

## Task 3 – Authentication & Note Ownership

### Overview

Implemented user authentication and note ownership so users can securely manage their personal notes.

### Features

- User registration and login.
- Secure password hashing using bcryptjs.
- Server-side session authentication.
- Protected routes.
- User profile page.
- Logout and session invalidation.
- User-specific note access.
- Generic login error messages.

### Authentication Testing

| Test Case | Result |
|---|---|
| User signup | Pass |
| Successful login | Pass |
| Invalid password login | Pass |
| Session persistence after page reload | Pass |
| Session persistence after closing and reopening browser tab | Pass |
| Logout and session invalidation | Pass |
| Protected route access after logout | Pass |
| Session invalidation after backend restart | Pass |
| User profile displays authenticated user details | Pass |
| Cross-user note read access | Pass – Denied |
| Cross-user note update access | Pass – Denied |
| Cross-user note delete access | Pass – Denied |

## Task 4 – Search, Tags & Date Filters

### Overview

Implemented advanced search and filtering functionality to help users find notes efficiently.

### Features

- Case-insensitive partial search across note titles and bodies.
- Multi-select tag filtering.
- Start-date and end-date filtering.
- Combined search, tag, and date filters.
- URL query parameter synchronization.
- Shareable filtered views for authenticated users.
- Matching result count.
- Empty state for searches with no matching notes.

### Filtering Logic

- Search checks both title and body.
- Multiple selected tags use OR logic.
- Search, tag filtering, and date filtering use AND logic with each other.
- Date filters include the selected start and end dates.

### Testing Results

| Test Case | Result |
|---|---|
| Search by title | Pass |
| Search by body | Pass |
| Case-insensitive search | Pass |
| Partial text search | Pass |
| Single tag filter | Pass |
| Multiple tag filter | Pass |
| Combined search and tag filters | Pass |
| Start-date filter | Pass |
| End-date filter | Pass |
| Combined date range | Pass |
| Invalid date validation | Pass |
| Reversed date range validation | Pass |
| Clear filters | Pass |
| URL query parameter synchronization | Pass |
| Shareable filtered URL | Pass |

## Performance Measurement

Search performance was measured using Chrome DevTools Network panel with a dataset of 400 sample notes.

### Measured Search Request

| Timing Metric | Result |
|---|---:|
| Queuing | 1.75 ms |
| Stalled | 0.51 ms |
| Request Sent | 0.34 ms |
| Waiting for Server Response (TTFB) | 6.09 ms |
| Content Download | 0.38 ms |
| **Total Duration** | **9.07 ms** |

The measured search request completed in approximately 9.07 milliseconds in the tested local development environment.

### Scaling to 30,000 Notes

For larger datasets, the application can be optimized using:

- Server-side pagination to avoid loading all notes at once.
- Database indexes on frequently queried columns.
- PostgreSQL trigram indexes or full-text search for efficient text searches.
- Optimized SQL queries and database filtering.
- Efficient indexing of note-tag relationships.

These approaches can help maintain search performance as the dataset grows.

## Security and Configuration

- Database credentials are stored in environment variables.
- `.env` files must not be committed to GitHub.
- `.gitignore` excludes environment files and `node_modules`.
- Backend database queries use parameterized SQL queries.
- Passwords are hashed before storage.
- Protected routes require authentication.
- Users can access only their own notes.
- The frontend communicates with PostgreSQL only through the backend API.

## Production Build

To create a production build of the frontend:

```powershell
cd client
npm run build
```

The generated production files are available in the `client/dist` directory.

## Learning Outcomes

Through this project, I gained practical experience with:

- Building React applications using Vite.
- Creating REST APIs with Node.js and Express.js.
- Connecting an Express backend to PostgreSQL.
- Performing CRUD operations using SQL.
- Implementing user authentication and server-side sessions.
- Hashing passwords using bcryptjs.
- Implementing user-specific data access and authorization.
- Building search and multi-filter functionality.
- Working with SQL joins and relational database tables.
- Synchronizing frontend filters with URL query parameters.
- Managing frontend state using React Context API.
- Handling API errors and form validation.
- Testing edge cases and application functionality.
- Measuring API request performance using Chrome DevTools.
- Configuring environment variables and running a full-stack application.

---

**Project Name:** Scribe  
**Project Type:** Full Stack Notes Application  
**Frontend:** React.js + Vite  
**Backend:** Node.js + Express.js  
**Database:** PostgreSQL  
**Repository:** https://github.com/dikshantgehlot602-pixel/scribe
