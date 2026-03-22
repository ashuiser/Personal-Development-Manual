# Development Workflow Guide

## Backend Engineering Workflow (Node.js / TypeScript)

This document defines the **recommended development workflow** for
engineers working on the backend project.

It ensures that development remains:

- predictable
- traceable
- easy to review
- production-safe
- consistent across engineers

Even if you are a **single developer**, following this workflow improves
debugging, commit history, and future collaboration.

---

# 1. Development Lifecycle

Every feature or bug fix must follow this lifecycle:

    Idea
    ↓
    Create Issue
    ↓
    Design / Planning
    ↓
    Create Feature Branch
    ↓
    Development
    ↓
    Local Testing
    ↓
    Commit Changes
    ↓
    Push Branch
    ↓
    Create Pull
    Request
    ↓
    Code Review
    ↓
    Merge
    ↓
    Deployment

---

# 2. Branch Strategy

The repository uses the following branches.

    main
    dev
    feature/*
    fix/*

Meaning:

Branch Purpose

---

main production-ready code
dev integration branch
feature/\* new features
fix/\* bug fixes

Example:

    feature/user-profile
    feature/product-search
    fix/auth-token-expiry

---

# 3. Starting Development

Always start from the **dev branch**.

    git checkout dev
    git pull origin dev

Create a feature branch.

    git checkout -b feature/user-profile

---

# 4. Implement the Feature

While developing:

- follow architecture guidelines
- place code in correct module
- implement validation
- implement service logic
- handle errors using error factories

Example structure:

    modules/user/

    user.routes.ts
    user.controller.ts
    user.service.ts
    user.repository.ts
    user.validation.ts
    user.errors.ts
    user.types.ts

---

# 5. Commit Strategy

Use **structured commit messages**.

Format:

    type(scope): description

Examples:

    feat(user): add profile update endpoint
    fix(auth): correct token expiration logic
    refactor(error): simplify error factory
    docs(architecture): update handbook
    test(user): add service tests

Commit Types:

Type Meaning

---

feat new feature
fix bug fix
refactor code improvement
docs documentation
test testing
chore maintenance

---

# 6. Push Feature Branch

After implementing the feature:

    git add .
    git commit -m "feat(user): add profile update endpoint"
    git push origin feature/user-profile

---

# 7. Pull Request (PR)

Create a Pull Request on GitHub.

Even if you are a **solo developer**, PRs are useful because they:

- show changes clearly
- trigger CI checks
- allow code review before merge

PR Flow:

    feature/user-profile → dev

---

# 8. Pull Request Template

Example PR description:

Title:

    feat(user): add profile update endpoint

Description:

    Adds endpoint for updating user profile.

    Changes:
    - PUT /user/profile endpoint
    - validation schema
    - service logic
    - repository update

    Testing:
    - verified profile update
    - verified validation errors

---

# 9. Code Review Checklist

Before merging check:

- correct module placement
- error handling using error factories
- validation present
- no business logic in controllers
- proper naming conventions
- no duplicated code

---

# 10. Merge Strategy

Use **Squash Merge**.

Why?

Multiple commits like:

    feat: add validation
    feat: add service
    fix: typo

Become one clean commit:

    feat(user): add profile update endpoint

This keeps Git history clean.

---

# 11. Clean Up Branch

After merge:

Delete feature branch.

    git branch -d feature/user-profile
    git push origin --delete feature/user-profile

Update local dev.

    git checkout dev
    git pull origin dev

---

# 12. Bug Fix Workflow

For bug fixes create a `fix` branch.

Example:

    git checkout dev
    git checkout -b fix/login-token-expiry

Commit:

    fix(auth): correct token expiry validation

Create PR → merge → delete branch.

---

# 13. Versioning Strategy

Use **Semantic Versioning**.

Format:

    MAJOR.MINOR.PATCH

Example:

    1.0.0
    1.1.0
    1.1.1

Meaning:

Version Meaning

---

MAJOR breaking change
MINOR new feature
PATCH bug fix

---

# 14. Development Environment Setup

New engineers should run:

    git clone <repo>
    npm install
    cp .env.example .env
    npm run dev

Ensure required services are running:

- database
- redis
- message queue (if used)

---

# 15. Code Quality Tools

The project uses:

- ESLint
- Prettier
- Husky (pre-commit hooks)

Example pre-commit checks:

- lint
- type check
- tests

---

# 16. CI Pipeline

Every Pull Request should trigger CI.

Typical pipeline:

1.  Install dependencies
2.  Run linter
3.  Run tests
4.  Build project

If CI fails, the PR should not be merged.

---

# 17. Release Process

Typical deployment flow:

    feature branch
    ↓
    dev
    ↓
    staging
    ↓
    main (production)

Tag production releases:

    git tag v1.2.0
    git push origin v1.2.0

---

# 18. Recommended Documentation Structure

    docs/

    backend_architecture.md
    development_workflow.md
    module_creation_guide.md
    api_design_guidelines.md

---

# 19. Onboarding New Engineers

New engineers should:

1.  Read `backend_architecture.md`
2.  Read `development_workflow.md`
3.  Understand module structure
4.  Run project locally
5.  Start with small issues

---

# 20. Summary

This workflow ensures:

- clean Git history
- predictable development
- easier debugging
- safe releases
- consistent code quality

It should be followed by all contributors working on the backend
project.
