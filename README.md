# ClientFlow

A full-stack client, project, and task management application.

ClientFlow is a web application designed to help freelancers and small agencies organize their clients, manage projects, track tasks, and monitor their work through a centralized dashboard.

The application uses a Next.js frontend with TypeScript, an Express.js REST API with TypeScript, and PostgreSQL for data storage through Prisma ORM.

## 🚀 Live Demo

**ClientFlow is live and deployed!**

Try the application:

**Live Application:** https://client-flow-pearl.vercel.app

### Demo Account

You can explore ClientFlow using the following public demo credentials:

| Field | Value |
|---|---|
| Email | demo@clientflow.app |
| Password | 12345678 |

The demo account includes realistic sample data:

- 10 clients
- 20 projects
- 60 tasks

You can explore the application's client management, project management, task tracking, and dashboard functionality without creating your own account.

**Note:** This is a shared public demo account. Its data may be modified or deleted by other visitors.

---

## Screenshots

### Dashboard

![ClientFlow Dashboard](screenshots/dashboard.png)

### Clients

![ClientFlow Clients](screenshots/clients.png)

### Projects

![ClientFlow Projects](screenshots/projects.png)

### Tasks

![ClientFlow Tasks](screenshots/tasks.png)

### Profile

![ClientFlow Profile](screenshots/profile.png)

---

## Features

### Authentication and Security

- User registration and login using either email or username.
- Forgot and reset password flow via email using Resend.
- Password hashing with bcryptjs.
- JWT-based authentication.
- Protected frontend routes.
- Backend authentication middleware.
- User-specific data access and authorization checks.
- Automatic logout after 10 minutes of inactivity.
- Environment variables for sensitive configuration.

### Dashboard

- Centralized dashboard for navigating the application.
- Access to client, project, task, and profile pages.

### Client Management

- Create clients.
- View client information.
- Update client details.
- Delete clients.

### Project Management

- Create projects associated with clients.
- View project information.
- Update project details and status.
- Delete projects.

### Task Management

- Create tasks associated with projects.
- View task information.
- Update task details and status.
- Delete tasks.

### User Profile

- View the authenticated user's profile.
- Update supported profile information, including username and password.
- Permanently delete the user account from the profile Danger Zone with password confirmation.
- Clear the stored JWT token and redirect to `/register` after account deletion.

### Data Relationships

ClientFlow uses a hierarchical data structure:

```text
User
 └── Clients
      └── Projects
           └── Tasks
```

Each client belongs to a user, each project belongs to a client, and each task belongs to a project.

The backend checks ownership relationships to prevent users from accessing or modifying resources belonging to other users.

Database relationships support cascading deletion. Deleting a client also deletes its dependent projects and tasks. Deleting a project also deletes its dependent tasks.

---

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Fetch API for backend communication

### Backend

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs
- Resend
- dotenv
- CORS

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm

---

## Application Architecture

ClientFlow separates the frontend, backend, and database into distinct layers.

```text
                 User
                  |
                  v
       Next.js + React Frontend
                  |
                  | HTTP requests
                  | JSON responses
                  v
           Express REST API
                  |
                  v
       Authentication Middleware
                  |
                  v
             Route Handlers
                  |
                  v
     Controllers and Business Logic
                  |
                  v
              Prisma ORM
                  |
                  v
              PostgreSQL
```

The frontend communicates with the backend through HTTP requests. The backend handles authentication, request validation, resource ownership checks, and business logic before accessing the database through Prisma.

The frontend and backend are separate applications and can be developed and deployed independently.

---

## Project Structure

The repository contains two separate applications: a Next.js frontend and an Express backend.

```text
ClientFlow/
│
├── frontend-next/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── backend-ts/
│   ├── controllers/
│   ├── lib/
│   ├── middleware/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── routes/
│   ├── server.ts
│   ├── prisma7.config.ts
│   ├── package.json
│   └── .gitignore
│
├── screenshots/
│   ├── dashboard.png
│   ├── clients.png
│   ├── projects.png
│   ├── tasks.png
│   └── profile.png
│
├── .gitignore
└── README.md
```

---

## API Overview

The backend exposes REST API endpoints for authentication, password reset, user profiles, clients, projects, tasks, and health checks.

| Resource | Endpoint | Purpose |
|---|---|---|
| Health | `GET /api/health` | Check backend availability |
| Authentication | `POST /api/auth/register` | Register a user |
| Authentication | `POST /api/auth/login` | Authenticate a user by email or username |
| Authentication | `POST /api/auth/forgot-password` | Request a password reset link via email |
| Authentication | `POST /api/auth/reset-password` | Reset password using a valid reset token |
| Users | `GET /api/users/me` | Retrieve the authenticated user's profile |
| Users | `PUT /api/users/me` | Update supported profile information |
| Users | `DELETE /api/users/me` | Permanently delete the authenticated user's account |
| Clients | `/api/clients` | Manage client records |
| Projects | `/api/projects` | Manage project records |
| Tasks | `/api/tasks` | Manage task records |

The client, project, and task endpoints support CRUD operations according to their implemented routes.

Protected endpoints require authentication. Requests to protected resources must include a valid JWT in the authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The token is obtained through the login endpoint.

---

## Getting Started

### Prerequisites

Install the following software before running ClientFlow:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/abrham-dev/ClientFlow.git
```

Navigate into the project:

```bash
cd ClientFlow
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend-ts
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside `backend-ts/`.

Configure the required environment variables:

```env
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"

JWT_SECRET="YOUR_LONG_RANDOM_SECRET"

FRONTEND_URL="http://localhost:3000"

PORT=5000

RESEND_API_KEY="YOUR_RESEND_API_KEY"

EMAIL_FROM="YOUR_VERIFIED_SENDER_EMAIL"
```

Replace the example values with your actual configuration.

- `DATABASE_URL` connects the backend to PostgreSQL.
- `JWT_SECRET` signs authentication tokens.
- `FRONTEND_URL` specifies the allowed frontend origin for CORS.
- `PORT` specifies the backend port. The default is 5000.
- `RESEND_API_KEY` authenticates requests to Resend for sending password reset emails.
- `EMAIL_FROM` specifies the verified sender email address used for password reset emails.

Never commit your actual `.env` file or expose database credentials and authentication secrets publicly.

### 3. Configure the Database

Make sure PostgreSQL is running and the configured database exists.

Generate the Prisma Client:

```bash
npx prisma generate --config prisma7.config.ts
```

Apply existing migrations:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

Run these commands from the `backend-ts/` directory.

### 4. Start the Backend

From the `backend-ts/` directory, run:

```bash
npm run dev
```

The backend development server runs on:

```text
http://localhost:5000
```

The backend can also be built and started using:

```bash
npm run build
npm start
```

### 5. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend-next
```

Install the dependencies:

```bash
npm install
```

Create a `.env.local` file inside `frontend-next/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

This variable specifies the backend API base URL used by the Next.js frontend.

Variables prefixed with `NEXT_PUBLIC_` are exposed to browser-side code. Never put passwords, database credentials, JWT secrets, or private API keys in these variables.

### 6. Start the Frontend

From the `frontend-next/` directory, run:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The backend and frontend must both be running for the application to work correctly.

### 7. Seed Demo Data (Optional)

ClientFlow includes a Prisma seed script that creates a demo account with realistic sample data.

To populate your development database, run the following command from the `backend-ts/` directory:

```bash
npx prisma db seed
```

The seed script creates or updates the demo account and generates:

- 1 demo user
- 10 clients
- 20 projects
- 60 tasks

**Demo credentials:**

```text
Email: demo@clientflow.app
Password: 12345678
```

The seed script replaces the existing clients, projects, and tasks belonging to the demo user when executed again. It does not delete other users' records.

Use this script carefully, especially when targeting a production database.

---

## Environment Configuration

ClientFlow uses environment variables to separate configuration from application code.

| Variable | Application | Purpose |
|---|---|---|
| `DATABASE_URL` | Backend | PostgreSQL connection |
| `JWT_SECRET` | Backend | JWT signing secret |
| `FRONTEND_URL` | Backend | Allowed frontend origin |
| `PORT` | Backend | Optional server port |
| `RESEND_API_KEY` | Backend | Resend API key for password reset emails |
| `EMAIL_FROM` | Backend | Sender email address |
| `NEXT_PUBLIC_API_URL` | Frontend | Backend API base URL |

Use appropriate environment values for each environment.

For production, configure the deployed frontend origin in the backend's CORS settings and set `NEXT_PUBLIC_API_URL` to the deployed backend URL before building the frontend.

---

## Security Considerations

ClientFlow includes several security mechanisms:

- Password hashing instead of storing plaintext passwords.
- JWT-based authentication.
- Protected application routes.
- Backend authentication middleware.
- Ownership checks for user-related resources.
- Password confirmation required for permanent account deletion.
- Token removal and redirect after account deletion.
- Environment-based configuration.
- CORS configuration for frontend communication.
- Backend validation of incoming requests.

Frontend route protection is not a substitute for backend authorization. The backend must independently verify authentication and ownership for protected operations.

Production deployment should use secure environment variables, appropriate database access controls, and production-ready server configuration.

---

## Production Deployment

ClientFlow has been deployed and is accessible online.

### Deployed Application

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://client-flow-pearl.vercel.app |
| Backend | Render | https://clientflow-api-3vb8.onrender.com |
| Database | Neon PostgreSQL | Production database |

The frontend and backend are deployed separately and communicate through the configured API URL.

Production environment variables are configured through the respective deployment platforms rather than committed to the repository.

---

## Current Project Status

ClientFlow is a deployed full-stack application.

The implemented and tested functionality includes:

- Next.js frontend.
- Express REST API with TypeScript.
- PostgreSQL database integration through Prisma.
- User registration and login by email or username.
- Forgot and reset password flow via email using Resend.
- JWT authentication.
- Protected application routes.
- Client, project, and task management.
- User profile and password updates.
- Permanent account deletion with password confirmation.
- Automatic logout after inactivity.
- Cascade deletion of dependent records.
- Frontend and backend integration.
- Production deployment.
- Public demo account with sample data.

---

## Future Improvements

Potential improvements include:

- Automated backend and frontend tests.
- Improved dashboard metrics and reporting.
- Better accessibility and responsive design.
- CI/CD automation.
- Improved application documentation.

---

## Author

**Abrham**

GitHub: https://github.com/abrham-dev

---

## License

No open-source license has been specified yet. Unless a license is added to the repository, the project should not be assumed to be available for unrestricted reuse.