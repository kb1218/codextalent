# Talent-IQ

A full-stack student assessment application with:

- React frontend using Vite
- Node.js + Express backend
- MongoDB database with Mongoose
- JWT-based custom authentication
- Role-based access for Student, Faculty, and HOD

## Features

- Landing page with login and registration
- Faculty assessment workflow with popup-based scoring
- Separate statistics and AI summary views in the sidebar
- Updated assessment parameters for academics, leadership, critical thinking, team work, problem solving, technical skills, and communication skills
- HOD management for faculty and student accounts
- Formal printable certificate for students

## Project Structure

- `client/` React frontend
- `server/` Express API and MongoDB models

## Run locally

1. Start MongoDB locally.
2. Install dependencies:
   - `npm.cmd install --workspaces`
3. Start the backend:
   - `npm.cmd --prefix server run dev`
4. Start the frontend:
   - `npm.cmd --prefix client run dev`
5. Open the frontend URL shown by Vite, usually `http://localhost:5173`.

## Notes

- Backend environment values are in `server/.env`
- Frontend API URL is in `client/.env`



