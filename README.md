# Wareed (وريد) — Blood Donation Management API

Backend for **Wareed**, a blood donation platform that connects donors with regional blood banks. Donors register, find banks (including banks with urgent shortages), submit donation requests, and receive push notifications. Built as a graduation project (Grade A+, 2026).

## Features

- **Donor accounts** with JWT authentication and a profile that includes an FCM push token.
- **Blood bank directory** with filtering by governorate and an **emergency endpoint** that lists banks whose stock is below their alert threshold, together with the blood groups they need.
- **Donation requests** with server-side eligibility rules: a 90-day minimum interval between completed donations, plus health, anemia and weight (under 50 kg) checks.
- **Push notifications** through Firebase Cloud Messaging, plus an in-app notification inbox with read/unread state.
- **Shared database design:** the same SQL Server database is used by a companion .NET service, so the schema and column semantics are kept compatible.

## Tech stack

Node.js, Express, Sequelize (MSSQL), SQL Server, JSON Web Tokens, Firebase Admin SDK (FCM), express-rate-limit. Tests: `node:test`, Supertest, SQLite (in-memory).

## Project structure

```
config/        environment loading and database connection
controllers/   request handling and business rules
middleware/    JWT auth, service-key auth, rate limiting
models/        Sequelize models (7 tables)
routes/        route definitions
utils/         error helper, field whitelisting
test/          API tests
```

Data model: `Donors`, `BloodBanks`, `DonationRequests`, `BloodBags`, `InventorySummaries`, `PatientVisits`, `Notifications`.

## Getting started

Requirements: Node.js 18+ and a SQL Server database that already contains the Wareed schema.

```bash
npm install
cp .env.example .env     # then fill in the values
npm start                # or: npm run dev
```

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Yes | SQL Server connection |
| `DB_TRUST_SERVER_CERTIFICATE` | No | Defaults to `true`; set `false` when the server has a trusted certificate |
| `JWT_SECRET` | Yes | Secret used to sign donor tokens; use a long random string |
| `SERVICE_API_KEY` | Yes | Shared key for server-to-server routes (see below) |
| `FIREBASE_SERVICE_ACCOUNT_PATH` or `FIREBASE_SERVICE_ACCOUNT` | No | Firebase service account (file path or JSON string). Without it, push sending returns an error and the rest of the API works |
| `PORT` | No | Defaults to `3000` |

The app refuses to start when a required variable is missing. Secrets are never committed: `.env` and Firebase key files are git-ignored.

## Authentication

- **Donor routes** use a JWT returned by `POST /auth/login`. Send it in the `Authorization` header, either raw or as `Bearer <token>`. Tokens expire after 7 days.
- **Service routes** (bank management, donor list, sending push notifications) are meant for a trusted backend such as an admin dashboard. They require the `x-api-key` header to match `SERVICE_API_KEY`.
- Donors can only read, edit, or delete their own record and can only see their own donation requests. Editable profile fields are whitelisted, so a donor cannot change fields such as `Is_Healthy` or `National_ID`.
- Login and registration are rate limited per IP, and 500 responses return a generic message instead of internal details.

## API reference

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a donor (validates the 14-digit national ID) |
| POST | `/auth/login` | Public | Log in with the national ID, returns a JWT |
| GET | `/profile` | JWT | Current donor profile |
| PUT | `/profile` | JWT | Update profile (whitelisted fields) |
| PUT | `/profile/fcm-token` | JWT | Save the device push token |
| GET | `/donors` | Service key | List all donors |
| GET | `/donors/:id` | JWT (self) | Get own donor record |
| PUT | `/donors/:id` | JWT (self) | Update own record (whitelisted fields) |
| DELETE | `/donors/:id` | JWT (self) | Delete own record |
| GET | `/bloodbanks` | JWT | List banks, optional `?governorate=` |
| GET | `/bloodbanks/governorates` | JWT | Distinct governorates |
| GET | `/bloodbanks/emergency` | JWT | Banks below alert threshold with needed blood groups, optional `?governorate=` |
| GET | `/bloodbanks/:id` | JWT | Bank details |
| POST | `/bloodbanks` | Service key | Create a bank |
| PUT | `/bloodbanks/:id` | Service key | Update a bank |
| DELETE | `/bloodbanks/:id` | Service key | Delete a bank |
| POST | `/donation-requests` | JWT | Create a donation request (eligibility rules apply) |
| GET | `/donation-requests` | JWT | List own requests |
| GET | `/donation-requests/:id` | JWT | Get one of own requests |
| GET | `/notifications` | JWT | Unread notifications with the request status |
| GET | `/notifications/all` | JWT | All notifications |
| PUT | `/notifications/read` | JWT | Mark notifications as read |
| POST | `/notifications/push` | Service key | Send an FCM push notification to a donor |

Request status values: `pending`, `approved`, `rejected`, `completed`.

## Tests

```bash
npm test
```

The API tests run against in-memory SQLite, so no SQL Server instance is needed. They cover authentication, owner-only access, service-key protection, field whitelisting, the 90-day donation interval, the weight check, the emergency-stock endpoint, and generic error responses.

## Known limitations

- Donor login uses the national ID only (no password or OTP), a trade-off of the original mobile-app flow. A one-time code sent by SMS would be the next step.
- Blood bank passwords are stored exactly as the shared database and companion .NET service expect; hashing them requires changing both services together.
- The Firebase integration and the SQL Server connection are not exercised by the automated tests.
