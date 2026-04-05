# Project Management Architecture & Scalability Guide

This document outlines the architectural decisions, design patterns, and strategies used to build Project Bloom for scalability, security, and performance.

## 🏛️ Layered Architecture (Backend)

The backend follows a distinct layered architecture to promote separation of concerns, maintainability, and testability.

1. **Controllers:** Handle HTTP requests and responses, manage request parsing, and delegate business logic to services.
2. **Services:** House the core business logic, orchestration, and interact with various repositories.
3. **Repositories:** Interface directly with the database using Mongoose. This allows the data source to be swapped out (e.g., to SQL) without affecting higher-level services.
4. **Models (NoSQL):** Define Mongoose schemas for Users, Projects, Boards, Tasks, and Comments.

## 🗄️ Caching Strategy

We recommend a multi-level caching system for high-performance production environments.

- **Client-Side:** Redux Toolkit acts as an in-memory cache for frequently accessed project and task data, reducing redundant API hits.
- **Server-Side (Redis):** Cache high-read/low-write data such as Project Member lists and Project metadata to drastically reduce MongoDB load.
- **Cache Invalidation:** Use TTL (Time To Live) policies combined with specific event-driven invalidation (e.g., clearing the board cache when a task is updated).

## 👨‍💻 Background Job Approach

For tasks that are non-critical to immediate response or resource-intensive, we employ a background worker strategy.

- **Queue Management:** Use **BullMQ** or **RabbitMQ** to manage asynchronous tasks such as sending invitation emails, generating project reports, or data backups.
- **Retry Logic:** Configure automated retries with exponential backoff for failed jobs (e.g., email notification failures).
- **Separation of Concerns:** Workers can run as separate service instances, ensuring the API server remains responsive even under high load.

## 🛡️ Security Decisions

- **Token-Based Auth:** We use JWT (JSON Web Tokens) with a rotating Refresh Token mechanism stored in `httpOnly`, `secure` cookies.
- **Role-Based Access (RBAC):** Project owners and members are verified through project-level authorization middleware (`authorizeProjectRole`).
- **Data sanitization:** Robust Zod validation for all incoming request bodies, query params, and headers ensures no malicious or malformed data enters the system.
- **XSS/CSRF Protection:** Use of modern libraries like `helmet` and secured cookie configurations with `SameSite: Strict`.

## 📈 Scalability Considerations

- **Stateless API:** The backend is fully stateless, allowing it to be horizontally scaled across multiple instances using a load balancer (e.g., Nginx, AWS ELB).
- **NoSQL Advantage:** MongoDB's flexible schema and native horizontal scaling (sharding) are leveraged for managing rapidly growing task and activity logging data.
- **Optimized Queries:** Essential fields in the database are indexed (e.g., `taskId`, `boardId`, `userId`) to ensure sub-millisecond query performance even with millions of documents.
