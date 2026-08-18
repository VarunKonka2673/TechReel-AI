# TECHREEL AI — Database Security

This document codifies the security rules and hardening measures applied to the TechReel AI database layer.

---

## 1. Credential Management

| Rule | Enforcement |
|------|-------------|
| Never hardcode database credentials | `DATABASE_URL` loaded from env vars via Pydantic `BaseSettings` |
| Never commit `.env` files | `.gitignore` excludes `*.env`, `.env`, `.env.*` |
| Never log credentials | Structured logger strips connection strings; SQLAlchemy `echo=False` in production |
| Use `.env.example` for templates only | Contains placeholder values (`USER:PASSWORD@HOST`) |

---

## 2. SQL Injection Prevention

- **No raw SQL with user input**: All queries go through SQLAlchemy ORM which parameterizes automatically.
- **Alembic migrations**: Use `sa.text()` with literal strings only — never user-controlled input.
- **API layer**: Pydantic validates and constrains all inputs before they reach the ORM.

---

## 3. Access Control

- **Firebase Authentication**: TechReel AI delegates authentication entirely to Firebase. The database never stores passwords or tokens.
- **Role-based access**: The `role` enum (`student` / `admin`) restricts operations at the API layer.
- **Least privilege**: The application database user should have only `SELECT`, `INSERT`, `UPDATE`, `DELETE` on application tables. Schema migration uses a separate privileged role.

### Recommended PostgreSQL Roles

```sql
-- Application role (least privilege)
CREATE ROLE techreel_app LOGIN PASSWORD '...';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO techreel_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO techreel_app;

-- Migration role (elevated)
CREATE ROLE techreel_migrate LOGIN PASSWORD '...';
GRANT ALL PRIVILEGES ON SCHEMA public TO techreel_migrate;
```

---

## 4. Data Classification

| Classification | Examples | Storage Rules |
|----------------|----------|---------------|
| **Public** | Reel titles, categories, difficulty | No restrictions |
| **Internal** | Quality scores, hype scores, embeddings | Not exposed through public API |
| **Confidential** | User emails, interaction history | Access controlled by ownership |
| **Prohibited** | Passwords, tokens, API keys, secrets | Never stored in database |

---

## 5. What We Never Store

- Passwords (Firebase handles auth)
- Firebase ID tokens or refresh tokens
- API keys or secrets
- Session tokens
- Raw browser cookies
- PII beyond email and display name

---

## 6. Audit Logging Rules

The `audit_logs` table records security events. The `metadata` JSONB field must **never** contain:
- Passwords or password hashes
- Authentication tokens
- API keys
- Session identifiers
- Raw request bodies containing credentials

Allowed audit actions:
- `LOGIN_SUCCESS`, `LOGIN_FAILURE`
- `ACCESS_DENIED`
- `ADMIN_ACTION`
- `DATA_UPDATE`, `DATA_DELETE`
- `RECOMMENDATION_GENERATED`

---

## 7. Foreign Key & Cascade Policy

| Parent | Child | On Delete |
|--------|-------|-----------|
| `users` | `interactions` | `CASCADE` — user deletion removes their interactions |
| `users` | `interests` | `CASCADE` — user deletion removes inferred interests |
| `users` | `recommendations` | `CASCADE` — user deletion removes their recommendations |
| `users` | `audit_logs` | `SET NULL` — audit records preserved for compliance |
| `users` | `change_events` | `SET NULL` — event history preserved |
| `reels` | `reel_embeddings` | `CASCADE` — reel deletion removes embeddings |
| `reels` | `interactions` | `CASCADE` — reel deletion removes interactions |
| `reels` | `recommendations` | `CASCADE` — reel deletion removes recommendations |

---

## 8. Demo Data Isolation

- `is_demo_data` columns on `reels`, `interactions`, and `change_events` tables.
- Production queries **must** filter with `WHERE is_demo_data = false`.
- Admin bulk-delete operations target `WHERE is_demo_data = true` only.
- Demo data uses fictional names and emails (e.g., `demo_student_1@techreel.test`).

---

## 9. Database Hardening Checklist

- [ ] `DATABASE_URL` loaded from environment, not hardcoded
- [ ] `.env` excluded from version control
- [ ] SQLAlchemy `echo=False` in production
- [ ] No wildcard CORS in production
- [ ] PostgreSQL `pg_hba.conf` restricts remote access
- [ ] SSL/TLS for database connections in production
- [ ] Application user has least-privilege grants
- [ ] Migration user is separate from application user
- [ ] Audit logs never contain secrets
- [ ] Check constraints enforce data bounds at DB level
- [ ] JSONB metadata is validated before insertion
- [ ] Embeddings are not exposed through public API responses
