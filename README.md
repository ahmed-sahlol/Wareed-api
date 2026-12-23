# Wareed (وريد) — Blood Donation Platform · Mobile API

**Wareed** connects blood donors with regional blood banks and hospitals. A donor can find the nearest bank, see which banks are running low on which blood groups, submit a donation request, and get notified when something changes. Blood banks manage requests, inventory, donors and patients from a web dashboard.

The platform has two backend services that share **one SQL Server database**:

| Service | Stack | Serves |
|---|---|---|
| **This repository: Mobile API** | Node.js, Express, Sequelize | The Flutter mobile app (donors) and push notifications |
| **[Web platform API](https://github.com/Hosam-Sherif/WareedApp)** | ASP.NET Core 8, EF Core, MediatR, Gemini AI | The web front end: donor pages and the blood bank admin dashboard |

It was built as a graduation project and received **Grade A+ (2026)**.

---

## Architecture

```
                 ┌───────────────────────┐          ┌─────────────────────────────┐
  Donors  ─────► │  Flutter mobile app   │          │  Web front end              │ ◄─── Donors, blood bank
                 └──────────┬────────────┘          │  (donor pages + admin       │      staff
                            │ HTTPS + JWT           │   dashboard)                │
                            ▼                       └───────────┬─────────────────┘
                 ┌───────────────────────┐                      │ HTTPS + JWT (roles)
                 │  Mobile API           │                      ▼
                 │  Node.js · Express    │          ┌─────────────────────────────┐
                 └───┬───────────┬───────┘          │  Web platform API           │
                     │           │                  │  ASP.NET Core 8             │
        FCM push ◄───┘           │ Sequelize        │  Clean Architecture,        │
        to devices               │ (MSSQL)          │  EF Core, MediatR, Gemini   │
                                 │                  └───────────┬─────────────────┘
                                 ▼                              ▼ EF Core
                       ┌───────────────────────────────────────────────┐
                       │       SQL Server — one shared database        │
                       └───────────────────────────────────────────────┘
```

Whatever a donor submits from the phone is immediately visible to staff on the web, and whatever staff decide on the web is immediately visible to donors on the phone. There is no synchronization layer to build, break or lag.

### Why two services, and why Node.js for mobile

The web platform carries the heavy back-office domain: inventory, patients, role-based administration, scheduled monitoring and AI features. That is a good fit for ASP.NET Core with a layered architecture. The mobile side has a different shape, and Node.js suits it:

- **Many small, concurrent, I/O-bound requests.** Mobile clients log in, list banks, check notifications and submit requests in short bursts. Node's event loop handles many simultaneous connections with low memory per connection and without a thread per request, while the real work is waiting on the database.
- **JSON end to end.** Request bodies, responses and the Flutter client's models are all JSON. There is no mapping layer, and the response shapes can change quickly as the mobile UI evolves.
- **First-class push notifications.** Sending FCM messages is an asynchronous network call, which fits Node's non-blocking model, and the official `firebase-admin` SDK is a first-class citizen in Node.
- **Independent deployment and scaling.** The mobile API is a small, separate service. It can be deployed, restarted or scaled without touching the web platform, and a problem in one does not take the other down.

**The trade-off of a shared database** is coupling. The web platform's EF Core migrations own the schema; this API maps onto it with Sequelize, never calls `sync()`, and declares associations with `constraints: false` so it can never alter the shared tables. Schema changes must be coordinated between the two services. See [Known limitations](#known-limitations).

### The companion web platform

The [web platform API](https://github.com/Hosam-Sherif/WareedApp) is an ASP.NET Core 8 service (API, Application, Domain and Infrastructure layers) with:

- **Role-based JWT authentication** with two roles, `Donor` and `BloodBank`.
- **Blood bank administration:** dashboard summary, donation requests (approve, reject with reason, walk-in donors), donor management, blood bag inventory (add, split into components, discard) and patient dispensing.
- **AI features powered by Gemini:** blood demand prediction, donor recommendations, emergency priority classification and a chatbot.
- **Background services:** shortage monitoring every 30 minutes and demand prediction every 6 hours.
- **Notifications:** approving or rejecting a donation request records a notification for the donor in the shared database.

Both services apply donation eligibility rules (donor health status and the waiting interval between donations), so the website and the app agree on who may donate.

---

## Features

- **Donor accounts.** Registration with national-ID validation (14 digits, valid leading digit), JWT login, profile management, and a per-donor FCM device token.
- **Blood bank directory.** List banks, filter by governorate, get the list of governorates, and view bank details.
- **Emergency shortage detection.** One endpoint finds every bank whose current stock is below its alert threshold and returns the blood groups it needs, so a donor can see where donating matters most.
- **Donation requests with server-side eligibility rules.** A request is rejected unless the donor passes all of these checks:
  - at least **90 days** since the last *completed* donation;
  - the donor is marked healthy;
  - the weight check passes (not under 50 kg);
  - the anemia check passes.
- **Notifications.** An in-app inbox (unread count, full history, mark as read) that includes the current status of the related request (`pending`, `approved`, `rejected`, `completed`), plus **push notifications** through Firebase Cloud Messaging.
- **Authorization.** Donors can only read, change or delete their own data, and can only see their own donation requests.
- **Service-to-server routes.** Bank management, the donor list and push sending are intended for trusted back-office services and are protected by a separate API key.

### A donation request, end to end

1. The donor logs in and receives a JWT.
2. The app calls `GET /bloodbanks/emergency` and shows banks with shortages and the blood groups they need.
3. The donor submits `POST /donation-requests` for a bank. The server checks eligibility (90-day interval, health, weight, anemia) and creates the request with status `pending`.
4. Blood bank staff review the request in the web dashboard. Approving or rejecting it writes a notification for the donor to the shared database.
5. The app reads it from `GET /notifications` together with the request's current status. Trusted back-office services can also send a push message to the device registered through `PUT /profile/fcm-token` by calling `POST /notifications/push`.

---

## Tech stack and libraries

| Library | Version | What it does in this project |
|---|---|---|
| **Node.js** | 18+ | Runtime for the API. |
| **express** | ^4.18 | HTTP server, routing and middleware pipeline. |
| **sequelize** | ^6 | ORM: models, associations and queries over SQL Server, with parameterized SQL. |
| **tedious** | ^16 | The SQL Server driver that Sequelize's MSSQL dialect uses. |
| **mssql** | ^10 | SQL Server client package, listed as a dependency alongside `tedious`. |
| **jsonwebtoken** | ^9 | Signs and verifies donor JWTs (7-day expiry). |
| **firebase-admin** | ^13 | Firebase Admin SDK, used to send Cloud Messaging push notifications. It is initialised lazily, so the API still starts without Firebase configured. |
| **express-rate-limit** | ^7 | Rate limits login and registration per IP (30 requests per 15 minutes) to slow brute-force attempts. |
| **cors** | ^2.8 | Lets the mobile and web clients call the API from other origins. |
| **body-parser** | ^1.20 | Parses URL-encoded request bodies (JSON is handled by Express). |
| **dotenv** | ^16 | Loads configuration from `.env`; the app refuses to start if a required variable is missing. |
| **nodemon** | ^3 | Dev-only: restarts the server on file changes (`npm run dev`). |
| **supertest** | ^7 | Dev-only: sends real HTTP requests to the app in tests. |
| **sqlite3** | ^5 | Dev-only: an in-memory database so the tests run without SQL Server. |
| **node:test** | built in | Test runner (`npm test`). |

---

## Engineering decisions

- **Configuration is environment-based.** No secrets live in the code. `config/env.js` validates the required variables at startup and fails fast with the name of what is missing.
- **Two authentication mechanisms for two kinds of caller.** Donors use JWTs issued and verified by this service only (separate from the web platform's tokens). Trusted back-office calls use an `x-api-key` header that is compared in constant time (`crypto.timingSafeEqual`).
- **Least privilege on writes.** Update endpoints accept only a whitelist of fields (`utils/pick.js`), so a donor cannot change fields such as `Is_Healthy` or `National_ID` by adding them to a request body (mass-assignment protection).
- **Owner-scoped queries.** Donation requests are looked up by both request ID and the authenticated donor's ID, so another donor's request returns `404` rather than leaking.
- **Generic error responses.** Server errors are logged internally and return a short message to the client with no stack trace or SQL.
- **Rules live on the server.** Eligibility is enforced in the API, not only in the mobile UI, so no client can bypass it.
- **Database-friendly design.** Associations are declared with `constraints: false` so Sequelize never alters the shared schema that the other service owns.
- **Tested without infrastructure.** The test suite swaps SQL Server for in-memory SQLite, which makes the checks fast and runnable anywhere.

---

## Data model

Seven tables: `Donors`, `BloodBanks`, `DonationRequests`, `BloodBags`, `InventorySummaries`, `PatientVisits`, `Notifications`.

- A donor has many donation requests, blood bags and notifications.
- A blood bank has many donation requests, blood bags and inventory rows.
- `InventorySummaries` stores, per bank and blood group, the current count and an alert threshold. The emergency endpoint compares the two.

---

## Project structure

```
config/        environment loading and database connection
controllers/   request handling and business rules
middleware/    JWT auth, service-key auth, rate limiting
models/        Sequelize models
routes/        route definitions
utils/         error helper, field whitelisting
test/          API tests
firebase.js    lazy Firebase Admin initialisation
index.js       app setup and server start
```

---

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
| `SERVICE_API_KEY` | Yes | Key for the back-office routes (see Authentication) |
| `FIREBASE_SERVICE_ACCOUNT_PATH` or `FIREBASE_SERVICE_ACCOUNT` | No | Firebase service account (file path or JSON string). Without it, sending a push returns an error and the rest of the API works |
| `PORT` | No | Defaults to `3000` |

`.env` and Firebase key files are git-ignored.

---

## Authentication

- **Donor routes** use the JWT returned by `POST /auth/login`. Send it in the `Authorization` header, either raw or as `Bearer <token>`.
- **Service routes** (bank management, donor list, sending push notifications) require the `x-api-key` header to match `SERVICE_API_KEY`.

---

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

---

## Tests

```bash
npm test
```

Fifteen API tests run against in-memory SQLite, so no SQL Server instance is needed, and Firebase is replaced by a fake that records the messages it is asked to send. They cover:

- registration validation, token checks, field whitelisting, and owner-only access;
- service-key protection of the back-office routes;
- donation eligibility: the 90-day interval, and the weight, anemia and health checks;
- request ownership, unknown banks, and the donor's own request list;
- the emergency-stock endpoint, and blood bank listing, filtering, update and delete (bank passwords are never returned);
- the notification inbox (own notifications only, request status, unread count, mark as read);
- FCM token storage, and push notifications (success, missing token, unknown donor, and a Firebase failure);
- rate limiting on login and registration, and generic error responses.

---

## Known limitations

- **Login uses the national ID only** (no password or OTP), a trade-off of the original mobile flow. The next step would be a one-time code sent by SMS.
- **Blood bank passwords** are stored exactly as the shared database and the web platform expect. Hashing them requires changing both services together.
- **The shared database couples the two services.** Schema changes must be coordinated between them.
- **The live SQL Server connection and the real Firebase service** are not covered by the automated tests (SQLite and a Firebase fake are used).
