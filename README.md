# MamaCare+ — Maternal Health Management API

A RESTful backend API for managing maternal healthcare services, pregnancy records, healthcare workers, healthcare facilities, appointments, maternal health records, follow-ups, and communication between mothers and healthcare workers.

Built with **Node.js, Express.js, MongoDB, and Mongoose**.

---

## 1. Project Overview

MamaCare+ provides backend services for a maternal healthcare platform. It supports communication and service delivery between mothers, healthcare workers, and administrators.

The platform supports pregnancy registration, antenatal appointment scheduling, healthcare worker management, maternal health record management, patient follow-ups, private messaging, and automated appointment reminder processing.

The backend is designed around secure authentication, role-based authorization, and persistent MongoDB storage.

## 2. Features

### Authentication and User Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access control.
- Protected API endpoints.

### Healthcare Facilities and Workers
- Healthcare facility management.
- Healthcare worker registration and verification.
- Healthcare worker availability management.
- Healthcare worker patient directory.
- Assignment and management of patient appointments.

### Pregnancy Management
- Pregnancy registration.
- Pregnancy information retrieval and updates.
- Estimated due date calculation using the last menstrual period.

### Appointment Management
- Appointment requests by mothers.
- Appointment proposals initiated by healthcare workers.
- Mother confirmation or rejection of worker-proposed appointments.
- Appointment confirmation and rejection.
- Appointment cancellation.
- Appointment completion.
- Missed appointment tracking.
- Appointment conflict prevention.
- Concurrent booking protection.

### Maternal Health Records
- Maternal health record creation.
- Record retrieval by mothers and healthcare workers.
- Records linked to pregnancies, appointments, and healthcare workers.

### Follow-up Management
- Healthcare workers can create follow-ups for mothers in their patient directory.
- Follow-ups can be linked to missed appointments.
- Follow-up due dates and notes.
- Follow-up status management: PENDING, COMPLETED, and CANCELLED.
- Mothers can retrieve their follow-ups.

### Private Messaging
- Private conversations between mothers and healthcare workers.
- Conversation creation and retrieval.
- Text message exchange.
- Message read-status management.
- Participant authorization.

### Appointment Reminder System
- Automated appointment reminder scheduling.
- 24-hour and 1-hour reminder intervals.
- Scheduled reminder processing using node-cron.
- Duplicate reminder prevention.
- Reminder status tracking.
- Validation of mother account and phone verification before processing.

**WhatsApp integration status:** The current notification provider is a mock implementation. It simulates successful WhatsApp delivery for development purposes. Real WhatsApp messages are not currently sent. Integration with the official Meta WhatsApp Cloud API is a planned improvement.

### API Documentation
- Swagger/OpenAPI documentation.
- Interactive API documentation through Swagger UI.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| MongoDB | NoSQL database and persistent data storage |
| Mongoose | MongoDB connection and object modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| dotenv | Environment configuration |
| node-cron | Scheduled reminder processing |
| swagger-jsdoc | OpenAPI specification generation |
| swagger-ui-express | Interactive API documentation |
| Nodemon | Development server |

## 4. User Roles

### ADMIN
- Manage healthcare facilities.
- Register healthcare workers.
- Update healthcare worker information.
- Verify healthcare worker credentials.
- Manage healthcare worker availability.

### MOTHER
- Register and log in.
- Register and manage pregnancy information.
- Request appointments.
- View and cancel appointments.
- Respond to appointments proposed by healthcare workers.
- View personal maternal health records.
- View follow-ups.
- Communicate with healthcare workers through private messaging.

### HEALTH_WORKER
- Access assigned appointments.
- View mothers in their patient directory.
- Manage personal availability.
- Create and manage appointments.
- Confirm or reject eligible appointment requests.
- Mark eligible appointments as completed or missed.
- Create maternal health records.
- Create and manage patient follow-ups.
- Communicate with mothers through private messaging.

## 5. Project Structure

```text
maternal-health-backend/
│
├── scripts/
│   ├── seed-cancellation-test.js
│   ├── seed-failure-test.js
│   └── seed-reminder-test.js
│
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── swagger.js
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
│   │   ├── maternal-records/
│   │   ├── follow-ups/
│   │   ├── messaging/
│   │   └── notifications/
│   │       ├── providers/
│   │       ├── reminder.scheduler.js
│   │       └── reminder.service.js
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

Each feature module contains its relevant models, controllers, and routes.

## 6. Database Architecture

MamaCare+ uses **MongoDB** as its primary database.

Mongoose provides the connection between the Node.js application and MongoDB. It is also used to define schemas, models, validation rules, and database operations.

### Database Connection

The database connection is configured in:

```text
src/config/database.js
```

The application connects using:

```javascript
mongoose.connect(process.env.MONGO_URI);
```

The MongoDB connection string is supplied through an environment variable.

### MongoDB Setup

You can use either:
- MongoDB Atlas (cloud-hosted MongoDB).
- A locally installed MongoDB server.

For MongoDB Atlas:

1. Create a MongoDB Atlas account.
2. Create a database deployment.
3. Create a database user.
4. Configure network access for your application.
5. Obtain your MongoDB connection string.
6. Add the connection string to your `.env` file as `MONGO_URI`.

Do not commit database credentials or connection strings to GitHub.

## 7. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- MongoDB Atlas account or a MongoDB server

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

Create a local `.env` file using the example configuration:

```bash
cp .env.example .env
```

Configure the following variables with your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
SEED_TEST_PASSWORD=your_test_password
SEED_TEST_PHONE=your_test_phone_number
```

The seed-test variables are used by the development test-data scripts. They should contain dedicated test credentials, not production user credentials.

Never commit `.env` to GitHub.

### Start the development server

```bash
npm run dev
```

### Start the production server

```bash
npm start
```

The API runs locally at:

```text
http://localhost:5000
```

## 8. API Base URL and Documentation

All API routes use the following prefix:

```text
/api/v1
```

Local API base URL:

```text
http://localhost:5000/api/v1
```

### Swagger UI

Interactive API documentation is available at:

```text
http://localhost:5000/api-docs/
```

Swagger provides documented endpoints, request parameters, request-body examples, authentication requirements, and response descriptions.

## 9. API Endpoints

All endpoints are relative to `/api/v1`, unless otherwise stated.

### System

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
| GET | `/healthcare-workers/my-mothers` | HEALTH_WORKER |
| PATCH | `/healthcare-workers/me/availability` | HEALTH_WORKER |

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
| POST | `/appointments/worker-schedule` | HEALTH_WORKER |
| PATCH | `/appointments/:id/respond` | MOTHER |
| PATCH | `/appointments/:id/status` | HEALTH_WORKER |
| PATCH | `/appointments/:id/missed` | HEALTH_WORKER |
| PATCH | `/appointments/:id/cancel` | MOTHER |

### Maternal Health Records

| Method | Endpoint | Access |
|---|---|---|
| POST | `/maternal-records` | HEALTH_WORKER |
| GET | `/maternal-records/my-records` | MOTHER |
| GET | `/maternal-records/worker-records` | HEALTH_WORKER |
| GET | `/maternal-records/pregnancy/:pregnancyId` | MOTHER |

### Follow-ups

| Method | Endpoint | Access |
|---|---|---|
| POST | `/follow-ups` | HEALTH_WORKER |
| GET | `/follow-ups/worker` | HEALTH_WORKER |
| GET | `/follow-ups/mother` | MOTHER |
| PATCH | `/follow-ups/:id` | HEALTH_WORKER |

### Messaging

| Method | Endpoint | Access |
|---|---|---|
| POST | `/messaging/conversations` | MOTHER, HEALTH_WORKER |
| GET | `/messaging/conversations` | MOTHER, HEALTH_WORKER |
| GET | `/messaging/conversations/:id` | MOTHER, HEALTH_WORKER |
| POST | `/messaging/conversations/:id/messages` | MOTHER, HEALTH_WORKER |
| PATCH | `/messaging/conversations/:id/read` | MOTHER, HEALTH_WORKER |

Messaging is restricted to the conversation participants. Conversation creation requires an existing appointment relationship.

## 10. Authentication

Protected endpoints require a valid JWT.

Include the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API uses authentication middleware and role-based authorization to restrict access to permitted users.

## 11. Appointment Management

The appointment module supports:

- Appointment requests by mothers.
- Appointment proposals initiated by healthcare workers.
- Mother confirmation or rejection of worker-proposed appointments.
- Appointment confirmation and rejection.
- Appointment cancellation.
- Appointment completion after the scheduled end time.
- Missed appointment tracking.
- Prevention of overlapping appointments.
- Concurrent booking protection.

Appointment durations are configurable between 15 and 120 minutes, with a default duration of 30 minutes.

## 12. Follow-up Management

Healthcare workers can create follow-ups for mothers in their patient directory.

A follow-up can contain:

- Mother reference.
- Healthcare worker reference.
- Optional linked missed appointment.
- Follow-up reason.
- Due date.
- Notes.
- Follow-up status.

Supported statuses are:

- `PENDING`
- `COMPLETED`
- `CANCELLED`

Healthcare workers can manage their follow-ups, while mothers can retrieve their own follow-up records.

## 13. Messaging

The messaging module supports private text conversations between mothers and healthcare workers.

Features include:

- Conversation creation or retrieval.
- Participant-based access control.
- Message sending and retrieval.
- Message read-status updates.

Only the participants in a conversation are authorised to access its messages.

## 14. Appointment Reminder System

The reminder service prepares reminders for confirmed appointments.

Current reminder intervals:

- 24 hours before an appointment.
- 1 hour before an appointment.

The scheduler uses `node-cron` to run reminder processing periodically.

Before a reminder is processed, the service checks appointment status, appointment timing, mother account status, and phone verification.

### Current Notification Provider

The current provider is:

```text
src/modules/notifications/providers/mock-whatsapp.provider.js
```

It simulates successful WhatsApp notification delivery for development and workflow testing.

**Important:** The mock provider does not connect to WhatsApp and does not send real messages.

Real WhatsApp delivery through Meta's official WhatsApp Cloud API is planned.

## 15. Pregnancy Management

The pregnancy module stores pregnancy information and calculates the estimated due date using the last menstrual period.

The estimated due date is calculated using a 280-day pregnancy duration.

## 16. Maternal Health Records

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

## 17. Testing

The API has been manually tested using Thunder Client in Visual Studio Code.

Previously tested workflows include:

- User registration and login.
- Authentication and role-based access.
- Facility management.
- Healthcare worker verification.
- Pregnancy registration.
- Appointment creation and conflict prevention.
- Appointment cancellation and rejection.
- Concurrent appointment booking protection.
- Maternal health record creation and retrieval.
- Reminder cancellation.
- Reminder failure handling.

Additional endpoint testing is still required for some recently implemented modules.

An automated test suite has not yet been configured. The `npm test` command is currently a placeholder.

## 18. Deployment on Render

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

Configure the following in the Render dashboard:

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

## 19. Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects private endpoints.
- Role-based authorization restricts sensitive operations.
- Helmet provides HTTP security headers.
- Environment variables are used for sensitive configuration.
- Database credentials and JWT secrets must never be committed to version control.
- Production CORS configuration should restrict access to trusted frontend origins.
- Test accounts and seed scripts should not be used with production data.

## 20. Future Improvements

Potential future enhancements include:

- Official WhatsApp Cloud API integration.
- Automated unit and integration tests.
- Email and SMS notification support.
- Improved audit logging.
- Additional reporting and analytics.
- Frontend integration.
- Message pagination and delivery tracking.
- Production monitoring and operational improvements.

## 21. License

This project currently uses the ISC license specified in `package.json`.

---

**MamaCare+ — Maternal Health Management API**

Backend application developed with Node.js, Express.js, MongoDB, and Mongoose.