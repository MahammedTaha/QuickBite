# 🍕 QuickBite — Premium Food Delivery & "Vibe Coding" Project

QuickBite is a high-fidelity, full-stack food delivery application built with a focus on modern UI/UX (Vibe Coding), real-time interactivity, and AI-driven recommendations. It features a seamless transition from a dashboard hub to a specialized gourmet food experience.

![QuickBite Banner](https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1200)

## ✨ Features

- **🎨 High-End Vibe Coding**: Crafted with Tailwind CSS and Framer-like animations for a "premium" digital feel.
- **🤖 BiteBot AI (Gemini 3)**: A smart, witty food assistant that understands cravings and suggests specific dishes from the active database.
- **💳 Multi-Method Payments**: Authentic integration for Apple Pay, UPI (GPay/PhonePe), Net Banking, and Credit/Debit cards.
- **🔐 Secure Persistence**: Full user authentication system with hashed passwords (PBKDF2) and normalized data.
- **📊 Live Tracking**: Real-time order status simulations with progress rings and state persistence.
- **📦 Persistent History**: Orders are saved to a MySQL database and retrieved across sessions.
- **🚀 Unified Dashboard**: A "Hub" architecture that supports multiple services (Food, Stationary, etc.).

## 🛠️ Tech Stack

- **Frontend**: React 19, Tailwind CSS, Lucide-like SVG Icons.
- **Backend**: Node.js, Express.
- **Database**: MySQL (optimized for relational integrity).
- **AI**: Google Gemini API (`@google/genai`).
- **Security**: Crypto-based password hashing, PCI-compliant payment UI simulation.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js installed.
- MySQL instance running.

### 2. Environment Variables
Create a `.env` file in the root directory:
```env
API_KEY=your_google_gemini_api_key
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=quickbite_db
PORT=3000
```

### 3. Installation
```bash
# Install dependencies
npm install

# Start the backend server
node server.js

# Start the frontend (assuming standard dev server setup)
npm run dev
```

## 📂 Project Structure
- `/components`: Reusable UI modules (Header, Overlays, AIChat).
- `/services`: API and AI service integrations.
- `server.js`: Secure Express backend and MySQL initialization.
- `App.tsx`: Central state orchestration.

## 🌟 Vibe Coding Principles
This project was built using the "Vibe Coding" philosophy:
1. **Motion First**: Every overlay and button has a physical weight and transition.
2. **Contextual AI**: The AI isn't a bolt-on; it knows exactly what the restaurants are serving.
3. **Frictionless Flow**: From login to "Confirm & Pay" in under 3 clicks.

---
*Created with ❤️ for the Vibe Coding community.*
