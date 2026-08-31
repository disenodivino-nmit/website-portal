# Diseño Divino — Official Member Portal & Recruitment Engine

The official member management portal and recruitment pipeline application for **Diseño Divino** (The UI/UX & Product Design Club of NMIT).

---

## 🚀 Quick Start for Collaborators

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+ 
- [npm](https://www.npmjs.com/) v9+

### 2. Clone the Repository
```bash
git clone https://github.com/disenodivino-nmit/website-portal.git
cd website-portal
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Environment Variables
Copy the template configuration to your local environment file:
```bash
# On Windows PowerShell
Copy-Item .env.example .env.local

# On Linux / macOS / Bash
cp .env.example .env.local
```

### 5. Run the Local Development Server
```bash
npm run dev
```
The portal will be available at `http://localhost:3000` (or `http://localhost:5173`).

---

## 🛠️ Scripts

- `npm run dev` — Start the local Vite development server.
- `npm run build` — Compile and bundle for production in `./dist`.
- `npm run preview` — Locally preview the production build bundle.

---

## 📂 Architecture Overview

```text
src/
├── components/
│   ├── guards/          # Route protection (AuthGuard, GuestGuard, RoleGuard)
│   ├── layout/          # PortalLayout, Sidebar, Navigation
│   └── ui/              # Buttons, Inputs, Modals, Badges, Spinners
├── config/
│   ├── constants.js     # Roles (president, domain_head, member) & domains
│   └── firebase.js      # Firebase App, Auth, Firestore, Storage SDK singleton
├── hooks/
│   └── useAuth.jsx      # Authentication & RBAC context provider
├── pages/
│   ├── auth/            # Login, ForgotPassword, ResetPassword, ChangePassword
│   ├── portal/          # Dashboard, Requests, Members, Todos, Events, Notifications, Profile
│   └── public/          # Standalone public recruitment form (/apply)
├── services/            # Firestore CRUD & Auth business logic
├── App.jsx              # Application router & route hierarchy
└── main.jsx             # React DOM entrypoint & Tailwind imports
```

---

## 🔐 Security & Production Notes

- **Never commit `.env.local` or service account keys.**
- Security rules are defined in `firestore.rules`.
- Production deployment is hosted on **Vercel** with single-page app rewrite support (`vercel.json`).
