# Maternal Health Management API

A RESTful backend API for managing maternal healthcare services, pregnancy records, healthcare workers, healthcare facilities, appointments, and maternal health records.

Built with Node.js, Express.js, and MongoDB.

## 1. Project Overview

The Maternal Health Management API provides backend services for a maternal healthcare platform. It supports communication between mothers, healthcare workers, and administrators.

The system is designed to support pregnancy registration, antenatal appointment scheduling, healthcare worker management, and secure maternal health record management.

## 2. Features

- User registration and authentication.
- JWT-based authentication and authorization.
- Role-based access control.
- Healthcare facility management.
- Healthcare worker registration and verification.
- Healthcare worker availability management.
- Pregnancy registration and estimated due date calculation.
- Antenatal appointment scheduling.
- Appointment conflict prevention.
- Appointment confirmation, rejection, cancellation, and completion.
- Maternal health record creation and retrieval.
- MongoDB data persistence.
- Secure HTTP headers using Helmet.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| dotenv | Environment configuration |
| Nodemon | Development server |

## 4. User Roles

The system supports three user roles:

### ADMIN
- Manage healthcare facilities.
- Register healthcare workers.
- Update healthcare worker information.
- Verify healthcare worker credentials.
- Manage healthcare worker availability.

### MOTHER
- Register and log in.
- Register pregnancy information.
- View pregnancy information.
- Update ongoing pregnancy information.
- Request appointments.
- View and cancel appointments.
- View personal maternal health records.

### HEALTH_WORKER
- Access assigned appointments.
- Confirm or reject appointment requests.
- Mark eligible appointments as completed.
- Create maternal health records.
- View records they have created.

## 5. Project Structure

```text
maternal-health-backend/
│
├── src/
│   ├── config/
│   │   └── database.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── role.middleware.js
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── facilities/
│   │   ├── healthcare-workers/
│   │   ├── pregnancies/
│   │   ├── appointments/
│   │   └── maternal-records/
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Each module contains its own model, controller, and route files.

## 6. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB server
- Git

### Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd maternal-health-backend
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the project root.

Add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your own configuration.

Do not upload `.env` to GitHub.

### Start the development server

```bash
npm run dev
```

### Start the production server locally

```bash
npm start
```

The API runs on:

```text
http://localhost:5000
```

## 7. API Base URL

All API routes use the following prefix:

```text
/api/v1
```

Local base URL:

```text
http://localhost:5000/api/v1
```

## 8. API Endpoints

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API status |

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated users |

### Facilities

| Method | Endpoint | Access |
|---|---|---|
| POST | `/facilities` | ADMIN |
| GET | `/facilities` | Authenticated users |
| GET | `/facilities/:id` | Authenticated users |
| PATCH | `/facilities/:id` | ADMIN |
| PATCH | `/facilities/:id/deactivate` | ADMIN |

### Healthcare Workers

| Method | Endpoint | Access |
|---|---|---|
| POST | `/healthcare-workers` | ADMIN |
| GET | `/healthcare-workers` | Authenticated users |
| GET | `/healthcare-workers/:id` | Authenticated users |
| PATCH | `/healthcare-workers/:id` | ADMIN |
| PATCH | `/healthcare-workers/:id/availability` | ADMIN |
| PATCH | `/healthcare-workers/:id/verify` | ADMIN |

### Pregnancies

| Method | Endpoint | Access |
|---|---|---|
| POST | `/pregnancies` | MOTHER |
| GET | `/pregnancies` | MOTHER |
| GET | `/pregnancies/:id` | MOTHER |
| PATCH | `/pregnancies/:id` | MOTHER |

### Appointments

| Method | Endpoint | Access |
|---|---|---|
| POST | `/appointments` | MOTHER |
| GET | `/appointments/my-appointments` | MOTHER |
| GET | `/appointments/worker-appointments` | HEALTH_WORKER |
| PATCH | `/appointments/:id/status` | HEALTH_WORKER |
| PATCH | `/appointments/:id/cancel` | MOTHER |

### Maternal Health Records

| Method | Endpoint | Access |
|---|---|---|
| POST | `/maternal-records` | HEALTH_WORKER |
| GET | `/maternal-records/my-records` | MOTHER |
| GET | `/maternal-records/worker-records` | HEALTH_WORKER |
| GET | `/maternal-records/pregnancy/:pregnancyId` | MOTHER |

## 9. Authentication

Protected endpoints require a valid JWT.

Include the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API uses role-based middleware to restrict access to authorized users.

## 10. Appointment Management

The appointment module supports:

- Appointment requests by mothers.
- Appointment confirmation and rejection by healthcare workers.
- Appointment cancellation by mothers.
- Appointment completion after the scheduled end time.
- Prevention of overlapping appointments.
- Concurrent booking protection.

Appointment durations are configurable between 15 and 120 minutes, with a default duration of 30 minutes.

## 11. Pregnancy Management

The pregnancy module stores pregnancy information and calculates the estimated due date using the last menstrual period.

The estimated due date is calculated using a 280-day pregnancy duration.

## 12. Maternal Health Records

Healthcare workers can create maternal health records for eligible appointments.

Records can include:

- Gestational age.
- Blood pressure.
- Weight.
- Temperature.
- Fetal heart rate.
- Clinical notes.
- Diagnosis.
- Treatment plan.
- Medication notes.
- Next visit date.

Records are linked to the mother, pregnancy, healthcare worker, facility, and appointment.

## 13. Testing

The API has been manually tested using Thunder Client in Visual Studio Code.

Tested workflows include:

- User registration and login.
- Authentication and role-based access.
- Facility management.
- Healthcare worker verification.
- Pregnancy registration.
- Appointment creation and conflict prevention.
- Appointment cancellation and rejection.
- Concurrent appointment booking protection.
- Maternal health record creation and retrieval.

An automated test suite has not yet been configured.

## 14. Deployment on Render

The application can be deployed as a Render Web Service.

### Build Command

```bash
npm install
```

### Start Command

```bash
npm start
```

### Environment Variables

Configure these in the Render dashboard:

```text
MONGO_URI
JWT_SECRET
JWT_EXPIRES_IN
```

Render provides the `PORT` environment variable automatically.

### Health Check Path

```text
/api/v1/health
```

Ensure your MongoDB database accepts connections from the deployed service.

## 15. Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects private endpoints.
- Role-based authorization restricts sensitive operations.
- Helmet provides HTTP security headers.
- Environment variables are used for sensitive configuration.
- Database credentials and JWT secrets must never be committed to version control.

## 16. Future Improvements

Potential future enhancements include:

- Automated unit and integration tests.
- API documentation using Swagger/OpenAPI.
- Email and SMS notifications.
- Appointment reminders.
- Improved audit logging.
- Additional reporting and analytics.
- Frontend integration.
- More comprehensive validation and monitoring.

## 17. License

This project currently uses the ISC license specified in `package.json`.

---

**Maternal Health Management API**

Backend application developed with Node.js, Express.js, and MongoDB.