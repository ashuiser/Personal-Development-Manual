# Production Backend Initialization

This document describes how to initialize a **production-grade Node.js backend** following the **Production Backend Architecture Handbook (Modular Monolith)**.

The setup includes:

* Node.js **native APIs when possible**
* **TypeScript strict mode**
* **ESLint flat config (modern standard)**
* **Prettier formatting**
* **Zod validation**
* **tsx dev runtime**
* **Modular monolith architecture**
* **Request ID tracking**
* **Centralized error handling**

---

# 1. Requirements

Install:

* Node.js **>= 20**
* npm **>= 10**

Verify:

```bash
node -v
npm -v
```

---

# 2. Create Project

```bash
mkdir backend
cd backend
npm init -y
```

---

# 3. Install Runtime Dependencies

Use minimal external packages.

```bash
npm install express zod dotenv
```

Explanation:

| Package | Purpose               |
| ------- | --------------------- |
| express | HTTP server           |
| zod     | request validation    |
| dotenv  | environment variables |

---

# 4. Install Development Dependencies

```bash
npm install -D \
typescript \
tsx \
tsc-alias \
eslint \
@eslint/js \
typescript-eslint \
prettier \
eslint-config-prettier \
@types/node \
@types/express
```

Explanation:

| Tool              | Purpose               |
| ----------------- | --------------------- |
| typescript        | type safety           |
| tsx               | fast dev runtime      |
| eslint            | static analysis       |
| typescript-eslint | TypeScript lint rules |
| prettier          | formatting            |

---

# 5. Update package.json

Add the following:

```json
{
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/core/server.ts",
    "build": "tsc && tsc-alias",
    "start": "node dist/core/server",
    "lint": "eslint src",
    "format": "prettier --write src"
  }
}
```

---

# 6. TypeScript Configuration

Create:

```text
tsconfig.json
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",

    "rootDir": "src",
    "outDir": "dist",

    "baseUrl": "src",
    "paths": {
      "@/*": ["*"]
    },

    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,

    "skipLibCheck": true,
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "isolatedModules": true,

    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

This configuration enables **maximum type safety for production backends**.

---

# 7. ESLint Configuration (Flat Config)

Create:

```text
eslint.config.js
```

```js
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

export default [
  js.configs.recommended,

  ...tseslint.configs.recommended,

  prettier,

  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json'
      }
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/consistent-type-imports': 'error'
    }
  },

  {
    ignores: ['dist', 'node_modules']
  }
]
```

This uses **modern ESLint flat config**, which is the **official standard since ESLint v9**.

---

# 8. Prettier Configuration

Create:

```text
.prettierrc
```

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 100
}
```

Optional ignore file:

```text
.prettierignore
```

```
dist
node_modules
```

---

# 9. Create Project Structure

Create the following structure exactly:

```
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
```

This structure follows the **Modular Monolith architecture**.

---

# 10. Environment Configuration

Create:

```
.env
```

```
PORT=3000
NODE_ENV=development
```

Create:

```
src/infra/config/env.ts
```

```ts
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const schema = z.object({
  PORT: z.string(),
  NODE_ENV: z.enum(["development", "production", "test"]),
});

export const env = schema.parse(process.env);
```

---

# 11. Request ID Middleware (Node Built-in)

Node provides a built-in UUID generator.

Create:

```
src/infra/http/requestId.ts
```

```ts
import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

export function requestId(req: Request, res: Response, next: NextFunction) {
  const id = randomUUID();

  req.headers["x-request-id"] = id;
  res.setHeader("x-request-id", id);

  next();
}
```

No external package required.

---

# 12. Standard Response Helpers

Create:

```
src/infra/http/response.ts
```

```ts
export function success(data: object) {
  return {
    success: true,
    data,
    error: null,
  };
}

export function failure(code: string, message: string) {
  return {
    success: false,
    data: null,
    error: {
      code,
      message,
    },
  };
}
```

---

# 13. Base Error Class

Create:

```
src/shared/errors/AppError.ts
```

```ts
export class AppError extends Error {
  code: string;
  details?: unknown;

  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.code = code;
    this.details = details;
  }
}
```

---

# 14. Global Error Handler

Create:

```
src/infra/http/errorHandler.ts
```

```ts
import type { Request, Response } from "express";
import { AppError } from "@/shared/errors/AppError";

export function errorHandler(err: unknown, _: Request, res: Response) {
  if (err instanceof AppError) {
    return res.status(400).json({
      success: false,
      data: null,
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  console.error(err);

  return res.status(500).json({
    success: false,
    data: null,
    error: {
      code: "SYSTEM_INTERNAL_ERROR",
      message: "Unexpected server error",
    },
  });
}
```

---

# 15. Validation Middleware (Zod)

Create:

```
src/infra/validator/validate.ts
```

```ts
import type { ZodObject } from "zod";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "@/shared/errors/AppError";

export const validate = (schema: ZodObject) => (req: Request, _: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    throw new AppError("VALIDATION_FAILED", "Request validation failed");
  }

  req.body = result.data;
  next();
};
```

---

# 16. Core App

Create:

```
src/core/app.ts
```

```ts
import express from "express";
import { requestId } from "@/infra/http/requestId";
import { errorHandler } from "@/infra/http/errorHandler";

export const app = express();

app.use(express.json());

app.use(requestId);

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

app.use(errorHandler);
```

---

# 17. Server Bootstrap

Create:

```
src/core/server.ts
```

```ts
import { app } from "./app";
import { env } from "@/infra/config/env";

app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
```

---

# 18. Development

Start dev server:

```bash
npm run dev
```

Lint code:

```bash
npm run lint
```

Format code:

```bash
npm run format
```

---

# 19. Production Build

```bash
npm run build
npm start
```

---

# 20. Architectural Rules

Always follow the **request lifecycle**:

```
Router
↓
Rate Limiter
↓
Authentication
↓
Validation
↓
Controller
↓
Service
↓
Repository
↓
Database
```

Controllers must **not contain business logic**.

Services must **not depend on HTTP frameworks**.

Modules must **not depend on other modules directly**.

---

# 21. Testing Structure

```
tests/

unit/
integration/
e2e/
```

Recommended:

* Vitest
* Supertest

---

# 22. Final Result

This initialization produces a backend that is:

* production-grade
* modular
* maintainable
* scalable
* microservice-ready

It strictly follows the **Production Backend Architecture Handbook**.
