# Security Specification (Payload-First TDD)

## Data Invariants
1. **Menu & Pricing Authority**: Only verified admins (`berethassan@gmail.com` or `/admins/{uid}`) may create, update, or delete `/categories`, `/menuItems`, `/deliveryAreas`, `/discounts`, and `/siteSettings`.
2. **No Self-Verified Payments or Instant Completion**: Client-created orders MUST initialize with `orderStatus == 'order_received'` and `paymentStatus in ['pending_cod', 'pending_verification']`. Never accept `paid` or `delivered` on creation.
3. **Atomic Order + Tracking Snapshot**: Creating an `/orders/{orderId}` document must atomically create its matching `/orderTracking/{trackingLookupHash}` snapshot (`existsAfter`) so order tracking never diverges.
4. **PII Isolation**: Customer phone numbers, emails, and street addresses in `/orders` and `/users` are strictly unreadable by other customers or anonymous visitors. Public tracking queries `/orderTracking/{lookupKey}` only by exact cryptographic hash (`orderRef + normalizedPhone` or secret `trackingToken`), never via `list`.
5. **No Discount Scraping**: `/discounts/{codeId}` permits single-document `get` by exact promo code, but forbids `list` to non-admins.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must match `request.time`.

## Dirty Dozen Adversarial Payloads
1. Anonymous user attempts `create` on `/menuItems/999` -> DENIED (not admin).
2. Signed-in customer attempts `create` on `/orders/o1` with `paymentStatus: 'paid'` -> DENIED (invalid initial paymentStatus).
3. Signed-in customer attempts `create` on `/orders/o1` with `orderStatus: 'delivered'` -> DENIED (invalid initial orderStatus).
4. Attacker creates `/orders/o1` with `userId: 'other-user-uid'` -> DENIED (`userId` must match `request.auth.uid`).
5. Attacker creates `/orders/o1` with an extra ghost field `isFree: true` -> DENIED (`hasOnly` check).
6. Customer updates `/orders/o1` to change `totalPkr: 1` or `orderStatus: 'confirmed'` -> DENIED (only admins may update orders).
7. Unauthenticated user attempts `list` on `/orders` or `/inquiries` -> DENIED.
8. Authenticated non-admin attempts `get` on another user's `/users/{otherUid}` -> DENIED.
9. Attacker attempts `list` on `/orderTracking` to scrape all orders -> DENIED (`allow list: if isAdmin()`).
10. Attacker passes 1KB junk string as document ID `{orderId}` -> DENIED (`isValidId` max 128 chars, alphanumeric/hyphen/underscore).
11. Unverified email user attempts admin write -> DENIED (`email_verified == true` required).
12. Attacker creates `/inquiries/inq1` with `status: 'responded'` and fake `createdAt` -> DENIED (`status == 'new'` and `createdAt == request.time`).
