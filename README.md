# ScholarNox - AI Study Notes Generator

ScholarNox is a cloud-ready web application that lets students upload study materials and automatically generate:
- Structured study notes
- Flashcards
- Quizzes
- Progress analytics

## Stack

Frontend:
- React
- TailwindCSS
- Framer Motion
- Vite

Backend:
- Node.js
- Express
- JWT authentication
- MongoDB Atlas (Mongoose)
- Cloudinary file storage
- Scitely OpenAI-compatible API integration

AI Endpoint Setup:
- Uses OpenAI-compatible chat completions endpoint
- Provider base URL default: https://api.scitely.com/v1
- Model default: deepseek-v3
- Configurable through environment variables

## Project Structure

studyforge-ai/
- backend/
  - src/
    - config/
    - controllers/
    - middleware/
    - models/
    - routes/
    - services/
    - utils/
  - .env.example
  - package.json
- frontend/
  - src/
    - components/
    - context/
    - pages/
    - services/
  - .env.example
  - package.json
- README.md

## Core Features

- User signup and login with JWT
- Upload PDF, TXT, or PPTX files, or paste lecture notes
- Automatic text extraction
- AI generation for summaries, concepts, formulas, simplified explanation
- AI-generated flashcards with flip animation study mode
- AI-generated quiz (MCQ + True/False) with refresh and instant scoring
- AI resume ATS analysis with upload support
- Dashboard and analytics with animated progress bars
- Responsive layout for mobile, tablet, and desktop

## Local Development

## 1) Backend

1. Open terminal in backend folder.
2. Install dependencies:
   npm install
3. Create .env from .env.example and fill values.
4. Start backend:
   npm run dev

## 2) Frontend

1. Open terminal in frontend folder.
2. Install dependencies:
   npm install
3. Create .env from .env.example and set VITE_API_URL.
4. Start frontend:
   npm run dev

## Environment Variables

Backend:
- PORT
- MONGO_URI
- JWT_SECRET
- JWT_EXPIRES_IN
- CLIENT_URL
- SCITELY_BASE_URL
- SCITELY_MODEL
- SCITELY_API_KEY
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- CLOUDINARY_FOLDER

Frontend:
- VITE_API_URL

## API Endpoints

Auth:
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

Materials:
- GET /api/materials
- GET /api/materials/:id
- POST /api/materials/upload
- POST /api/materials/:id/generate
- POST /api/materials/:id/quiz-refresh
- POST /api/materials/:id/quiz-attempt
- PATCH /api/materials/:id/flashcards-progress

ATS:
- POST /api/ats/analyze
- POST /api/ats/analyze-upload

Dashboard:
- GET /api/dashboard/summary

## Deployment Guide

## Frontend on Vercel

1. Import frontend folder to Vercel.
2. Build command: npm run build
3. Output directory: dist
4. Set env variable:
   VITE_API_URL=https://your-backend-domain/api

## Backend on Vercel

1. Import backend folder to Vercel as a separate project.
2. Vercel uses backend/vercel.json and backend/api/index.js.
3. Set backend env vars from backend/.env.example.
4. Set CLIENT_URL to your frontend Vercel domain.
5. File uploads are stored in Cloudinary (no local uploads folder required).
6. On Vercel, upload size should be <= 4MB per file.

## Backend on Render or Railway (alternative)

1. Create a new web service from backend folder.
2. Start command: npm start
3. Set all backend environment variables from .env.example.
4. Allow frontend domain in CLIENT_URL.
5. Set Cloudinary credentials for upload storage.

## MongoDB Atlas

1. Create Atlas cluster.
2. Create database user.
3. Whitelist deployment IPs.
4. Set MONGO_URI in backend service.

## Notes

- Do not hardcode API keys in source code.
- Use environment variables in deployment dashboards.
- Uploaded files are stored in Cloudinary and returned as secure URLs.

## Cloudinary Setup (Free)

1. Create a free account at cloudinary.com.
2. Open your Cloudinary Dashboard.
3. Copy these values from the dashboard:
   - Cloud name -> CLOUDINARY_CLOUD_NAME
   - API Key -> CLOUDINARY_API_KEY
   - API Secret -> CLOUDINARY_API_SECRET
4. Add them in backend .env.
5. Optional: set CLOUDINARY_FOLDER (default: scholarnox/materials).
