# Notion Clone

A Notion-inspired workspace built with Vue 3 and an optional Express/MySQL backend. The frontend includes account screens, isolated local workspaces, rich text editing, pages, search, trash, history, and presentation/settings features.

## Features

- Browser-local account creation and login
- Optional Express/JWT backend authentication
- Account-separated local page storage
- Rich-text editing with Tiptap
- Headings, lists, tasks, quotes, code, dividers, tables, callouts, and equations
- Images, audio, video, files, bookmarks, and web embeds
- Page titles, icons, covers, status, and due dates
- Page search, duplication, reordering, Trash, history, export, and print
- Home, Inbox, Calendar, and page outlines
- Light, dark, and system appearance modes

## Tech stack

### Frontend

- Vue 3
- Vite
- Tiptap
- KaTeX
- Lucide Vue

### Backend

- Node.js
- Express 5
- MySQL 2
- bcryptjs
- JSON Web Tokens
- dotenv
- CORS

## Project structure

```text
.
├── src/
│   ├── App.vue
│   ├── main.js
│   ├── style.css
│   ├── components/
│   ├── composables/
│   ├── data/
│   ├── editor/
│   └── utils/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   └── middleware/
├── public/
├── index.html
├── package.json
└── vite.config.js
```

## Run the frontend

From the project root:

```sh
npm install
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173
```

## Build the frontend

```sh
npm run build
npm run preview
```

## Run the backend

The backend uses MySQL and environment variables.

### 1. Configure MySQL

Create a database and user tables expected by `backend/routes/auth.js` and `backend/routes/pages.js`. Required auth tables include a `users` table with:

- `id`
- `username`
- `email`
- `password_hash`

### 2. Configure environment variables

Create or update `backend/.env`:

```env
PORT=3000
JWT_SECRET=replace_with_a_long_random_secret
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=notion_clone
```

### 3. Install and start

```sh
cd backend
npm install
npm run dev
```

Production-style start:

```sh
npm start
```

The API normally runs at:

```text
http://localhost:3000
```

## Backend endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `PUT /api/auth/profile`
- `DELETE /api/auth/profile`

Profile update and account deletion require a JWT token.

### Pages

- Page routes are registered under `/api/pages`.

### Health

- `GET /`
- `GET /api/health`

## Storage behavior

Accounts, profile information, pages, page history, trash state, page properties, and page ordering are stored in MySQL through the Express backend.

- Passwords are hashed with bcrypt before being stored in the database.
- JWTs authenticate profile, page, trash, and history requests.
- Page history is stored as JSON snapshots in the `page_versions` table.
- Browser `localStorage` may still retain temporary UI state, such as appearance preferences and active-page selections, and may be used as a frontend cache or fallback until full API integration is completed.
- Clearing browser storage does not delete database records.

## Development notes

- The frontend CORS origin is currently configured for `http://localhost:5173` in `backend/server.js`.
- If Vite chooses another port, update the backend CORS origin or configure an environment-based allowed origin.
- Use `npm run build` before committing frontend changes.
- Keep `.env` and database credentials out of source control.
