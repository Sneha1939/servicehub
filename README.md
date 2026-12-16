# ServiceHub

**Full-Stack Service Booking & Workforce Management Platform**

ServiceHub connects customer service requests with eligible service professionals through a centralized administration portal. It supports service catalog management, workforce verification, worker matching, job assignment and service completion.

Built with Angular, TypeScript, Node.js, Express.js and MySQL.

## Application preview

![ServiceHub dashboard](screenshots/dashboard.png)

## Problem statement

Coordinating service bookings, checking worker eligibility and tracking assignments manually can lead to fragmented records and unsuitable assignments. ServiceHub brings these operations into a single application backed by a relational database.

## Features

| Module | Functionality |
|---|---|
| Admin login | Administrative sign-in interface |
| Dashboard | Database-backed total, pending, verified and rejected worker counts |
| Service booking | Capture customer details, service category, problem, address and preferred schedule |
| Service requests | Review requests and assign suitable workers |
| Worker jobs | View assigned jobs and update service progress |
| Service management | Create and edit service categories, prices and active status |
| Worker verification | Search and filter workers; review and update verification status |
| Aggregator management | Manage aggregator records across states |
| SPOC management | Manage single points of contact for aggregators |
| Dedicated admin | Create and manage dedicated administrator records |

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | Angular, TypeScript, Angular Material, HTML, CSS |
| Backend | Node.js, Express.js, REST APIs |
| Database | MySQL (Aiven cloud MySQL supported through configuration) |
| Architecture | Controller–model separation, Angular components and services |
| Development | Git, GitHub, VS Code, Thunder Client |

## System architecture

```mermaid
flowchart TD
    U[Customer / Admin / Worker interface] --> A[Angular components and routing]
    A --> H[Angular HTTP services]
    H -->|HTTP / JSON| R[Express routes]
    R --> C[Controllers]
    C --> M[Models and SQL queries]
    M --> D[(MySQL database)]
    D --> M
```

The frontend handles forms, navigation and presentation. Express routes delegate requests to controllers, which invoke models for database operations. The database persists workforce, catalog and service delivery records.

## Service delivery workflow

```mermaid
flowchart TD
    A[Customer books service] --> B[Service request recorded]
    B --> C[Find eligible workers]
    C --> D{Matching workers available?}
    D -->|Yes| E[Admin assigns worker]
    D -->|No| F[Request awaits suitable worker]
    E --> G[Worker views assigned job]
    G --> H[Update service progress]
    H --> I[Service completed]
```

This diagram describes the intended operational workflow rather than exact database status enum values.

## Worker matching logic

Worker selection uses rule-based filtering in MySQL rather than machine learning. The query joins `workers`, `worker_services` and `service_categories` and selects workers who satisfy all four conditions:

- The worker is associated with the requested service category.
- `verification_status = 'Verified'`.
- `availability_status = 'AVAILABLE'`.
- The service category has `status = 'ACTIVE'`.

Eligible workers are ordered by name. The administrator can then select a suitable worker for assignment. This approach prevents unverified or unavailable workers from appearing in the matching results. It does not rank workers by distance or predict suitability.

The service category identifier is passed as a parameter to the SQL query rather than interpolated into the query string.

## Database design

```mermaid
erDiagram
    workers ||--o{ worker_services : has
    service_categories ||--o{ worker_services : categorizes
```

The junction table `worker_services` represents the many-to-many relationship between workers and service categories. Additional records support service requests, assignments and administration. See `backend/database/schema.sql` and `backend/database/seed.sql` for the actual schema and demo data.

## API documentation

Local backend: `http://localhost:3000`

| Method | Route | Purpose |
|---|---|---|
| GET | `/dashboard/stats` | Retrieve workforce counts |
| GET | `/` (worker router) | List workers |
| GET | `/matching/:serviceCategoryId` (worker router) | Find eligible workers |
| PUT | `/:id/status` (worker router) | Update verification status |

Worker routes above are relative to the router mount path; check `backend/server.js` for the prefix. Other API routes are defined in `backend/routes/`.

Example dashboard response:

```json
{
  "totalWorkers": 13,
  "pendingWorkers": 6,
  "verifiedWorkers": 5,
  "rejectedWorkers": 2
}
```

Example worker status update body:

```json
{"status": "Verified"}
```

## Screenshots

### Admin login
![Admin login](screenshots/login.png)

### Service booking
![Service booking](screenshots/book-service.png)

### Service requests
![Service requests](screenshots/service-requests.png)

### Worker jobs
![Worker jobs](screenshots/worker-jobs.png)

### Worker verification
![Worker verification](screenshots/worker-verification.png)

### Service catalog management
![Service management](screenshots/service-management.png)

### Aggregator management
![Aggregator management](screenshots/aggregator-management.png)

### SPOC management
![SPOC management](screenshots/spoc-management.png)

### Dedicated admin management
![Dedicated admin management](screenshots/admin-management.png)

Personal contact details and other identifying fields are masked in the published screenshots.

## Project structure

```text
servicehub/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── db.js
│   └── server.js
├── src/app/
│   ├── dashboard/
│   ├── login/
│   ├── layout/
│   ├── services/
│   ├── book-service/
│   ├── service-requests/
│   ├── worker-jobs/
│   ├── worker-verification/
│   ├── service-management/
│   └── admins/
├── screenshots/
├── angular.json
├── package.json
└── README.md
```

Selected directories are shown; legacy internal component names may remain.

## Local setup

Prerequisites: Node.js and npm compatible with the Angular version in `package.json`, MySQL, and Git.

1. Clone this repository and enter its root directory.
2. Create a development MySQL database. Review and import `backend/database/schema.sql`, followed by `backend/database/seed.sql` if demo data is desired. Do not run seed scripts against production data.
3. Configure the database connection using the settings expected by `backend/db.js`. Keep credentials in local environment variables or an ignored `.env` file. For cloud MySQL, configure TLS according to the provider requirements.
4. Start the backend from a terminal at the repository root:

   ```bash
   cd backend
   npm install
   node server.js
   ```

5. In a separate terminal at the repository root, start the frontend:

   ```bash
   npm install
   npx ng serve
   ```

6. Open `http://localhost:4200`. Check `http://localhost:3000/dashboard/stats` to verify database connectivity.

Use locally configured demo administrator credentials. No live credentials are provided here.

## Limitations and future improvements

- Matching is based on service category, availability and verification, not geographic distance or ratings.
- The worker-selection interface is a demonstration workflow; production deployment requires authenticated worker identities and server-side authorization checks.
- Production readiness would require stronger request validation, authorization review, assignment concurrency checks and automated integration tests.
- Payment integration, notifications and location-aware scheduling are potential extensions.
- Public deployment is not currently documented.

## Author

**Sneha Mishra** — [GitHub](https://github.com/Sneha1939)
