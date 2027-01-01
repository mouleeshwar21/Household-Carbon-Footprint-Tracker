# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A `/users/{userId}` document contains PII (`email`) and household configuration. It can ONLY be read (`get`), created, updated, or deleted by the authenticated user whose `request.auth.uid == userId` AND whose email is verified (`request.auth.token.email_verified == true`).
2. **No Blanket Reads or Collection Listing**: `allow list` on `/users` is strictly denied (`if false`) so no user can enumerate or scrape other households.
3. **Immutable Identity & Creation Timestamp**: `uid` must always equal `request.auth.uid` and `userId`. On update, `uid` and `createdAt` must remain unchanged (`incoming().uid == existing().uid` and `incoming().createdAt == existing().createdAt`).
4. **Temporal Integrity**: `createdAt` must equal `request.time` on `create`, and `updatedAt` must equal `request.time` on both `create` and `update`.
5. **Volumetric & Schema Bounds**: Every string field enforces strict `.size()` bounds matching `firebase-blueprint.json`, numeric fields (`members`, `sizeM2`) enforce numeric ranges, and `hasAll` / `hasOnly` block any shadow fields.

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated Write**: `auth = null`, creating `/users/user_1` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `auth = { uid: 'user_1', token: { email_verified: false } }` -> `PERMISSION_DENIED`.
3. **Cross-User PII Read**: `auth = { uid: 'attacker_1', token: { email_verified: true } }` reading `/users/victim_1` -> `PERMISSION_DENIED`.
4. **User Enumeration (`list`)**: `auth = { uid: 'user_1', token: { email_verified: true } }` listing `/users` -> `PERMISSION_DENIED`.
5. **UID Spoofing on Create**: `auth.uid = 'user_1'`, creating `/users/user_1` with `uid: 'user_2'` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Create**: Payload includes undeclared `"isAdmin": true` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection on Update**: Update payload adds `"role": "superadmin"` -> `PERMISSION_DENIED`.
8. **Oversized String ("Denial of Wallet")**: `householdName` length > 100 chars -> `PERMISSION_DENIED`.
9. **Invalid Enum Value**: `unitSystem: "galactic"` -> `PERMISSION_DENIED`.
10. **Out-of-Bounds Numeric Value**: `members: 999` or `members: 0` -> `PERMISSION_DENIED`.
11. **Forged Client Timestamp on Create**: `createdAt` not matching `request.time` -> `PERMISSION_DENIED`.
12. **Mutating Immutable `createdAt` on Update**: `incoming().createdAt != existing().createdAt` -> `PERMISSION_DENIED`.
