# SmartStudy

SmartStudy is a full-stack web application for AI-powered study planning.

## Stack

- Frontend: Next.js (React)
- Backend: Spring Boot (Java)
- Database: H2 in-memory by default, MySQL optional

## Run locally

1. Build and start the Java backend
   - cd backend-java && mvn clean spring-boot:run
2. Install frontend dependencies
   - cd frontend && npm install
3. Start frontend
   - cd frontend && npm run dev

> Note: The legacy Express.js backend and Python scheduler have been removed from this repository.

## Features

- Login and registration
- Manage subjects, assignments, and exams
- Generate an AI-based study schedule
