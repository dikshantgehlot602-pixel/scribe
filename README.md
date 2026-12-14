
# Scribe – Full Stack Notes Application

Scribe is a full-stack notes application that allows users to create, view, edit, and delete notes. It is built using React.js, Node.js, Express.js, and PostgreSQL.

## Project Features

- Create notes with a title and body.
- View all saved notes.
- Edit existing notes.
- Delete notes with a confirmation dialog.
- Display notes in newest-first order.
- Show success and error toast notifications.
- Update the notes list immediately after creating or deleting notes.
- Responsive interface for desktop and mobile devices.
- Store notes permanently in a PostgreSQL database.

## Technology Stack

| Part | Technology |
|---|---|
| Frontend | React.js |
| Frontend Tool | Vite |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| API Communication | REST API (HTTP) |
| Database Library | node-postgres (pg) |

## Why I Chose This Stack

I chose React.js, Node.js, Express.js, and PostgreSQL to gain practical experience in full-stack web development.

This stack helps me understand how a frontend communicates with a backend, how REST APIs work, and how relational databases store and manage application data.

## Rendering Approach

Scribe uses Client-Side Rendering (CSR). React renders the user interface in the browser and communicates with the Express backend through HTTP requests.

I chose CSR because it helps me understand REST API integration, asynchronous data fetching, and frontend state management.

## Project Architecture

The application follows a three-layer architecture:

1. **React Frontend:** Displays the user interface and manages application state.
2. **Express REST API:** Handles HTTP requests, application logic, validation, and database communication.
3. **PostgreSQL Database:** Stores notes permanently.

**Data Flow:**

React Frontend → Express REST API → PostgreSQL Database

The frontend communicates with the backend through API requests. The backend handles database operations and sends responses back to the frontend.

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
```

## Prerequisites

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- [PostgreSQL](https://www.postgresql.org/download/)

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

### 1. Create Backend Environment Variables

Create a `.env` file inside the `server` directory:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=scribe
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

Replace `your_postgres_password` with your local PostgreSQL password.

### 2. Create Frontend Environment Variables

Create a `.env` file inside the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Create the PostgreSQL Database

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

### 4. Create the Notes Table

Run the existing `server/schema.sql` file using:

```powershell
psql -U postgres -d scribe -f "server/schema.sql"
```

Alternatively, execute the following SQL:

```sql
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Seed Sample Notes

Scribe includes a seed script that inserts five sample notes into the database.

Run:

```powershell
cd server
npm run seed
```

### Seed Script Behavior

- Inserts five sample notes when the notes table is empty.
- Skips insertion if notes already exist.
- Does not delete or overwrite existing notes.
- Uses parameterized SQL queries.
- Closes the database connection after execution.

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

All note endpoints are available under `/api/notes`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check backend server |
| GET | `/api/notes` | Fetch all notes |
| POST | `/api/notes` | Create a new note |
| GET | `/api/notes/:id` | Fetch a single note |
| PUT | `/api/notes/:id` | Update an existing note |
| DELETE | `/api/notes/:id` | Delete a note |

The notes list is returned in newest-first order.

## Production Build

To create a production build of the frontend:

```powershell
cd client
npm run build
```

The generated production files are available in the `client/dist` directory.

## Security and Configuration

- Database credentials are stored in environment variables.
- `.env` files must not be committed to GitHub.
- `.gitignore` excludes environment files and `node_modules`.
- Backend database queries use parameterized SQL queries.
- The frontend communicates with PostgreSQL only through the backend API.

## Learning Outcomes

Through this project, I gained practical experience with:

- Building a React application using Vite.
- Creating REST APIs with Node.js and Express.js.
- Connecting an Express backend to PostgreSQL.
- Performing CRUD operations using SQL.
- Managing frontend state and API responses.
- Handling form validation and user interactions.
- Implementing responsive UI components.
- Configuring environment variables and running a full-stack application.

---

**Project Name:** Scribe  
**Project Type:** Full Stack Notes Application  
**Frontend:** React.js + Vite  
**Backend:** Node.js + Express.js  
**Database:** PostgreSQL

---

# Task 2 – Profile Card Generator

## Overview

Added a Profile Card Generator feature to the existing Scribe application.

Users can enter their name, professional role, and profile link to generate a profile card with a live preview.

## Features

- Create a profile card using a name, role, and link.
- Preview profile card changes live while editing.
- Generate a shareable profile URL.
- Copy the generated URL to share the profile.
- Open shared profiles through a separate public route.
- Handle long names and different language characters without breaking the card layout.
- Hide the role section when the role field is empty.

## How Sharing Works

The application generates a URL using query parameters containing the profile name, role, and link.

The shared profile is displayed on the `/profile-card/view` route.

No account or login is required to view the shared profile. The application must be deployed with SPA route fallback configured for external users to access shared URLs.

## Edge Case Testing

The following test cases were performed:

| Test Case | Result | Observed Behavior |
|---|---|---|
| 80-character name | Pass | Long name wraps without breaking the card layout. |
| Blank role | Pass | Empty role section is hidden. |
| Invalid link (`banana`) | Pass | Card handles the input without crashing. |
| Devanagari name | Pass | Devanagari characters display correctly. |
| Tamil name | Pass | Tamil characters display correctly. |

## Technology Used

- React
- JavaScript
- CSS
- React Router

## How to Access

Open the Scribe application and navigate to:

`/profile-card`

Enter your information, preview the card, and generate a shareable URL.


---

# Task 3 – Authentication & Note Ownership

## Overview

Added user authentication and note ownership functionality to the existing Scribe application.

Users can create accounts, sign in, view their profile, and manage their own private notes.

## Features

- User registration with email and password.
- Secure password hashing using bcryptjs.
- User login with email and password.
- Server-side session authentication using express-session.
- Persistent login across page reloads and browser tab closures.
- User profile page displaying the logged-in user's ID and email.
- Logout functionality that destroys the server-side session.
- Protected notes routes requiring authentication.
- Each note is associated with its owner through `user_id`.
- Users can only view, create, edit, and delete their own notes.
- Generic login error message to avoid revealing whether an email or password is incorrect.

## Authentication API Endpoints

All authentication endpoints are available under `/api/auth`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create a new account |
| POST | `/api/auth/login` | Sign in and create a session |
| GET | `/api/auth/me` | Get the currently authenticated user |
| POST | `/api/auth/logout` | Destroy the current session |

## Session Management

Scribe uses `express-session` for server-side session management.

- Session cookie name: `connect.sid` (default).
- Session expiration: 24 hours.
- Cookie settings: HTTP-only, SameSite=Lax.
- Session data is stored using Express's default MemoryStore during development.
- Closing the browser tab does not immediately destroy the session.
- Restarting the backend server clears MemoryStore sessions, requiring users to sign in again.
- Logging out destroys the server-side session and clears the session cookie.

### Session Expiration Behavior

The session cookie is configured in:

`server/server.js`

Inside the `app.use(session({...}))` configuration, the `cookie.maxAge` setting is:

```javascript
maxAge: 24 * 60 * 60 * 1000
```

This sets the session cookie lifetime to 24 hours.

When a session expires or becomes invalid, protected API requests return HTTP 401 (Authentication Required). The frontend redirects unauthenticated users to the login page.

**Server restart behavior:** The default MemoryStore is temporary and does not persist sessions after the backend process restarts.

## Password Security

- Passwords are hashed using `bcryptjs`.
- Password hashing uses 12 salt rounds.
- Plaintext passwords are never stored in the database.
- Login verifies passwords using `bcrypt.compare()`.
- Password hashes are not returned in API responses.
- Passwords are not intentionally logged.

## Note Ownership and Access Control

The `notes` table includes a `user_id` column referencing the `users` table.

Every notes API route is protected by the `requireAuth` middleware.

Database queries filter notes using the authenticated user's ID.

This ensures:
- Users can only retrieve their own notes.
- Users cannot edit another user's notes.
- Users cannot delete another user's notes.
- Unauthorized requests cannot access protected notes endpoints.

When a note does not belong to the authenticated user, the API returns `404 Note not found`.

## Database Tables

### Users

| Column | Description |
|---|---|
| `id` | Unique user ID |
| `email` | Unique email address |
| `password_hash` | Bcrypt password hash |
| `created_at` | Account creation timestamp |

### Notes

| Column | Description |
|---|---|
| `id` | Unique note ID |
| `title` | Note title |
| `body` | Note content |
| `created_at` | Note creation timestamp |
| `user_id` | ID of the note owner |

## Authentication Testing

The following tests were performed:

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

## Additional Technology Used

- bcryptjs
- express-session
- React Context API
- React Router
- PostgreSQL foreign keys and unique constraints
