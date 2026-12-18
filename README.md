# NESTORA — Property Management System

NESTORA is a property management application designed to simplify property discovery and management. It consists of a React Native mobile application, a RESTful backend API, and a Supabase database.

## Features

### Mobile Application
- Browse available property listings.
- View property titles, descriptions, prices, locations, and images.
- Search properties by title or location.
- Filter properties by category.
- Loading, error, and empty states.
- Luxury editorial user interface.

### Backend API
- RESTful API for property management.
- Create, retrieve, update, and delete properties.
- User registration and login.
- Authentication using Supabase Auth.
- Protected property management endpoints.
- Owner-based authorization.
- Input validation using Zod.
- Interactive API documentation using Swagger.

### Database
- Supabase integration.
- PostgreSQL database.
- User profiles and property records.
- Row Level Security (RLS).

## Technology Stack

| Component | Technology |
|---|---|
| Mobile Application | React Native, Expo, TypeScript |
| Backend | Node.js, Express.js, TypeScript |
| Database | Supabase, PostgreSQL |
| Authentication | Supabase Auth |
| Validation | Zod |
| API Documentation | Swagger / OpenAPI |
| Version Control | Git, GitHub |

## Project Structure

```text
NESTORA/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/
│   ├── App.tsx
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Expo Go
- Supabase project

### 1. Clone the Repository

```bash
git clone https://github.com/zavirah/NESTORA.git
cd NESTORA
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory with your Supabase project configuration:

```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Start the development server:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. API Documentation

With the backend running, access the interactive Swagger documentation at:

`http://localhost:5000/api-docs`

### 4. Mobile Application Setup

Open another terminal and navigate to the mobile directory:

```bash
cd mobile
npm install
```

Update the API base URL in `App.tsx` to point to the computer's local network IP address:

```typescript
const API_BASE_URL = "http://YOUR_COMPUTER_IP:5000";
```

Ensure the computer and mobile device are connected to the same Wi-Fi network.

Start Expo:

```bash
npx expo start
```

Scan the QR code using Expo Go.

## API Endpoints

Base URL: `http://localhost:5000`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |
| GET | `/api/auth/me` | Retrieve authenticated user details |

### Properties

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/properties` | Retrieve available properties |
| GET | `/api/properties/:id` | Retrieve a specific property |
| POST | `/api/properties` | Create a property |
| PATCH | `/api/properties/:id` | Update a property |
| DELETE | `/api/properties/:id` | Delete a property |

Property creation, updating, and deletion require authentication and appropriate ownership permissions.

## Security

- Environment variables protect sensitive configuration.
- Supabase Auth handles user authentication.
- Protected routes require valid access tokens.
- Zod validates incoming request data.
- Row Level Security controls database access.

## Type Checking

Backend:

```bash
npm run typecheck
```

Mobile:

```bash
npx tsc --noEmit
```

## Project Information

**Project Name:** NESTORA — Property Management System  
**Assessment:** Full-Stack Developer Intern  
**GitHub Repository:** https://github.com/zavirah/NESTORA