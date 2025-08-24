# Asset Management - Full Stack Starter (Flask + React)

## Backend (Flask)
### Run
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
By default it runs on http://localhost:5001

## Frontend (React + Vite)
### Run
```bash
cd frontend
npm install
npm run dev
```
The app assumes the backend API base is `http://localhost:5001` (configurable in `src/api.js`).

## Features
- Asset CRUD (create, list with search, update, delete)
- SQLite persistence
- Simple, clean React UI
