# Sandy - Online Assessment & Examination Platform

Sandy is a modern, comprehensive full-stack web application designed for managing and conducting online assessments. It provides distinct interfaces for different user roles (such as Administrators and Students) effectively bridging the gap between exam management and test-taking experiences, backed by a fast, RESTful API.

## 🚀 Key Features

* **Role-Based Access Control:** Distinct views and features tailored for Administrators/Teachers and Students, secured via JWT authentication.
* **Administrator/Teacher Dashboard:**
  * Track global KPIs (Total Exams, Active Students, Average Scores, Pass Rates).
  * Visualize performance trends with interactive charts.
  * Activity feeds and recent exam overviews.
  * **Exam Builder & Management:** Intuitive interfaces to create, configure, and manage exams with dynamic question sets.
  * Access comprehensive reports, analytics, and score distributions.
* **Student Dashboard:**
  * Real-time tracking of personal KPIs (Exams Taken, Average Score, Upcoming Exams, Class Rank).
  * Seamless interface to browse upcoming exams and view detailed results with answer reviews.
  * Interactive and distraction-free exam-taking interface.
* **Full-Stack Integration:** Complete data persistence using an SQLite database with instant grading and result calculation upon submission.

## 🛠️ Technology Stack

This project is built using a modern full-stack ecosystem, prioritizing performance, type safety, and a highly polished user experience.

### Backend Core
* **[Node.js](https://nodejs.org/) & [Express](https://expressjs.com/):** Scalable and robust API server.
* **[better-sqlite3](https://github.com/WiseLibs/better-sqlite3):** High-performance synchronous SQLite API for fast local database management.
* **Authentication:** JSON Web Tokens (JWT) for stateless sessions and `bcryptjs` for secure password hashing.
* **CORS & Environment:** Configured to securely handle cross-origin requests from the React frontend, using `.env` for secrets.

### Frontend Core
* **[React 18](https://react.dev/):** The core library for building user interfaces.
* **[TypeScript](https://www.typescriptlang.org/):** Adds static typing with advanced type checking.
* **[Vite](https://vitejs.dev/):** Blazing fast frontend build tool and development server configured to proxy API requests.
* **[React Router DOM v6](https://reactrouter.com/):** For declarative routing and navigation.

### State Management & Data Fetching
* **[TanStack React Query v5](https://tanstack.com/query/latest):** Powerful asynchronous state management, server-state synchronization with the Express backend, and caching.

### UI & Styling
* **[Tailwind CSS](https://tailwindcss.com/):** Utility-first CSS framework for rapid and responsive UI development.
* **[Shadcn UI](https://ui.shadcn.com/) / [Radix UI](https://www.radix-ui.com/):** Highly customizable and accessible unstyled, primitive components.
* **[Lucide React](https://lucide.dev/):** Beautiful and consistent iconography.
* **[Recharts](https://recharts.org/):** Composable charting library built on React components for KPI and data visualization.

## 📂 Project Structure

```text
sandy/
├── back/                          # The Express.js backend API
│   ├── src/
│   │   ├── db.js                  # SQLite database initialization and schema setup
│   │   ├── middleware/            # JWT authentication and Role-Guard middleware
│   │   ├── routes/                # modular API routes (auth, admin, student, exams, results)
│   │   ├── seed.js                # Database seeding script
│   │   └── server.js              # Entry point for the Express server
│   ├── tests/                     # Backend API tests
│   ├── .env                       # Environment variables (PORT, JWT_SECRET, DB_PATH)
│   └── package.json               # Backend dependencies (express, jsonwebtoken, etc.)
│
└── front/                         # The React SPA frontend workspace
    ├── src/
    │   ├── components/            # Reusable UI components (layout, dashboard overlays, shadcn)
    │   ├── hooks/                 # Custom React Hooks
    │   ├── lib/                   # Utility functions, API types, the Auth Context, and API fetch wrapper
    │   ├── pages/                 # Route components (DashboardPage, ExamBuilderPage, ResultsPage, etc.)
    │   ├── test/                  # Unit and integration tests
    │   ├── App.tsx                # Main Application component and Routing definitions
    │   ├── main.tsx               # Entry point of the React application
    │   └── index.css              # Global styles and Tailwind imports
    ├── public/                    # Static assets
    ├── package.json               # Project dependencies and script configurations
    ├── vite.config.ts             # Vite bundler configuration (includes backend /api proxy)
    └── tailwind.config.ts         # Tailwind theme and plugin settings
```

## 💻 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (version 18+ recommended) installed on your system. 

### Setting up the Backend

1. Navigate to the backend directory:
   ```bash
   cd back
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. A `.env` file should exist with minimal settings:
   ```env
   PORT=3001
   JWT_SECRET=super_secret_jwt_key_for_sandy
   DB_PATH=sandy.db
   ```

4. Initialize and seed the database with structured demo users and precisely 5 exams of mockup data:
   ```bash
   npm run reset-users
   npm run seed-mock
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```
   *The server will run at http://localhost:3001.*

### Setting up the Frontend

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd front
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The application will launch typically at http://localhost:8080 and will automatically proxy `/api` requests to the local Express backend on port `3001`.*

### User Roles for Testing
Since you have seeded the database, you can use the following default credentials to securely test the platform. A full transcript of 30 generated students is stored in `back/credentials.txt`.

* **Admin Role:**
  * Email: `admin1@examflow.com`
  * Password: `pass1234`

* **Staff Role:**
  * Email: `staff1@examflow.com`
  * Password: `pass1234`

* **Student Role:**
  * Email: `student1@examflow.com` (to `student30@examflow.com`)
  * Password: `pass1234`

## 🧪 QA & System Validation

The system has undergone comprehensive end-to-end testing mimicking real-world behaviors to ensure demo-readiness:

* **Authentication Validation:** Verified JWT creation, local storage persistence, and secure password hashing (`bcryptjs`). The system securely requires explicit database accounts and does NOT fall back to dummy credentials.
* **Role-Based Guards Secure:** Backend routes heavily enforce role-based access. A student token cannot create exams or view global dashboards.
* **Exam Submission Guardrails:** Critical logic is validated. The system correctly identifies previous attempts, preventing duplicate submissions, and accurately parses multiple-choice inputs to evaluate scores and calculate pass rates entirely through SQLite transactions.
* **Responsive State Management:** React Query ensures loading/saving indicators appear natively, and data refetches happen automatically when mutating (e.g., publishing an exam instantly updates the list).
* **Strict Empty States:** All frontend views guarantee graceful handling of empty databases strictly natively, rendering '0 exams' or 'No students found', entirely stripped of hardcoded array mocked objects, ensuring robust, predictable production-ready performance.

## 🤝 Contributing
Contributions are welcome! Start by cloning the repository, creating a feature branch, and submitting a pull request for review. Please ensure any new code passes all existing linting and testing checks before submitting.
