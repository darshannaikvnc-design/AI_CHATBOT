# 🌿 EcoPastel AI - Personal Carbon & Sustainability Auditor

EcoPastel AI is a stunning, modern, full-stack sustainability web application built with a curated pastel glassmorphism aesthetic. Powered by **Node.js/Express** on the backend and **Vite/React.js** on the frontend, it integrates with **Groq's Ultra-Fast SDK** using `llama-3.3-70b-versatile` for immediate, lightning-fast response generations.

This project is meticulously designed to serve as an advanced, out-of-the-box **College Mini-Project** or presentation model, featuring user authentication, multiple concurrent audit sessions, PDF utility bill parsing for carbon footprint calculation, sustainability report export, and a premium chief auditor dashboard with custom charts.

---

## 📸 Key Features & Presentation Wow-Factors

1. **Dreamy Pastel Sustainability UI**: High-fidelity modern web design utilizing smooth backdrop blur shadows, curated green/success variables (`#C7F9CC` primary), floating bubble animations, and standard-compliant dark mode.
2. **Dual-Mode AI Engine (Offline Demo Fallback)**: In case a live `GROQ_API_KEY` is not configured, the backend automatically falls back to an environmental audit mock simulator (complete with carbon formulas, comparison tables, and household advice) guaranteeing a **100% stable viva presentation** in any network scenario.
3. **Utility Bill Q&A & Carbon Auditing (RAG-lite)**: Upload electricity, water, or gas bill PDF files. The server extracts their textual contents in-memory, parses kilowatt-hours (kWh) or consumption parameters, and calculates estimated carbon footprint scores.
4. **JWT Security Gate**: Full bcryptjs hashing for passwords and secure JWT authorization blocks.
5. **Report Export to PDF**: Renders energy logs into a clean, multi-page "Sustainability Audit Report" PDF using `jsPDF` for local record keeping.
6. **Chief Auditor Control Center**: A dedicated screen accessible only to administrative accounts. It showcases platform usage aggregates (advocates, sessions, bill uploads), registers system audit events, and plots beautiful canvas charts built completely from scratch using SVG parameters (Tailwind/Chart.js free!).

---

## 📂 Project Structure

```text
project/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx    # Metrics and charts overlay
│   │   │   ├── ChatWindow.jsx        # Messages feed and input bar
│   │   │   ├── LoadingIndicator.jsx  # Pulsing bot typing bubbles
│   │   │   ├── MessageItem.jsx       # Markdown and code syntax parser
│   │   │   └── Sidebar.jsx           # Chat list & PDF attachment panel
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx          # Login/Register sliding sheets
│   │   │   └── ChatPage.jsx          # Dual-pane chat workspace
│   │   ├── hooks/
│   │   │   ├── useAuth.js            # AuthContext and token synced states
│   │   │   └── useChat.js            # Room context and PDF upload events
│   │   ├── services/
│   │   │   └── api.js                # Fetch client & API CRUD hooks
│   │   ├── App.jsx                   # Central page toggler and dark theme
│   │   ├── index.css                 # Variables, animations, glassmorphism
│   │   └── main.jsx                  # Virtual DOM node mounter
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── data/            # Local JSON database storage files
│   ├── routes/
│   │   ├── auth.js      # Signup, login, profile endpoints
│   │   ├── chat.js      # Message queries and LLM invocations
│   │   ├── rooms.js     # Room CRUD actions
│   │   ├── pdf.js       # File uploads and listings
│   │   └── admin.js     # Stats aggregator
│   ├── middleware/
│   │   ├── auth.js      # JWT token checkers
│   │   └── rateLimit.js # Strict API protections
│   ├── services/
│   │   ├── db.js        # Bulletproof, cross-platform file-based db
│   │   ├── groq.js      # Groq live SDK & mock response simulator
│   │   └── pdfParser.js # pdf-parse text extraction engine
│   ├── uploads/         # Fallback directory
│   ├── .env.example     # Environment template
│   ├── .env             # Default configuration (Ready-to-use)
│   ├── server.js        # Central Express server configuration
│   └── package.json
│
└── README.md
```

---

## ⚡ Quick Start Setup

### Step 1: Install Node.js
Ensure Node.js (v18 or higher) is installed on your computer. Download from: [https://nodejs.org/](https://nodejs.org/)

### Step 2: Configure Backend
Open your terminal inside the `backend` folder and run:
```bash
cd backend
npm install
```

Configure your **Groq API Key**:
1. Open the `backend/.env` file.
2. Put your Groq API key in the placeholder:
   ```env
   GROQ_API_KEY=gsk_your_live_groq_key_here
   ```
*(Note: If left blank, PastelChat AI will smoothly run in Offline Demo Mode!)*

Start the backend API server:
```bash
npm start
```
The server will boot on [http://localhost:5000](http://localhost:5000).

### Step 3: Configure Frontend
Open a new terminal window inside the `frontend` folder and run:
```bash
cd frontend
npm install
npm run dev
```
The client will start up on [http://localhost:3000](http://localhost:3000).

---

## 🏫 Tips for College Presentations & Viva

* **Database Highlight**: Explain that the project uses a custom, zero-dependency **file-based JSON database engine (`JsonDB`)** built on native Node file systems. Mention that this keeps the project incredibly portable, requiring zero database installation steps (like MongoDB/PostgreSQL) and ensuring instant deployment during presentations.
* **Security & Auth**: Point out that passwords are encrypted using `bcryptjs` with standard 10 salt rounds and requests are authenticated using **JWT (JSON Web Tokens)** containing short lifetimes, matching modern production guidelines.
* **Rate Limiting**: Showcase the `express-rate-limit` middleware, showing that you have secured the AI completions and auth endpoints from brute force and DoS attacks.
* **SVG Graph Engine**: Highlight that the Admin charts are custom SVG graphics computed directly from React state instead of loading massive libraries. This showcases advanced mathematical calculations and DOM manipulation.
* **Admin Promotion**: Remember, the **first** account you register on the login screen automatically gets promoted to **Administrator** status. Any subsequent accounts created will register as student/standard users.
