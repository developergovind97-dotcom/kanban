# Real-Time Team Collaboration Platform

A full-stack MERN application for team collaboration, featuring real-time tasks, chat, and AI assistance.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Shadcn UI
- **Backend**: Node.js, Express, Socket.IO
- **Database**: MongoDB (Mongoose)
- **Authentication**: Firebase Authentication
- **State Management**: TanStack React Query

## Features

- **Authentication**: Secure login/signup with Email/Password and Google (Firebase).
- **Real-Time Updates**: Instant task updates and team chat using Socket.IO.
- **Project Management**: Create teams, projects, and manage tasks with a Kanban board.
- **Drag & Drop**: Intuitive drag-and-drop interface for task status changes.
- **AI Assistant**: specialized AI helper for task management (integration ready).
- **Responsive Design**: Modern UI optimized for all devices.

## Setup & Installation

1.  **Prerequisites**:
    - Node.js (v18+)
    - MongoDB (Local or Atlas URI)
    - Firebase Project (valid configuration)

2.  **Environment Variables**:
    Create a `.env` file in the root directory (or ensure system env vars are set):
    ```env
    # Server
    MONGODB_URI=mongodb://localhost:27017/syncspace
    PORT=5000

    # Firebase Admin (Server)
    FIREBASE_PROJECT_ID=...
    FIREBASE_CLIENT_EMAIL=...
    FIREBASE_PRIVATE_KEY=...

    # Firebase Client (Vite)
    VITE_FIREBASE_API_KEY=...
    VITE_FIREBASE_AUTH_DOMAIN=...
    VITE_FIREBASE_PROJECT_ID=...
    VITE_FIREBASE_STORAGE_BUCKET=...
    VITE_FIREBASE_MESSAGING_SENDER_ID=...
    VITE_FIREBASE_APP_ID=...
    ```

3.  **Install Dependencies**:
    ```bash
    npm install
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    This starts both the frontend (Vite) and backend (Express) servers.

5.  **Build**:
    ```bash
    npm run build
    npm start
    ```

## Project Structure

- `client/`: React frontend application.
- `server/`: Express backend API and Socket.IO logic.
- `shared/`: Shared types (managed via `models.ts` and client types now).

## License

MIT
