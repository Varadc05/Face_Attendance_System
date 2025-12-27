# Face Attendance System

A classroom attendance system using browser-based face recognition.

## Features

- Face detection and recognition using face-api.js
- Student registration with photo capture
- Automatic attendance marking via face scan
- Attendance reports and statistics

## Technologies

- React + TypeScript
- Vite
- Tailwind CSS
- Supabase (Database & Storage)
- face-api.js

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Environment Variables

Create a `.env` file with:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```
