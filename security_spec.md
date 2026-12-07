# Security Specification — Sahabat BK

## 1. Data Invariants
1. Every document ID must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
2. Users cannot self-assign `role: 'guru_bk'` during profile creation or update unless they are verified in `/admins/{uid}` or match the bootstrapped verified admin email.
3. Students (`role: 'siswa'`) can only read/list their own `riasec_results`, `counseling_requests`, `sick_notices`, and `notifications`.
4. Students cannot access or mutate Guru BK management collections (`counselors`, `counselor_slots`, `announcements`, `schools`).
5. Counseling requests must be created with `status: 'menunggu'` and `studentUid == request.auth.uid`; once in terminal state (`disetujui` or `ditolak`), updates are blocked except by admin.
6. Sick notices must be created with `status: 'menunggu'` and `studentUid == request.auth.uid`; only Guru BK/Admin can transition `status` to `'diterima'` (terminal).
7. Timestamps `createdAt` and `updatedAt` must equal `request.time`; `createdAt` and `studentUid` are immutable after creation.

## 2. Dirty Dozen Adversarial Payloads
1. **Privilege Escalation**: Student sends `{ uid: studentUid, role: "guru_bk", ... }` on `/users/{studentUid}` -> DENIED.
2. **Shadow Field Injection**: Student sends `counseling_requests` with extra field `isApprovedOverride: true` -> DENIED (`hasOnly`).
3. **Email Spoofing**: Unverified email token (`email_verified: false`) attempts write -> DENIED.
4. **Cross-Student Read/List**: Student A queries `riasec_results` without `where('studentUid', '==', uid)` or attempts to `get` Student B's doc -> DENIED.
5. **Sick Notice Tampering**: Student updates own `sick_notices` doc to `status: "diterima"` -> DENIED.
6. **Slot Hijacking**: Student tries to create or delete `/counselor_slots/{slotId}` -> DENIED.
7. **Announcement Spoofing**: Student tries to publish `/announcements/{id}` -> DENIED.
8. **ID Poisoning**: Client writes to `/counseling_requests/invalid id with spaces and 2000 chars...` -> DENIED (`isValidId`).
9. **Timestamp Forgery**: Client submits backdated `createdAt` instead of `request.time` -> DENIED.
10. **Terminal State Mutation**: Attempting to update a `counseling_requests` document whose `status` is already `'disetujui'` or `'ditolak'` -> DENIED.
11. **Value Poisoning**: Updating `counseling_requests.counselorNote` with a 1MB string -> DENIED (`size() <= 400`).
12. **Blanket List Scraping**: Unscoped `list` on `/users` or `/sick_notices` by student -> DENIED.
