# Sastra (សាស្ត្រា) — Security Specification & Data Invariants

## 1. Data Invariants

1. **Identity Integrity**: Every post, comment, bookmark, public profile, private info record, and seed sentinel must match `request.auth.uid` on creation. Users can never spoof another author's `authorId`.
2. **Verified Contributors Only**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Public vs. Private Isolation (PII)**: Contributor emails and personal preferences live exclusively inside `/users/{userId}/private/info` and are readable/writable only by that owner. Public posts and `/publicProfiles/{userId}` never store email addresses.
4. **Immutable Ownership & Timestamps**: `authorId` and `createdAt` are immutable after creation. Creation requires `createdAt == request.time` and updates require `updatedAt == request.time`.
5. **URL & Payload Safety**: Cover images and gallery entries allow only `https://...` URLs or bundled `/src/assets/images/...` paths (no `javascript:`, `data:`, or arbitrary schemes). Attachments allow only `https://...` or empty string. All strings and arrays have hard `.size()` limits (e.g., `galleryUrls.size() <= 8`, `body.size() <= 20000`, `text.size() <= 1000`).
6. **Atomic Comment Counting**: Creating a comment requires the parent post to exist, have `status == 'published'`, and atomically increment `commentCount` by `1` in the same batch (`getAfter()`).
7. **Admin Protection**: `/admins/{userId}` is never client-writable. Admin email check is strictly gated behind `email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Spoofed Post Author**: Creating a post with `authorId: "victim_uid"` while signed in as `"attacker_uid"` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Creating a post with extra field `isFeatured: true` or `role: "admin"` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Request with `email: "rovistarbot@gmail.com"` and `email_verified: false` attempting admin delete -> `PERMISSION_DENIED`.
4. **Cross-User Private PII Read**: Reading `/users/otherUid/private/info` as a non-owner -> `PERMISSION_DENIED`.
5. **Cross-User Bookmark Write**: Writing `/users/otherUid/bookmarks/post1` -> `PERMISSION_DENIED`.
6. **Oversized ID Poisoning**: Creating `/posts/<200-char-invalid-id!@#>` -> `PERMISSION_DENIED`.
7. **XSS / Unsafe URL Injection**: Setting `coverImageUrl: "javascript:alert(1)"` or `attachmentUrl: "data:text/html,..."` -> `PERMISSION_DENIED`.
8. **Value Poisoning on Update**: Updating a post's `commentCount` to `"999"` (string) or jumping by `+50` -> `PERMISSION_DENIED`.
9. **Client Timestamp Tampering**: Creating a post with backdated `createdAt: "2020-01-01T00:00:00Z"` -> `PERMISSION_DENIED`.
10. **Gallery Array Bomb**: Submitting `galleryUrls` with 25 entries (`> 8`) -> `PERMISSION_DENIED`.
11. **Draft Scraping**: Querying `posts` where `status == 'draft'` belonging to another user -> `PERMISSION_DENIED`.
12. **Self-Admin Escalation**: Writing `/admins/{ownUid}` with `{ active: true }` -> `PERMISSION_DENIED`.
