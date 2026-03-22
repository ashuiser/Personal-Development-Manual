# Production Backend Architecture Handbook

## Modular Monolith Architecture (Node.js / TypeScript)

This document defines a **complete backend architecture standard**
intended for production systems. It is designed to be used as a **single
authoritative reference** for engineers joining a project.

This architecture works for many domains including:

- E‑commerce systems
- Video streaming platforms
- AI services
- Image processing APIs
- Ticket booking platforms
- SaaS products
- Internal tools
- Data processing services

The goal is to provide:

- Clear structure
- Predictable request handling
- Consistent error handling
- Modular design
- Easy debugging
- Microservice migration capability
- Minimal code duplication

The document explains both **HOW** and **WHY** each architectural
decision exists.

---

# 1. Core Architectural Principles

The system follows **Modular Monolith Architecture**.

A modular monolith is a single deployable backend structured internally
as independent modules.

Advantages:

• Easier deployment than microservices\
• Clear separation of business domains\
• No network latency between modules\
• Easier debugging\
• Future microservice extraction possible

Key rules:

1.  Modules must be **loosely coupled**
2.  Modules must be **highly cohesive**
3.  Infrastructure must remain **independent of business logic**
4.  Business logic must not depend on HTTP frameworks
5.  Every request must follow the same lifecycle

---

# 2. High Level Project Structure

    src/

    core/
      app.ts
      server.ts

    infra/
      auth/
      database/
      http/
      rateLimiter/
      validator/
      logger/
      cache/
      config/

    modules/
      auth/
      user/
      product/
      order/
      payment/
      search/

    shared/
      errors/
      types/
      constants/
      utils/

    tests/

    docs/

Each folder has a clearly defined responsibility.

---

# 3. Core Layer

The core layer initializes the application.

    core/
      app.ts
      server.ts

Responsibilities:

• Create application instance (Express/Fastify) • Register global
middleware • Register modules • Start server

Core should **never contain business logic**.

Example responsibilities of `server.ts`:

- load environment variables
- initialize database
- initialize logging
- start listening on port

---

# 4. Infrastructure Layer

Infrastructure contains **technical capabilities used across modules**.

Examples:

- authentication verification
- database connection management
- migration management (schema evolution)
- logging
- caching
- rate limiting
- validation engines

Structure:

    infra/

    auth/
    database/
    http/
    rateLimiter/
    validator/
    logger/
    cache/
    config/

Modules depend on infrastructure.

Infrastructure must **never depend on modules**.

---

# 5. Modules Layer

Modules represent **business domains**.

Examples:

    modules/

    auth/
    user/
    product/
    order/
    payment/
    search/

Each module contains everything needed for its feature.

Typical module structure:

    modules/user/

    user.routes.ts
    user.controller.ts
    user.service.ts
    user.repository.ts
    user.validation.ts
    user.ratelimit.ts
    user.errors.ts
    index.ts

---

# 6. Database Schema & Migration Strategy (Drizzle ORM)

## Schema Placement

All database schemas must be defined inside their respective modules.

Example:

    modules/user/
      user.schema.ts
      user.repository.ts

Reason:

• schemas represent domain data structures  
• keeps modules independent and cohesive  
• enables future microservice extraction

## Migration Placement

All migrations must be stored in infrastructure.

Example:

    infra/database/migrations/

Reason:

• migrations manage database state  
• infrastructure owns technical concerns  
• keeps business logic separate from database evolution

## Drizzle Configuration

Drizzle config must live in:

    infra/database/drizzle.config.ts

It should scan schemas from modules:

    schema: "./src/modules/**/**/*.schema.ts"

---

# 7. Responsibilities of Module Files

Index (Public API)\
Exports the public interface (This also allows other modules to import functionalities)

Routes\
Defines HTTP endpoints.

Controllers\
Handles HTTP interaction.

Services\
Implements business logic.

Repositories\
Handles database operations.

Validation\
Defines request schemas.

RateLimit\
Defines endpoint limits.

Errors\
Defines domain error codes.

---

# 8. Request Lifecycle

Every request must follow the same pipeline.

    Client Request
    ↓
    Router
    ↓
    Rate Limiter
    ↓
    Authentication Middleware
    ↓
    Validation Middleware
    ↓
    Controller
    ↓
    Service
    ↓
    Repository
    ↓
    Database

Response returns through the same path.

---

# 9. Standard API Response Format

Every endpoint must return the same response format.

Success:

    {
     success: true,
     data: {},
     error: null
    }

Failure:

    {
     success: false,
     data: null,
     error: {
       code: "USER_NOT_FOUND",
       message: "User not found"
     }
    }

Benefits:

• predictable API behavior\
• simpler frontend logic\
• easier debugging

---

# 10. HTTP Status Code Strategy

HTTP codes are used only for **transport semantics**.

Allowed codes:

200 --- request processed\
400 --- malformed request\
401 --- authentication missing\
404 --- route not found\
429 --- rate limit exceeded\
500 --- unexpected server failure

All business errors use **error codes**.

---

# 11. Error Code System

Error codes must be:

• machine readable\
• domain specific\
• stable

Categories:

AUTH\_\*\
USER\_\*\
PRODUCT\_\*\
ORDER\_\*\
PAYMENT\_\*\
VALIDATION\_\*\
SYSTEM\_\*

Examples:

AUTH_INVALID_CREDENTIALS\
AUTH_REQUIRED\
USER_NOT_FOUND\
USER_UPDATE_FORBIDDEN\
PRODUCT_OUT_OF_STOCK\
ORDER_NOT_FOUND\
VALIDATION_FAILED\
SYSTEM_INTERNAL_ERROR

---

# 12. Base Error Class

All application errors inherit from a base class.

Responsibilities:

• store error code\
• store message\
• optional metadata

Structure:

    AppError
      code
      message
      details

---

# 13. Global Error Handler

A centralized middleware converts exceptions into responses.

Responsibilities:

- detect AppError
- convert to response format
- log unexpected errors

Example response:

    {
     success: false,
     error: {
       code: "USER_NOT_FOUND",
       message: "User not found"
     }
    }

---

# 14. Authentication Architecture

Authentication logic lives in **auth module**.

Auth module responsibilities:

• signup • login • logout • refresh token • password reset • OTP login

Token verification lives in **infra/auth**.

Example middleware:

requireAuth\
optionalAuth

---

# 15. requireAuth Middleware

Purpose:

Ensure user is authenticated.

Steps:

1.  Extract token
2.  Verify signature
3.  Attach user to request
4.  Continue execution

Failure returns:

AUTH_REQUIRED

---

# 16. optionalAuth Middleware

Allows request without authentication.

If token exists it attaches user context.

Useful for:

- recommendations
- personalization

---

# 17. Rate Limiting Strategy

Rate limiting protects system resources.

Examples:

Login attempts\
OTP requests\
Search queries

Rate limits are defined per module.

Example:

    auth.ratelimit.ts

---

# 18. Validation Strategy

Validation prevents malformed data reaching services.

Example schema names:

CreateUserSchema\
UpdateUserSchema\
LoginSchema

Validation failure returns:

VALIDATION_FAILED

---

# 19. Logging Strategy

Logs should contain:

• timestamp\
• requestId\
• error code\
• stack trace

Logs enable quick debugging.

---

# 20. Request ID

Every request must receive a unique requestId.

Example response:

    {
     success: false,
     error: { code: "USER_NOT_FOUND" },
     requestId: "8f9ac3"
    }

Logs use requestId for correlation.

---

# 21. Testing Strategy

Testing structure:

    tests/

    unit/
    integration/
    e2e/

Recommended tools:

- Vitest / Jest
- Supertest

Tests should cover:

- services
- controllers
- critical flows

---

## 22. Module Independence & Inter-Module Communication

Modules must be loosely coupled. This means one module should not care about the internal
"guts" of another. This keeps the system easy to debug and ready to be split into
microservices later.

---

### 22.1 The "Internal Import" Ban

- **Rule:** You are strictly forbidden from importing any file from another module's
  internal folders.
- **Forbidden Example:** `import { UserService } from '../user/user.service'`
- **Why:** If you import a service directly, you are "married" to that module's internal
  logic. If their internal code changes, your module breaks.

---

### 22.2 The Public API (The "Front Door")

- Every module must have an `index.ts` at its root.
- This is the **only** file other modules are allowed to touch.
- It defines a **Contract:** a simple list of functions the module "promises" to provide
  to the rest of the app.

---

### 22.3 How to Talk Between Modules

Choose the right tool for the job based on whether the action must happen immediately or
can happen in the background.

| Type                      | When to use                                          | Example                                              |
| ------------------------- | ---------------------------------------------------- | ---------------------------------------------------- |
| **Synchronous (Direct)**  | If the action must succeed for the request to finish | Creating a profile during Sign-up                    |
| **Asynchronous (Events)** | For "side effects" that don't need to block the user | Sending a "Welcome" email or updating search indexes |

---

# 23. Caching Strategy

Caching reduces database load.

Examples:

- Redis cache
- in‑memory LRU

Use caching for:

• frequently accessed data\
• search results\
• session tokens

---

# 24. Search Architecture

Search systems should avoid database scans.

Typical design:

- search index
- vector database
- inverted index

---

# 25. Performance Guidelines

Avoid:

• heavy synchronous work\
• blocking event loop\
• unnecessary database queries

Use:

• caching\
• batching\
• background workers

---

# 26. Microservice Migration

Modules can later become services.

Example:

modules/user → user-service\
modules/order → order-service

Because modules are isolated, migration requires minimal changes.

---

# 27. Developer Checklist

Before adding code ask:

1.  Which module owns this feature?
2.  Is this business logic or infrastructure?
3.  Does this belong in service or controller?
4.  Is this reusable?
5.  Does this create coupling?

---

# 28. Anti‑Patterns

Avoid:

Controllers containing business logic\
Modules calling each other directly\
Duplicating infrastructure logic\
Using inconsistent response formats\
Returning raw database models

---

# 29. Onboarding Guide for New Engineers

1.  Read this document fully
2.  Understand request lifecycle
3.  Understand module boundaries
4.  Follow response format rules
5.  Follow error code standards

---

# 30. Final Summary

This architecture provides:

• modular structure\
• predictable request flow\
• strong separation of concerns\
• scalable error handling\
• simple debugging\
• microservice readiness

It is designed for **long‑term maintainability of production systems**.
