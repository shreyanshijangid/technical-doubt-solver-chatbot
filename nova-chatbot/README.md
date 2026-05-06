# NOVA - Antigravity AI Technical Mentor

NOVA is an AI-powered technical mentor chatbot designed to help students with coding doubts, DSA, core CS subjects, and Math. Built with a high-tech "Iron Man HUD" sci-fi aesthetic.

## Tech Stack
- **Frontend**: React.js, Vite, CSS Modules
- **Backend**: Node.js, Express.js
- **AI**: Antigravity AI (streaming SSE)
- **Markdown**: `react-markdown` + `react-syntax-highlighter`

## Project Structure
- `/client` - React frontend
- `/server` - Node.js Express backend

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the `.env.example` file to `.env` and configure your Antigravity API key:
   ```bash
   cp .env.example .env
   # Edit .env and set ANTIGRAVITY_API_KEY
   ```
4. Start the backend server:
   ```bash
   npm start
   # or `npm run dev` for watch mode
   ```
   The server will run on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The client will run on `http://localhost:5173`.

## Features
- **Streaming Responses**: Real-time message streaming from the AI.
- **Syntax Highlighting**: Code blocks are automatically highlighted with a copy button.
- **Subject Filtering**: Specify your doubt category (DSA, Math, Debugging, etc.)
- **Sci-Fi Aesthetic**: Custom UI with scanlines, glowing elements, and HUD styling.

## Design
- **Colors**: Deep space black-navy `#020d1a`, Electric Cyan `#00ffc8`, Arc-reactor blue `#00aaff`
- **Fonts**: Orbitron (Headings), Rajdhani (Body), Share Tech Mono (Code)
