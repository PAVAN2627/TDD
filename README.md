# Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js/Express**, **Neon PostgreSQL**, and **React**. This project demonstrates TDD practices, clean architecture, and modern development workflows.

## 🌐 Live Demo

- **Frontend (Vercel):** https://frontend-teal-ten-60.vercel.app/
- **Backend API (Render):** https://tdd-b001.onrender.com (Health check: https://tdd-b001.onrender.com/health)

## 📋 Project Overview

EventHub India is a comprehensive ticket booking platform that allows:
- Users to register, login, and book tickets for events across India (priced in INR `₹`)
- Admins to manage events (create, update, delete, add seats)
- Search and filter events by name, venue, category, date, and price
- Booking confirmation pop-up with celebratory confirmation modal
- Responsive mobile-first UI across all pages
- Secure JWT-based authentication
- Real-time seat availability tracking

## 📸 Screenshots

### Landing Page
![Landing Page](screenshots/homepage.png)

### Events Dashboard
![Events Dashboard](screenshots/eventspage.png)

### Booking Confirmation & Celebration
![Booking Confirmation](screenshots/event%20booking%20confirmation.png)

### My Bookings
![My Bookings](screenshots/mybookings.png)

### Admin Events Management
![Admin Events List](screenshots/eventlistadmin.png)

### Admin Create Event
![Create Event](screenshots/create%20event.png)

## 🏗️ Tech Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod schemas
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Testing**: Vitest + React Testing Library

### Database
- **Provider**: Neon PostgreSQL (Serverless)
- **Features**: Connection pooling, auto-scaling, branching

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Neon PostgreSQL account (database URL)
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file:
   ```env
   DATABASE_URL="postgresql://user:password@ep-cool-cloud-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   JWT_EXPIRES_IN="7d"
   PORT=3000
   NODE_ENV=development
   ```

4. **Set up database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to Neon database
   npm run db:push

   # Seed sample Indian events and demo accounts
   npm run db:seed
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:3000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

### Demo Accounts (created by `npm run db:seed`)

- **User**: `user@eventhub.com` / `user1234`
- **Admin**: `admin@eventhub.com` / `admin1234`

You can also promote any registered user in PostgreSQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

## 📡 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx...",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  },
  "message": "Registration successful"
}
```

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Get current user info (requires authentication).

### Events Endpoints

#### GET /api/events
List upcoming events with optional filters.

**Query Parameters:**
- `name` - Filter by event name (partial match)
- `venue` - Filter by venue (partial match)
- `category` - Filter by category (CONCERT, CONFERENCE, SPORTS, THEATRE)
- `dateFrom` - Start date filter (ISO 8601)
- `dateTo` - End date filter (ISO 8601)
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 50)

#### POST /api/events (Admin only)
Create a new event.

**Request Body:**
```json
{
  "eventCode": "CONF2025",
  "name": "Tech Conference 2025",
  "venue": "Convention Center",
  "category": "CONFERENCE",
  "dateTime": "2025-06-15T10:00:00.000Z",
  "price": 299.99,
  "seatsTotal": 500
}
```

#### GET /api/events/:id
Get event details by ID.

#### PUT /api/events/:id (Admin only)
Update event details.

#### DELETE /api/events/:id (Admin only)
Delete an event (only if no confirmed bookings).

#### POST /api/events/:id/add-seats (Admin only)
Add seats to an event.

**Request Body:**
```json
{
  "seats": 50
}
```

### Bookings Endpoints

#### POST /api/events/:id/book (Authenticated)
Book tickets for an event.

**Request Body:**
```json
{
  "tickets": 2
}
```

#### GET /api/bookings/me (Authenticated)
Get logged-in user's bookings.

#### POST /api/bookings/:id/cancel (Authenticated)
Cancel a booking (only owner, only before event starts).

## 🗃️ Database Schema

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  bookings  Booking[]
}

model Event {
  id              String   @id @default(cuid())
  eventCode       String   @unique
  name            String
  venue           String
  category        Category
  dateTime        DateTime
  price           Decimal  @db.Decimal(10, 2)
  seatsTotal      Int
  seatsAvailable  Int
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  bookings        Booking[]
}

model Booking {
  id          String        @id @default(cuid())
  userId      String
  eventId     String
  tickets     Int
  totalPrice  Decimal       @db.Decimal(10, 2)
  status      BookingStatus @default(CONFIRMED)
  bookedAt    DateTime      @default(now())
  cancelledAt DateTime?
  user        User          @relation(fields: [userId], references: [id])
  event       Event         @relation(fields: [eventId], references: [id])
}

enum Role {
  USER
  ADMIN
}

enum Category {
  CONCERT
  CONFERENCE
  SPORTS
  THEATRE
}

enum BookingStatus {
  CONFIRMED
  CANCELLED
}
```

## 🧪 Testing

### Backend Tests

Run backend tests with coverage:
```bash
cd backend
npm test
```

Test coverage includes:
- Authentication endpoints (register, login, me)
- Events CRUD operations
- Business rules (unique event codes, seat management)
- Booking flow (book, cancel)
- Authorization checks

### Frontend Tests

Run frontend tests:
```bash
cd frontend
npm run test:run
```

## 📸 Screenshots

### Homepage - Event Listing
![Homepage](screenshots/homepage.png)
*Browse and search events with real-time filtering*

### Event Detail & Booking
![Event Detail](screenshots/event-detail.png)
*View event details and book tickets with seat selector*

### My Bookings
![My Bookings](screenshots/my-bookings.png)
*Manage your bookings and cancel when needed*

### Admin Dashboard
![Admin](screenshots/admin-events.png)
*Create, edit, and manage events with seat management*

## 🎯 Features Implemented

### Backend
- ✅ User registration and login with JWT authentication
- ✅ Role-based access control (USER/ADMIN)
- ✅ Event CRUD operations (Admin only for create/update/delete)
- ✅ Event search with filters (name, venue, category, date, price)
- ✅ Unique event code enforcement
- ✅ Ticket booking with seat decrement
- ✅ Booking cancellation with seat restoration
- ✅ Business rules validation:
  - Ticket count must be ≥ 1
  - Cannot book past events
  - Cannot exceed available seats
  - Only booking owner can cancel
  - Cannot cancel already cancelled bookings
  - Cannot cancel after event starts
- ✅ Transaction-based seat management for data consistency
- ✅ Comprehensive error handling
- ✅ Input validation with Zod schemas
- ✅ Pagination support

### Frontend
- ✅ User registration and login forms with validation
- ✅ Event listing page with search and filters
- ✅ Event detail page with booking form
- ✅ Ticket quantity selector with validation
- ✅ My Bookings page with cancel functionality
- ✅ Admin panel for event management
- ✅ Add seats functionality for admins
- ✅ Responsive design with Tailwind CSS
- ✅ Toast notifications for user feedback
- ✅ Loading states and error handling
- ✅ Protected routes based on authentication and role

## 🔒 Security Features

- Password hashing with bcrypt (12 rounds)
- JWT token-based authentication
- Role-based authorization
- Input validation with Zod
- SQL injection prevention via Prisma ORM
- CORS configuration
- Secure headers

## 🏛️ Architecture

```
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, error handling
│   │   ├── validators/      # Zod schemas
│   │   ├── types/           # TypeScript types
│   │   ├── errors/          # Custom error classes
│   │   └── index.ts         # App entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/           # Page components
    │   ├── components/      # Reusable components
    │   ├── stores/          # Zustand stores
    │   ├── lib/             # Utilities (API client)
    │   └── App.tsx          # Main app with routing
    └── package.json
```

## 🧪 TDD Approach

This project follows **Test-Driven Development** principles:

1. **Red**: Write failing tests first
2. **Green**: Implement minimal code to pass tests
3. **Refactor**: Improve code while keeping tests green

### Test Coverage Highlights

**Backend:**
- Auth service: Registration, login, token generation
- Event service: CRUD operations, duplicate code prevention, seat management
- Booking service: Booking flow, cancellation rules, ownership checks
- API integration tests for all endpoints

**Frontend:**
- Component tests for BookForm (ticket selector)
- Page tests for Home (event listing)
- Form validation tests

### Running Tests

```bash
# Backend tests with coverage
cd backend && npm test

# Frontend tests
cd frontend && npm run test:run

# Watch mode
cd backend && npm run test:watch
cd frontend && npm test
```

## 🚀 Deployment

### Backend (Render)
1. Create a new **Blueprint** or **Web Service** on [Render](https://render.com) connected to this repository (configured via `render.yaml` with `rootDir: backend`).
2. Set environment variables:
   - `DATABASE_URL`: Your Neon PostgreSQL connection string
   - `JWT_SECRET`: Auto-generated by Render (or set your own strong secret)
   - `CORS_ORIGIN`: Your Vercel frontend URL (e.g., `https://your-app.vercel.app`)
3. Build command: `npm install && npx prisma generate && npm run build`
4. Start command: `npx prisma db push && npm start`
5. Health check path: `/health`

### Frontend (Vercel)
1. Import the repository on [Vercel](https://vercel.com) and set the **Root Directory** to `frontend` (`frontend/vercel.json` handles SPA rewrites).
2. Add environment variable:
   - `VITE_API_URL`: Your deployed Render backend URL (e.g., `https://eventhub-api.onrender.com`)
3. Build command: `npm run build`
4. Output directory: `dist`

### Database (Neon)
- PostgreSQL serverless with connection pooling
- Automatic scaling and branching
- Point-in-time recovery

## 🤝 Git Workflow

This project uses frequent commits with clear messages following Conventional Commits:

```
feat: implement user registration endpoint
test: add auth API integration tests
fix: handle duplicate event code validation
docs: update README with API documentation
```

All commits that used AI assistance include co-author trailers.

## 📝 My AI Usage

### Tools Used

I used **Google Antigravity** (AI-powered coding assistant) throughout this development process. Antigravity is an agentic AI assistant designed by Google Deepmind that integrates with the development environment.

### How I Used AI

#### 1. Project Architecture & Planning
- **Brainstorming**: Discussed tech stack options (Node.js/Express vs Python/FastAPI) and database choices
- **Structure Design**: AI helped plan the folder structure, suggesting separation of concerns (controllers, services, routes, middleware)
- **Database Schema**: Collaborated on Prisma schema design for User, Event, and Booking models with proper relations and constraints

#### 2. Backend Development
- **API Endpoints**: AI generated initial boilerplate for Express routes, controllers, and services
- **Authentication**: AI implemented JWT token generation/verification and middleware patterns
- **Validation**: AI suggested Zod schemas for request validation with proper error messages
- **Business Logic**: AI helped implement complex business rules:
  - Unique event code enforcement
  - Seat management with transactions
  - Booking cancellation rules
  - Race condition prevention
- **Error Handling**: AI designed custom error classes (AppError, ValidationError, etc.) and centralized error handling middleware

#### 3. Frontend Development
- **Component Structure**: AI suggested component organization and state management with Zustand
- **UI Components**: AI generated forms for login/register, event cards, booking form with ticket selector
- **Styling**: AI crafted Tailwind CSS classes for responsive design
- **Routing**: AI implemented protected routes with role-based access control
- **API Integration**: AI set up Axios client with interceptors for token management

#### 4. Testing (TDD)
- **Test Generation**: AI helped write comprehensive test suites:
  - Backend: Jest + Supertest integration tests for all API endpoints
  - Frontend: Vitest + React Testing Library component tests
  - Test cases for edge cases (duplicate codes, invalid tickets, past events, etc.)
- **TDD Workflow**: Followed Red-Green-Refactor cycle with AI generating tests first, then implementation

#### 5. Debugging & Problem Solving
- **TypeScript Issues**: AI helped resolve type errors and module resolution issues
- **Prisma Configuration**: AI assisted with Neon database connection setup and schema migrations
- **Build Errors**: AI debugged Vite configuration and import path issues

#### 6. Documentation
- **README**: AI helped structure documentation with setup instructions, API docs, and architecture overview
- **Code Comments**: AI generated meaningful comments and JSDoc where appropriate
- **Commit Messages**: AI suggested conventional commit messages with co-author trailers

### Reflection on AI Impact

Using AI as a development partner significantly accelerated the project while maintaining code quality:

**Positive Impacts:**
1. **Speed**: Generated boilerplate code quickly, allowing focus on business logic and edge cases
2. **Best Practices**: AI suggested industry-standard patterns (repository pattern, service layer, middleware, error handling)
3. **Test Coverage**: AI helped write thorough tests covering happy paths and edge cases that might have been missed
4. **Learning**: Explored new patterns (Zustand for state, Prisma transactions, Zod validation) with guided examples
5. **Consistency**: AI maintained consistent coding style across files

**Challenges & Mitigations:**
1. **Over-reliance risk**: Had to manually verify critical business logic (seat management transactions, authorization checks)
2. **Context limits**: Large files sometimes needed manual refactoring when AI lost context
3. **Generic solutions**: AI sometimes suggested over-engineered solutions; I simplified where appropriate
4. **Testing AI code**: AI-generated tests sometimes needed adjustment to match actual implementation details

**Workflow Integration:**
- Used AI for initial implementation ("Green" phase)
- Manually reviewed and refactored code for clarity and performance
- Wrote additional edge-case tests beyond AI suggestions
- Made architectural decisions (Neon for serverless PostgreSQL, Zustand for state) after researching options

**Responsible Usage:**
- All AI-generated code was reviewed, tested, and understood before committing
- Modified AI suggestions to fit specific requirements (e.g., simplified error handling)
- Added manual validation logic beyond AI boilerplate
- Documented AI usage transparently in commits and this README
- Full chat history preserved in `prompts/` folder

The AI served as a knowledgeable pair programmer—accelerating development while I retained control over architecture decisions, business logic validation, andfinal code quality.

## 📊 Test Report

### Backend Test Results

```
Test Suites: 3 passed, 3 total
Tests:       55 passed, 55 total
Snapshots:   0 total
Time:        208.74 s
Coverage:    92.6% statements | 67.69% branches | 92.15% functions | 92.17% lines
```

**Coverage Breakdown:**
- Controllers: 96.42% statements (`authController.ts` 93.75%, `bookingController.ts` 100%, `eventController.ts` 96%)
- Services: 91.04% statements (`authService.ts` 100%, `bookingService.ts` 86.04%, `eventService.ts` 91.42%)
- Middleware: 85.18% statements (`auth.ts` 96.55%, `errorHandler.ts` 72%)
- Validators: 100% statements (`schemas.ts` 100%)
- Routes: 100% statements

### Frontend Test Results

```
Test Files:  5 passed, 5 total
Tests:       18 passed, 18 total
Time:        12.07 s
```

- `src/lib/format.test.ts` (3 tests) — INR (`₹`) formatting
- `src/components/BookForm.test.tsx` (7 tests) — Ticket selector controls
- `src/components/BookingSuccessModal.test.tsx` (2 tests) — Celebration confirmation modal
- `src/pages/Landing.test.tsx` (2 tests) — Landing page View More auth routing
- `src/pages/Events.test.tsx` (4 tests) — Event listing, loading, empty & sold-out states

## 🔮 Future Enhancements

- [ ] Email notifications for bookings
- [ ] Payment gateway integration (Stripe)
- [ ] Seat selection map visualization
- [ ] Event image uploads
- [ ] User profile management
- [ ] Booking history export
- [ ] Real-time seat updates with WebSockets
- [ ] Admin analytics dashboard
- [ ] Multi-language support

## 📄 License

This project is created for educational purposes as part of a TDD kata assessment.

## 👥 Contributors

- **Developer**: Pavan Mali
- **AI Assistant**: Google Antigravity

## 📞 Support

For questions or issues:
1. Check the API documentation above
2. Review test files for usage examples
3. Open an issue in the repository

---

**Made with ❤️ using TDD, TypeScript, and AI pair programming**
