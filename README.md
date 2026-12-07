# IRAYA — Contemporary Fashion E-Commerce Platform

IRAYA is a full-stack fashion e-commerce platform built from scratch using React, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit, Node.js, Express, and MongoDB.

## Project Structure

```
iraya/
├── frontend/     # React + TypeScript + Vite + Tailwind CSS v4
├── backend/      # Node.js + Express + TypeScript + MongoDB (Mongoose)
└── docs/         # Architecture, audit reports, and setup documentation
```

## Development Setup

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5000` (Health check: `http://localhost:5000/health`).

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5173`.

## Build & Verification

- **Backend TypeScript & Build:** `cd backend && npx tsc --noEmit && npm run build`
- **Frontend Build & Lint:** `cd frontend && npm run build && npm run lint`
