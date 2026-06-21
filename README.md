# ApexCRM Enterprise System

ApexCRM is a modern full-stack Enterprise Customer Relationship Management (CRM) platform designed for SaaS, tracking leads, managing accounts, closing sales pipelines via Kanban boards, logging activity timelines, and generating downloadable CSV/PDF reports.

---

## 🚀 Quick Start Guide (Local Setup)

### 1. Prerequisites
- **Node.js**: Version 18.x or later installed
- **MongoDB**: A running local instance (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string.

---

### 2. Backend Setup

1. Open your terminal, change directories to the `backend` folder, and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Configure environment variables in `backend/.env`. A default `.env` is automatically created with the following values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/crm_enterprise
   JWT_SECRET=supersecretjwtkeyforlocalcrmdevelopment123!
   NODE_ENV=development
   ```

3. Populate the database with sample mock leads, deals, customers, activities, and representative assignments:
   ```bash
   npm run seed
   ```

4. Launch the Express.js API server in development mode:
   ```bash
   npm run dev
   ```
   *(The server will start running on http://localhost:5000)*

---

### 3. Frontend Setup

1. Open a new terminal window, change directories to the `frontend` folder, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Start the Vite React client dev server:
   ```bash
   npm run dev
   ```
   *(The client will run on http://localhost:3000, and automatically proxies API requests to port 5000)*

---

## 🔑 Default Mock Login Credentials

Use the following pre-seeded credentials to explore the Role-Based Access Controls (RBAC) of ApexCRM:

| Role | Username / Email | Password | Allowed Access Views |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@crm.com` | `password123` | All Views, User Control Panel, Audit Logs, Settings |
| **Sales Manager** | `manager@crm.com` | `password123` | Dashboard, Leads, Customers, Pipeline, Reports |
| **Sales Executive** | `alex@crm.com` | `password123` | Scoped Dashboard, Leads, Customers, Tasks, Emails |
| **Sales Executive** | `sarah@crm.com` | `password123` | Scoped Dashboard, Leads, Customers, Tasks, Emails |

---

## 📁 Repository Structure

```tree
CRM MANAGEMENT SYSTEM/
├── backend/
│   ├── config/
│   │   ├── db.js                 # MongoDB Mongoose connection
│   │   └── crmSettings.json      # Sync settings database file
│   ├── controllers/              # REST request handler logic
│   │   ├── authController.js
│   │   ├── leadController.js
│   │   └── ...
│   ├── middleware/               # Auth, roles, error handlers
│   ├── models/                   # Mongoose Database schemas
│   ├── routes/                   # API endpoint prefixes
│   ├── scripts/
│   │   └── seed.js               # Mock data population script
│   ├── server.js                 # Entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/              # Auth, Theme, Toast notifications state
    │   ├── components/
    │   │   ├── layout/           # Sidebar, Navbar header grids
    │   │   ├── common/           # Protected routes, Modals, Loaders
    │   │   └── kanban/           # HTML5 Drag and drop boards
    │   ├── pages/                # Views (Dashboard, Leads, Pipeline, Settings)
    │   ├── utils/
    │   │   └── api.js            # Axios client with interceptors
    │   ├── App.jsx               # Client routes configuration
    │   └── main.jsx              # DOM mounting point
    ├── index.html
    └── package.json
```

---

## ☁️ Deployment Instructions

### 1. MongoDB Atlas Setup
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a shared database cluster and whitelist network IP addresses.
3. Click "Connect" and copy the application connection string:
   `mongodb+srv://<username>:<password>@cluster0.mongodb.net/crm_prod?retryWrites=true&w=majority`

### 2. Backend Deployment on Render
1. Register/Sign in on [Render](https://render.com).
2. Select **New** -> **Web Service** and connect your GitHub repository.
3. Set the following parameters:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Add the environment variables:
   - `MONGODB_URI`: *Your MongoDB Atlas Connection String*
   - `JWT_SECRET`: *A secure random string*
   - `NODE_ENV`: `production`
   - `PORT`: `5000`

### 3. Frontend Deployment on Vercel
1. Register/Sign in on [Vercel](https://vercel.com).
2. Select **Add New** -> **Project** and import your Git repo.
3. In configure settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `vite build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. Deploy the app.
