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
