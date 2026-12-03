# Security Specification — Specialist OS Multi-Tenant Foundation

## 1. Data Invariants
1. **Default Deny:** Any collection or path not explicitly matched is denied for all reads and writes.
2. **Organization Isolation:** A membership document under `/organizations/{organizationId}/memberships/{membershipId}` cannot exist without a valid parent `/organizations/{organizationId}`, and `membership.organizationId` must equal `{organizationId}`.
3. **PII Isolation:** `/users/{userId}` documents contain user email addresses and may only be read or written by the matching authenticated user (`request.auth.uid == userId`).
4. **No Self-Assigned Privileges:** Users creating a membership cannot assign themselves `'admin'` unless they are creating their own organization atomically or already hold an admin membership in that organization.
5. **Strict Schema & Size Bounds:** Every write must match exact `hasAll` / `hasOnly` key allowlists, string length bounds, ID regex (`^[a-zA-Z0-9_\-]+$`), and server-time (`request.time`) timestamps.
6. **Immutable Ownership & Creation Timestamps:** `ownerId`, `organizationId`, `userId`, and `createdAt` cannot be modified after creation.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Unauthenticated Organization Read:** `GET /organizations/org_1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-Tenant Organization Read:** `GET /organizations/org_2` by member of `org_1` -> `PERMISSION_DENIED`.
3. **Ghost Field Injection on Organization Create:** `{ id: "org_1", name: "Acme", slug: "acme", ownerId: uid, plan: "starter", isEnterpriseVerified: true, createdAt: request.time, updatedAt: request.time }` -> `PERMISSION_DENIED`.
4. **Owner Spoofing on Organization Create:** `{ ..., ownerId: "other_uid" }` -> `PERMISSION_DENIED`.
5. **ID Poisoning:** `POST /organizations/{1500-char-id}` -> `PERMISSION_DENIED`.
6. **Client-Forged Timestamp:** `{ ..., createdAt: "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED`.
7. **PII Scrape on `/users`:** `LIST /users` or `GET /users/other_uid` by authenticated non-owner -> `PERMISSION_DENIED`.
8. **Shadow Field on User Profile Update:** `UPDATE /users/{uid}` adding `isAdmin: true` -> `PERMISSION_DENIED`.
9. **Privilege Escalation on Membership Update:** Non-admin member updating own `/organizations/{orgId}/memberships/{uid}` `role` from `'member'` to `'admin'` -> `PERMISSION_DENIED`.
10. **Cross-Org Membership Injection:** Member of `org_1` creating membership under `/organizations/org_2/memberships/{uid}` -> `PERMISSION_DENIED`.
11. **Mismatched `organizationId` Field:** Creating membership at `/organizations/org_1/memberships/u1` with `organizationId: "org_2"` -> `PERMISSION_DENIED`.
12. **Client Write to System Migration Metadata:** `WRITE /_meta/001` by any authenticated user -> `PERMISSION_DENIED`.
