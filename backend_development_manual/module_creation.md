# Module Creation Guide

## Creating New Modules in the Modular Monolith Architecture

This document explains **how to create a new module** following the
backend architecture defined in `backend_architecture.md`.

Modules represent **business domains** and must be:

-   self-contained
-   loosely coupled
-   consistent with the project architecture
-   easy to extract into microservices in the future

Examples of modules:

-   auth
-   user
-   product
-   order
-   payment
-   search

Every module must follow the **same internal structure**.

------------------------------------------------------------------------

# 1. When to Create a New Module

Create a new module when introducing a **new business domain**.

Examples:

  Feature            Module
  ------------------ ---------
  User profiles      user
  Authentication     auth
  Product catalog    product
  Order processing   order
  Payments           payment

Avoid mixing unrelated business logic in the same module.

------------------------------------------------------------------------

# 2. Module Location

All modules must live inside:

    src/modules/

Example:

    src/modules/user

------------------------------------------------------------------------

# 3. Standard Module Structure

Every module must follow this structure.

Example:

    modules/user/

    user.routes.ts
    user.controller.ts
    user.service.ts
    user.repository.ts
    user.validation.ts
    user.ratelimit.ts
    user.errors.ts
    user.types.ts
    index.ts

Explanation:

  File         Purpose
  ------------ ---------------------------
  routes       HTTP endpoints
  controller   HTTP request handling
  service      business logic
  repository   database access
  validation   request schema validation
  ratelimit    endpoint protection
  errors       module-specific errors
  types        module-specific types
  index        module export entry

------------------------------------------------------------------------

# 4. Step-by-Step Module Creation

Example: Creating a **User Module**.

### Step 1 --- Create module folder

    src/modules/user

### Step 2 --- Create required files

    user.routes.ts
    user.controller.ts
    user.service.ts
    user.repository.ts
    user.validation.ts
    user.ratelimit.ts
    user.errors.ts
    user.types.ts
    index.ts

------------------------------------------------------------------------

# 5. Routes

Routes define the **HTTP endpoints**.

Example:

`user.routes.ts`

``` ts
import { Router } from "express"
import * as controller from "./user.controller"
import { requireAuth } from "../../infra/auth/requireAuth"

const router = Router()

router.get("/profile", requireAuth, controller.getProfile)
router.put("/profile", requireAuth, controller.updateProfile)

export default router
```

Rules:

• No business logic in routes\
• Only compose middleware and controllers

------------------------------------------------------------------------

# 6. Controller

Controllers handle **HTTP interaction**.

Responsibilities:

-   read request data
-   call services
-   return response

Example:

``` ts
import { ok } from "../../shared/http/response"
import * as service from "./user.service"

export async function getProfile(req, res) {

  const userId = req.user.id

  const user = await service.getUserProfile(userId)

  return ok(res, user)
}
```

Controllers should remain **thin**.

------------------------------------------------------------------------

# 7. Service Layer

Services implement **business logic**.

Example:

``` ts
import * as repo from "./user.repository"
import { Errors } from "../../shared/errors/errors"

export async function getUserProfile(userId: string) {

  const user = await repo.findUserById(userId)

  if (!user) {
    throw Errors.userNotFound()
  }

  return user
}
```

Rules:

• Services contain business rules\
• Services do not depend on Express

------------------------------------------------------------------------

# 8. Repository Layer

Repositories interact with the database.

Example:

``` ts
import { UserModel } from "../../infra/database/models/User"

export async function findUserById(userId: string) {

  return UserModel.findById(userId)
}
```

Rules:

• Only database logic\
• No business rules

------------------------------------------------------------------------

# 9. Validation

Validation ensures malformed requests do not reach services.

Example using **Zod**:

``` ts
import { z } from "zod"

export const UpdateUserSchema = z.object({
  name: z.string().min(2),
  bio: z.string().optional()
})
```

Validation errors should return:

    VALIDATION_FAILED

------------------------------------------------------------------------

# 10. Rate Limiting

Rate limits protect endpoints from abuse.

Example:

    user.ratelimit.ts

Example implementation:

``` ts
export const updateProfileLimit = {
  windowMs: 60 * 1000,
  max: 10
}
```

------------------------------------------------------------------------

# 11. Module Error Definitions

Module-specific errors can be defined when necessary.

Example:

    user.errors.ts

Example:

``` ts
import { AppError } from "../../shared/errors/AppError"
import { ErrorCodes } from "../../shared/errors/errorCodes"

export const UserErrors = {

  profileLocked: () =>
    new AppError(
      ErrorCodes.USER_PROFILE_LOCKED,
      "User profile is locked"
    )

}
```

Prefer **global error factories** when possible.

------------------------------------------------------------------------

# 12. Module Types

Define module-specific TypeScript types here.

Example:

    user.types.ts

Example:

``` ts
export interface UpdateUserInput {
  name: string
  bio?: string
}
```

------------------------------------------------------------------------

# 13. Module Entry File

Each module should export its router.

Example:

`index.ts`

``` ts
import router from "./user.routes"

export default {
  router
}
```

This allows the core app to register modules easily.

------------------------------------------------------------------------

# 14. Register Module in App

In `core/app.ts` register the module.

Example:

``` ts
import userModule from "../modules/user"

app.use("/users", userModule.router)
```

------------------------------------------------------------------------

# 15. Module Development Checklist

Before finishing a module verify:

-   routes implemented
-   controller logic minimal
-   service contains business rules
-   repository handles database
-   validation exists
-   error handling implemented
-   rate limits configured

------------------------------------------------------------------------

# 16. Naming Conventions

Use clear names.

Examples:

  File         Example
  ------------ --------------------
  routes       user.routes.ts
  controller   user.controller.ts
  service      user.service.ts
  repository   user.repository.ts
  types        user.types.ts

------------------------------------------------------------------------

# 17. Module Independence Rules

Modules must not:

-   import services from other modules
-   depend on internal implementation of other modules

Allowed interactions:

-   shared types
-   shared utilities
-   shared infrastructure

------------------------------------------------------------------------

# 18. Example Complete Flow

Request:

    GET /users/profile

Flow:

    Route
    ↓
    requireAuth
    ↓
    Controller
    ↓
    Service
    ↓
    Repository
    ↓
    Database

------------------------------------------------------------------------

# 19. Summary

Modules are the **foundation of the architecture**.

Following this structure ensures:

-   predictable development
-   maintainable code
-   easier onboarding
-   microservice readiness

Every engineer should follow this guide when introducing a new module.
