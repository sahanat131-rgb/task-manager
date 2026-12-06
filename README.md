# Task Manager
![Task Manager screenshot](Screenshot.png)

A full-stack task management app: create, update, filter and delete tasks.
React front end, Node/Express REST API, MongoDB Atlas database.

**Live demo:** https://task-manager-v4wp.vercel.app

_The API runs on a free tier and may take ~50 seconds to wake up on the first request._

## Tech stack
- **Client:** React (Vite), fetch API
- **Server:** Node.js, Express 5, Mongoose
- **Database:** MongoDB Atlas

## Features
- Add tasks with a title, description, status and due date
- Move tasks between `todo`, `in-progress` and `done`
- Filter by status, delete tasks
- Loading, empty and error states, with a retry button when the API is unreachable
- Server-side validation with clear error messages

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server and database status |
| GET | `/api/tasks?status=todo` | List tasks, optionally filtered by status |
| POST | `/api/tasks` | Create a task (`title` required) |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Run locally
1. Create a free MongoDB Atlas cluster and a database user.
2. Server:
   ```bash
   cd server
   cp .env.example .env   # fill in your MongoDB connection string
   npm install
   npm run dev
   ```
3. Client (in a second terminal):
   ```bash
   cd client
   npm install
   npm run dev
   ```
## Tests
```bash
cd server
npm test
```
Tests run against a separate `taskmanager_test` database, so real data is never touched.   
4. Open http://localhost:5173

## Design decisions
- Secrets live in `.env` (git-ignored); `.env.example` documents the variables.
- Mongoose validation errors are mapped to HTTP 400 with readable messages.
- IDs are validated before queries, so a bad ID returns 400/404 instead of a server error.
- The UI waits for the server to confirm a change before updating the list, so it never shows data the database doesn't have.