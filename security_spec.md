# Security Specification — Personal Website & Admin CMS

## Data Invariants
1. **Admin Authority**: Only a verified Firebase Auth user whose email matches `x.fahim.shahriar@gmail.com` (`email_verified == true`) OR whose UID exists in `/admins/{uid}` can create, edit, or delete profile/posts/gallery/videos/articles or read/manage `/messages`.
2. **Public Catalog Scoping**: Unauthenticated visitors may `get` `/site_profile/main` and `get`/`list` documents in `/posts`, `/gallery`, `/videos`, `/articles` ONLY when `resource.data.published == true`. Drafts (`published == false`) are strictly admin-only.
3. **PII Isolation**: `/messages/{messageId}` stores visitor names and emails. Anyone may `create` a strictly validated unread message (`read == false`, `createdAt == request.time`), while `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
4. **Immutable Audit Fields**: `authorUid` and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Schema & Bounds**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), exact types, and bounded string lengths matching `firebase-blueprint.json`. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.

## Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated `setDoc` to `/site_profile/main`
2. Authenticated non-admin (`other@example.com`, verified) creating a document in `/posts`
3. Spoofed admin email (`x.fahim.shahriar@gmail.com` with `email_verified: false`) writing to `/articles`
4. Shadow field injection on `/posts` create (`{ ..., isSuperAdmin: true }`)
5. Non-admin `getDocs` on `/messages` (PII scraping attempt)
6. Unauthenticated `list` on `/posts` without `where('published', '==', true)` (draft exposure)
7. Oversized ID poisoning (`/posts/<150-char-id>`)
8. Oversized string value poisoning on `/messages` (`message`: 10,000 chars)
9. Forged client timestamp on `/messages` create (`createdAt: 2020-01-01`)
10. Message creation with `read: true` instead of `read: false`
11. Admin `update` on `/posts` attempting to mutate `authorUid` or `createdAt`
12. Non-admin writing to `/admins/{uid}` for self-privilege escalation
