# CareQueue API

Appointment booking and live serial queue for a diagnostic center. All data is fictional.

- Live app: https://carequeue-client.vercel.app
- API: https://carequeue-server.onrender.com (first request may be slow on the free tier)
- Client repository: https://github.com/Tamim379ta/CareQueue-client
- API documentation: [Postman collection](./postman_collection.json)

## Features

- Roles: patient, receptionist, doctor
- Slot booking with database-level double-booking protection
- Live queue with Socket.IO
- Check-in, consultation and completion flow
- Audit log for bookings and status changes

## Tech

Node.js, Express 5, PostgreSQL (Neon), Drizzle ORM, Better Auth, Zod, Socket.IO, Vitest.

Modular structure: each feature in `src/modules` follows route, controller, service.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Patient | patient@test.com | Patient@123 |
| Receptionist | reception@test.com | Reception@123 |
| Doctor | doctor@test.com | Doctor@123 |

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. `npx drizzle-kit migrate`
4. `npm run dev`

A new database starts empty. Sign up the accounts, set staff roles in SQL, then create the doctor and schedule through the API:

```sql
UPDATE "user" SET role = 'RECEPTIONIST' WHERE email = 'reception@test.com';
UPDATE "user" SET role = 'DOCTOR' WHERE email = 'doctor@test.com';
```

## Tests

Use a separate database.

1. Put its connection string in `.env.test` as `DATABASE_URL`
2. `node --env-file=.env.test node_modules/drizzle-kit/bin.cjs migrate`
3. `npm test`

## Database schema

```mermaid
erDiagram
    user ||--o{ session : has
    user ||--o{ account : has
    user ||--o| doctor : "is a"
    user ||--o{ appointment : books
    user ||--o{ notification : receives
    user ||--o{ audit_log : performs
    doctor ||--o{ schedule : has
    doctor ||--o{ doctor_leave : takes
    doctor ||--o{ appointment : serves

    user {
        text id PK
        text name
        text email UK
        enum role
    }
    doctor {
        uuid id PK
        text user_id FK
        text specialty
        int fee
    }
    schedule {
        uuid id PK
        uuid doctor_id FK
        int day_of_week
        time start_time
        time end_time
        int slot_minutes
    }
    appointment {
        uuid id PK
        uuid doctor_id FK
        text patient_id FK
        date appointment_date
        time slot_time
        int serial_no
        enum status
    }
    audit_log {
        uuid id PK
        text actor_id FK
        text action
        text entity_id
    }
```

## Known limitations

- Doctor leave and notification tables exist, but have no API or screens yet
- Staff roles are assigned directly in the database
- No payments, lab reports or branch management
