# Tripful

React frontend and Spring Boot backend monorepo.

## Structure

- `frontend/`: React + Vite app
- `backend/`: Spring Boot API server

Backend features live under `com.tripful.api.member` and `com.tripful.api.trip`. Each feature keeps HTTP endpoints in `controller`, business logic in `service`, and request/response types and persistence in `data`.

Frontend routes are wired in `frontend/src/App.jsx`. Account screens and API calls live in `frontend/src/features/account`. Travel pages, API calls, and map components live in `frontend/src/features/trips`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` requests to `http://localhost:8080`.

## Backend

This backend is configured for the Java 8 currently installed on this PC, so it uses Spring Boot 2.7.18.

```bash
cd backend
mvn spring-boot:run
```

Health check:

```bash
curl http://localhost:8080/api/health
```

### JPA and Querydsl

The backend uses Spring Data JPA and Querydsl. The member entity and repository map to the existing MySQL table `project_tripful.member`.

Configure the datasource in `backend/src/main/resources/application.yml`, or override it with `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`. For local MySQL, use `jdbc:mysql://localhost:3306/project_tripful`.

Use `spring.jpa.hibernate.ddl-auto=validate` in local configuration, or set `SPRING_JPA_HIBERNATE_DDL_AUTO=validate`, to validate the existing schema at startup.

On an existing MySQL schema without the unique email constraint, resolve any duplicate email values and apply:

```sql
ALTER TABLE project_tripful.member
    ADD CONSTRAINT uk_member_email UNIQUE (member_email);
```

On an existing schema, assign valid, unique emails to any rows with missing emails before making the column required:

```sql
ALTER TABLE project_tripful.member
    MODIFY COLUMN member_email varchar(255) NOT NULL;
```

Querydsl Q classes are generated during Maven compile under `backend/target/generated-sources/annotations`.

### Trip catalog and schema

After preparing the existing member table, run `backend/sql/trips.sql` against the `project_tripful` database. It creates the trip tables and seeds the initial countries and cities. Trip status is calculated using the calendar date in `Asia/Seoul`.

### Google Maps configuration

Copy `frontend/.env.example` to `frontend/.env.local` and replace `GOOGLE_API_KEY` with a browser key restricted to your application origins and to Maps JavaScript API and Places API (New). Keep `DEMO_MAP_ID` for local testing, or set `VITE_GOOGLE_MAPS_MAP_ID` to your Google Cloud map ID. Restart Vite after changing the environment file.

Run `backend/sql/trips.sql` again on an existing trip database to add the optional Google Place ID column. The app looks up coordinates when a day map opens and stores only the Google Place ID alongside the user's stop label.

## IntelliJ IDEA

Shared run configurations are available under the Run/Debug configuration selector:

- `Backend - Spring Boot`: runs the Spring Boot API on `http://localhost:8080`
- `Frontend - Vite`: runs the Vite dev server
- `Tripful - Full Stack`: starts both backend and frontend together

If IntelliJ asks for project setup, use Java 8 as the Project SDK and use IntelliJ's bundled Maven or a locally installed Maven.
