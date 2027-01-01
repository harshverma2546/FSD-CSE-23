# EduConnect — MERN Learning Management System

A starter full-stack LMS with student, teacher and admin roles.

## Stack
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Plain CSS

## Requirements
Node.js 18+ and MongoDB (local or Atlas).

## Run backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI`, `JWT_SECRET`, and optionally `PORT` in `.env`.

## Run frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

## First admin
Register normally, then change that user's `role` to `admin` in MongoDB.
Teacher accounts can be created by an admin by changing a user's role to `teacher`.

## Included
- Register/login with JWT
- Role-aware navigation
- Teacher course creation
- Course listing and details
- Student enrollment
- Student enrolled-course dashboard
- Teacher's course dashboard
- Admin user overview

This is an educational starter project. Before public deployment, add validation/rate limiting, secure cookie-based auth or hardened token storage, file upload validation, tests, logging, and production configuration.
