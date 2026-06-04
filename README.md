# Tripful

React frontend and Spring Boot backend monorepo.

## Structure

- `frontend/`: React + Vite app
- `backend/`: Spring Boot API server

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

The backend includes Spring Data JPA, Querydsl, and an in-memory H2 database for local development.

- H2 console: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:tripful`
- Sample entity/repositories: `com.tripful.api.trip`
- Querydsl bean: `QuerydslConfig`

Querydsl Q classes are generated during Maven compile under `backend/target/generated-sources/annotations`.

## IntelliJ IDEA

Shared run configurations are available under the Run/Debug configuration selector:

- `Backend - Spring Boot`: runs the Spring Boot API on `http://localhost:8080`
- `Frontend - Vite`: runs the Vite dev server
- `Tripful - Full Stack`: starts both backend and frontend together

If IntelliJ asks for project setup, use Java 8 as the Project SDK and use IntelliJ's bundled Maven or a locally installed Maven.
