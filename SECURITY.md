# TECHREEL AI — Security Model

> Security architecture, threat model, and hardening strategy.

---

## 1. Security Principles

1. **Defense in Depth** — Multiple layers of security controls; no single point of failure.
2. **Least Privilege** — Every user, service, and query operates with the minimum permissions required.
3. **Zero Trust Internal** — Backend services validate every request; no implicit trust between layers.
4. **Secrets Never in Code** — All secrets are managed via environment variables; never committed.
5. **Audit Everything** — All state-changing operations are logged immutably.

---

## 2. Authentication

### 2.1 Architecture

| Component | Mechanism |
|-----------|-----------|
| **Identity Provider** | Firebase Authentication (Google-managed) |
| **Token Format** | Firebase ID Token (JWT, RS256) |
| **Token Lifetime** | 1 hour (Firebase default); auto-refreshed by client SDK |
| **Verification** | Server-side via Firebase Admin SDK (`verify_id_token()`) |
| **Session** | Stateless — no server-side session store |

### 2.2 Token Verification Flow

```python
# Pseudocode — actual implementation in backend/app/auth/middleware.py
async def verify_firebase_token(token: str) -> DecodedToken:
    decoded = firebase_admin.auth.verify_id_token(token)
    # Checks performed by Firebase Admin SDK:
    # 1. Signature verification (RS256 with Google public keys)
    # 2. Token expiration (exp claim)
    # 3. Audience (aud = our Firebase project ID)
    # 4. Issuer (iss = https://securetoken.google.com/<project>)
    # 5. Subject (sub = Firebase UID, non-empty)
    return decoded
```

### 2.3 Supported Auth Methods

| Method | Priority |
|--------|----------|
| Google Sign-In | Primary (hackathon) |
| Email + Password | Secondary |

### 2.4 Token Handling Rules

- Frontend stores the token in memory only (not localStorage, not cookies).
- Token is sent as `Authorization: Bearer <token>` on every API call.
- Frontend uses Firebase SDK's `onAuthStateChanged` + `getIdToken(true)` for auto-refresh.
- Backend NEVER stores raw tokens.

---

## 3. Authorization (RBAC)

### 3.1 Roles

| Role | Permissions |
|------|-------------|
| `student` | Read own profile, interact with reels, get recommendations, view own analytics |
| `admin` | All student permissions + CRUD reels, view all analytics, query audit logs, manage users |
| `demo` | Same as student but restricted to demo data namespace |

### 3.2 Enforcement

```python
# FastAPI dependency injection
def require_role(allowed_roles: list[str]):
    async def checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(403, "Insufficient permissions")
        return current_user
    return checker

# Usage
@router.post("/reels", dependencies=[Depends(require_role(["admin"]))])
async def create_reel(...): ...
```

### 3.3 Resource-Level Authorization

Beyond role checks, every endpoint enforces ownership:

| Resource | Rule |
|----------|------|
| User profile | `user.id == current_user.id` |
| Interactions | `interaction.user_id == current_user.id` |
| Recommendations | `recommendation.user_id == current_user.id` |
| Audit logs | Admin only |

### 3.4 Demo Data Isolation

- Demo users (`role = 'demo'`) can only read/write demo-namespaced resources.
- Demo UUIDs use a fixed prefix for easy identification and cleanup.
- Demo users cannot escalate to `student` or `admin`.

---

## 4. Input Validation

### 4.1 Strategy

All input validation is handled by **Pydantic v2** models with strict type checking.

| Layer | Validation |
|-------|------------|
| **Request body** | Pydantic model with field validators |
| **Path parameters** | UUID format enforcement |
| **Query parameters** | Enum validation, range limits, pagination bounds |
| **File uploads** | Not supported (Reels are URLs, not file uploads) |

### 4.2 SQL Injection Prevention

- All database queries use **SQLAlchemy ORM** with parameterized queries.
- Raw SQL is NEVER used except in migration scripts.
- pgvector queries use SQLAlchemy's operator overloading (`<=>`) which is parameterized.

### 4.3 XSS Prevention

- Frontend uses React's built-in JSX escaping (no `dangerouslySetInnerHTML`).
- API responses are `Content-Type: application/json` — no HTML rendering on the backend.
- User-generated text (display names, etc.) is sanitized before storage.

---

## 5. API Security

### 5.1 CORS

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,   # Explicit allowlist from .env
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
```

- **No wildcard origins** in production.
- Origins are configured via environment variable.

### 5.2 Rate Limiting

| Scope | Limit |
|-------|-------|
| Per-user API calls | 60/minute (configurable) |
| Auth verification | 10/minute |
| Recommendation generation | 10/minute (computationally expensive) |

Implementation: In-memory rate limiter (SlowAPI or custom middleware). Keyed by Firebase UID.

### 5.3 Request Size Limits

| Limit | Value |
|-------|-------|
| Max request body | 1 MB |
| Max bulk import batch | 100 reels |
| Max query result page | 50 items |

### 5.4 Response Headers

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 0          # Deprecated but harmless
Referrer-Policy: strict-origin-when-cross-origin
```

---

## 6. Data Security

### 6.1 Data Classification

| Class | Data | Handling |
|-------|------|----------|
| **Confidential** | Firebase UIDs, email addresses, auth tokens | Encrypted in transit; never logged |
| **Internal** | Interaction history, interest profiles, recommendations | Encrypted in transit; access-controlled |
| **Public** | Reel metadata (title, description, tags, category) | No special handling |

### 6.2 Encryption

| Layer | Mechanism |
|-------|-----------|
| **In Transit** | HTTPS (TLS 1.2+) for all API calls |
| **At Rest** | PostgreSQL disk encryption (managed by host/Docker volume) |
| **Secrets** | `.env` file excluded from VCS; Firebase service account JSON excluded from VCS |

### 6.3 PII Handling

| PII Field | Storage | Retention |
|-----------|---------|-----------|
| Email | PostgreSQL `users` table | Until account deletion |
| Display name | PostgreSQL `users` table | Until account deletion |
| Firebase UID | PostgreSQL `users` table | Until account deletion |
| IP address | `audit_logs` only | 90 days (configurable) |

### 6.4 Data Retention

| Data | Retention |
|------|-----------|
| Interactions | 1 year |
| Recommendations | 6 months |
| Audit logs | 90 days |
| Analytics events | 6 months |
| Demo data | Resettable on demand |

---

## 7. Dependency Security

### 7.1 Supply Chain

| Concern | Mitigation |
|---------|------------|
| Python packages | Pin exact versions in `requirements.txt`; use `pip-audit` |
| NPM packages | Pin via `package-lock.json`; use `npm audit` |
| Docker base images | Use official images with specific tags (not `latest`) |
| Sentence Transformer model | Downloaded from HuggingFace; verify model hash |

### 7.2 Vulnerable Dependency Response

1. `pip-audit` / `npm audit` in CI pipeline.
2. Update or pin to patched version within 48 hours for critical CVEs.
3. Log in audit trail.

---

## 8. Error Handling & Information Disclosure

### 8.1 Error Response Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "details": []
  }
}
```

### 8.2 Rules

- **Never expose stack traces** in production (`APP_DEBUG=false`).
- **Never expose database errors** — map to generic error codes.
- **Never expose internal IDs** in error messages (use correlation IDs instead).
- Log full error details server-side with structured logging.

---

## 9. Audit Logging

### 9.1 What Is Logged

| Event | Fields |
|-------|--------|
| User login | actor_id, IP, timestamp |
| Profile update | actor_id, old_value, new_value |
| Reel created/updated | actor_id, reel_id, changes |
| Interaction recorded | actor_id, reel_id, type |
| Recommendation generated | actor_id, recommendation_ids |
| Admin actions | actor_id, action, target |

### 9.2 Immutability

- Audit log table has **no UPDATE or DELETE** permissions for the application role.
- The database user for the app has `INSERT` only on `audit_logs`.
- A separate read-only role is used for admin queries.

---

## 10. Threat Model Summary

| Threat | Risk | Mitigation |
|--------|------|------------|
| Token theft | Medium | Memory-only storage; short-lived tokens; HTTPS |
| SQL injection | Low | ORM-only queries; parameterized; Pydantic validation |
| XSS | Low | React escaping; JSON-only API; no HTML rendering |
| CSRF | Low | Bearer token auth (not cookies); SameSite irrelevant |
| Privilege escalation | Medium | Server-side RBAC; role stored in DB, not token |
| Data enumeration | Low | UUIDs; ownership checks; no sequential IDs |
| Demo data leakage | Low | Namespace isolation; role-based access |
| Dependency CVE | Medium | Pinned versions; automated auditing |
| Rate abuse | Medium | Per-user rate limiting; request size limits |
