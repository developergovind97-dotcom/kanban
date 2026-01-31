# Deployment Guide

This guide explains how to deploy the **SyncSpace** application with the frontend on **Vercel** and the backend on **Render**.

## 1. Backend Deployment (Render)

### Prerequisites

- A MongoDB database (e.g., MongoDB Atlas).
- Firebase project with Admin SDK credentials.

### Steps

1.  **Create a New Web Service**:
    - Connect your GitHub repository.
    - **Language**: `Node`.
2.  **Configure Build & Start**:
    - **Build Command**: `npm install && npm run build`
    - **Start Command**: `npm start`
3.  **Environment Variables**:
    Add the following in the "Environment" tab:
    - `MONGODB_URI`: Your MongoDB connection string.
    - `NODE_ENV`: `production`
    - `PORT`: `5344` (or leave blank; Render provides its own PORT which our app will detect).
    - `GOOGLE_APPLICATION_CREDENTIALS`: `/etc/secrets/service-account.json`
4.  **Secret Files**:
    - Go to the **Secrets** tab.
    - Create a new secret file named `service-account.json`.
    - Paste the contents of your `service-account.json` file here.
    - Set the file path to `/etc/secrets/service-account.json` (this matches the env var above).

---

## 2. Frontend Deployment (Vercel)

### Prerequisites

- Your backend must be deployed first so you have its URL (e.g., `https://syncspace-api.onrender.com`).

### Steps

1.  **Import Project**:
    - Connect your GitHub repository.
2.  **Configure Project Settings**:
    - **Framework Preset**: `Vite`
    - **Root Directory**: `.` (leave as root)
    - **Build Command**: `npm run build`
    - **Output Directory**: `dist/public`
3.  **Environment Variables**:
    Add all `VITE_FIREBASE_*` variables from your local `.env` file.
    - `VITE_FIREBASE_API_KEY`
    - `VITE_FIREBASE_AUTH_DOMAIN`
    - `VITE_FIREBASE_PROJECT_ID`
    - `VITE_FIREBASE_STORAGE_BUCKET`
    - `VITE_FIREBASE_MESSAGING_SENDER_ID`
    - `VITE_FIREBASE_APP_ID`
4.  **Update `vercel.json`**:
    Before deploying, update the `destination` in your [vercel.json](file:///c:/Work/Real-Time-Tasksv2/vercel.json) to match your Render URL:
    ```json
    {
      "rewrites": [
        {
          "source": "/api/:path*",
          "destination": "https://your-backend-name.onrender.com/api/:path*"
        },
        {
          "source": "/socket.io/:path*",
          "destination": "https://your-backend-name.onrender.com/socket.io/:path*"
        }
      ]
    }
    ```

---

## 3. Important Notes

- **CORS**: Our backend is currently configured with `cors()` (allowing all origins). This is fine for initial deployment. If you wish to restrict it, update `server/index.ts` to only allow your Vercel domain.
- **Port Sync**: The Vite proxy is only for local development. In production, the Vercel `rewrites` handle the routing to the backend.
- **MongoDB**: Ensure your MongoDB Atlas cluster has "Allow access from anywhere" (IP `0.0.0.0/0`) enabled, or add Render's IP addresses to the allowlist.
