# AnyWork - Frontend

![AnyWork Banner](https://img.shields.io/badge/AnyWork-Job%20Portal-blue)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC)
![License](https://img.shields.io/badge/License-MIT-green)

> A modern job portal frontend connecting job seekers with employers through an intuitive, responsive interface.

## 📋 Overview

AnyWork is a full-featured job portal frontend built with Next.js 16 (App Router) and TypeScript. It provides separate dashboards for job seekers and employers with real-time notifications, job applications, and profile management.

**Live Demo:** [https://anywork-frontend-pi.vercel.app](https://anywork-frontend-pi.vercel.app)

## ✨ Features

### 🎯 For Job Seekers
- **Advanced Job Search** - Filter by role, location, salary, and experience
- **One-Click Applications** - Apply with saved profiles and resumes
- **Application Tracking** - Real-time status updates
- **Profile Management** - Complete profile with skills and experience
- **Saved Jobs** - Bookmark opportunities for later

### 🏢 For Employers
- **Job Posting** - Create and manage job listings
- **Candidate Pipeline** - Review and manage applications
- **Company Profile** - Showcase company information
- **Analytics Dashboard** - Track job performance metrics
- **Team Collaboration** - Add team members with roles

### 🛠 Platform Features
- **Cookie Authentication** - Secure httpOnly cookie sessions with automatic session restore
- **Responsive Design** - Mobile-first approach
- **Real-time Notifications** - Instant updates for applications

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- Backend API running (Django REST Framework)
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/jubriltayo/anywork-frontend.git
cd anywork-frontend
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. **Configure environment**
```bash
cp .env.example .env.local
```
Edit `.env.local` with your settings:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

4. **Start development server**
```bash
npm run dev
```

5. **Open [http://localhost:3000](http://localhost:3000)** in your browser

## 📁 Project Structure

```
app/                    # Next.js App Router pages
├── (auth)/            # Authentication pages
├── dashboard/         # Protected role-aware dashboard routes
├── jobs/              # Job listings and details
└── notifications/     # Notifications center

components/           # React components
├── auth/            # Authentication components
├── employer/        # Employer-specific components
├── job-seeker/      # Job seeker components
├── layout/          # Layout components
├── notifications/   # Notification components
├── shared/          # Shared UI components
└── ui/              # shadcn/ui components

lib/                 # Core utilities
├── contexts/        # React contexts (Auth, Notifications)
├── hooks/           # Custom React hooks
├── services/        # API service classes
├── types/           # TypeScript definitions
└── utils/           # Utility functions
```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Yes | API base URL | `http://localhost:8000/api` locally; `/api` in production |
| `NEXT_PUBLIC_APP_URL` | No | Frontend app URL | `http://localhost:3000` |

Local development uses `http://localhost:8000/api`. Production on Vercel must use `/api`, which the rewrite in `next.config.ts` proxies to `https://anywork.onrender.com/api/:path*` so the `access_token` cookie stays first-party.

`NEXT_PUBLIC_API_URL` is inlined into the client bundle at build time. After changing it in Vercel, trigger a new deployment (redeploy/rebuild); changing the variable alone does not update the existing build.

### Backend Integration

This frontend is designed to work with the [AnyWork Backend](https://github.com/jubriltayo/anywork) which provides:

- User authentication (httpOnly cookie sessions)
- Job and application management
- Notification system
- File upload handling

Ensure your backend is running. In production, API requests go through the same-origin `/api/*` rewrite, so the browser treats the auth cookie as first-party.

## 🎨 Design System

The project uses a consistent design system built with:

- **Tailwind CSS** for utility-first styling
- **shadcn/ui** for accessible component primitives
- **Lucide React** for icons
- **CSS Variables** for theming

## 📱 Pages & Routing

### Public Routes
- `/` - Landing page
- `/jobs` - Job listings with filters
- `/jobs/[id]` - Job details
- `/login` - User login
- `/register` - User registration

### Protected Routes (Authentication Required)

Role is resolved from the session (`GET /auth/me/`), not the URL.

#### Shared Dashboard Routes
- `/dashboard` - Role-aware overview
- `/dashboard/profile` - Profile management (seeker) or company profile (employer)
- `/dashboard/applications` - Applications (seeker) or applicants (employer)
- `/notifications` - Notification center

#### Employer-Only Dashboard Routes
- `/dashboard/jobs` - Job postings
- `/dashboard/jobs/new` - Post a job
- `/dashboard/jobs/[id]` - Edit a job
- `/dashboard/analytics` - Performance metrics

## 🔐 Authentication

The app uses httpOnly cookie-based authentication:

1. `POST /auth/login/`, `POST /auth/register/`, and `GET /auth/me/` return `{ status, message, data: { user } }`, and the backend sets the `access_token` cookie with `HttpOnly`.
2. Every API request is sent with `credentials: "include"`; tokens are never read from or written to `localStorage`.
3. On app load, `GET /auth/me/` restores the signed-in user. A `401` signs the user out; other failures show a friendly message.
4. Registration signs the user in automatically and redirects to `/dashboard`.
5. Logout calls `POST /auth/logout/`, clears client auth state, and redirects to `/login`.
6. Any other `401` clears auth state and redirects to `/login` without looping on `/auth/me/` or `/auth/login/`.
7. Protected routes wait for auth loading to finish before redirecting, avoiding a login-page flash.
8. Leftover legacy `accessToken`, `refreshToken`, and `user` keys are removed from browser storage on app load.

In production, requests go to the same-origin `/api/*` path and are rewritten to the backend by `next.config.ts`, so the cookie is first-party and works with private browsing/Safari cookie policies.

## 📡 API Integration

### Available Services
- `AuthService` - Authentication and user management
- `JobService` - Job CRUD operations
- `ApplicationService` - Application management
- `EmployerService` - Employer-specific operations
- `NotificationService` - Notification handling

## 🧪 Testing

### Run Tests
```bash
# Unit tests
npm test

# Development with hot reload
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub/GitLab
2. Import project in Vercel dashboard
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL=/api`
4. Deploy automatically on push

The `/api/:path*` rewrite in `next.config.ts` forwards API requests to `https://anywork.onrender.com/api/:path*`. Because `NEXT_PUBLIC_API_URL` is baked into the build, setting or changing it requires a fresh deployment (redeploy/rebuild).

### Docker Deployment

```bash
# Build image
docker build -t anywork-frontend .

# Run container
docker run -p 3000:3000 anywork-frontend
```

### Manual Deployment

```bash
# Build application
npm run build

# Start production server
npm start
```

## 📈 Performance

The application is optimized for performance:

- **Code Splitting**: Automatic route-based code splitting
- **Image Optimization**: Next.js Image component with lazy loading
- **Bundle Optimization**: Tree-shaking and minification
- **Caching**: API response caching strategies