# Chitral Bazar Security Specification (Phase 0)

## 1. Data Invariants
1. A `Shop` document must have a valid `id` (`^[a-zA-Z0-9_\-]+$`), belong to `request.auth.uid` (or Admin `ullahashraf177@gmail.com`), and use server `request.time` for `createdAt`/`updatedAt`.
2. A `Product` document cannot exist without an existing parent `Shop` (`exists(/databases/$(database)/documents/shops/$(incoming().shopId))`) owned by the authenticated merchant or Admin.
3. An `Order` contains customer PII (`customerPhone`, `shippingAddress`), so `get` and `list` are strictly restricted to `resource.data.customerUid == request.auth.uid` or Admin (`ullahashraf177@gmail.com` with `email_verified == true`).
4. A `Shipment` document contains zero personal PII (`trackingCode`, `destinationCity`, `destinationCountry`, `carrier`, `currentStage`, `status`) so `get` is permitted by exact `trackingCode`, while `list` is restricted to Admin/owner, and terminal `status == 'delivered'` locks further non-admin updates.

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. **Unverified Admin Email Spoof**: `email == 'ullahashraf177@gmail.com'`, `email_verified == false` -> DENIED.
2. **Shadow Field Injection on Shop Create**: adding `isPlatformOwner: true` -> DENIED by `keys().hasOnly(...)`.
3. **Orphaned Product Write**: `shopId: 'nonexistent-shop'` -> DENIED by `exists(...)`.
4. **Cross-Merchant Product Hijack**: creating a product under another owner's `shopId` -> DENIED by `get(...).data.ownerUid == request.auth.uid`.
5. **PII Order Scrape (`list`)**: unauthenticated or unrelated user listing `/orders` -> DENIED by `resource.data.customerUid == request.auth.uid`.
6. **PII Order Read (`get`)**: unrelated user reading `/orders/order-123` -> DENIED.
7. **ID Poisoning**: `shopId` of 1,500 characters or containing `/` -> DENIED by `isValidId()`.
8. **Timestamp Forgery**: client passing future `createdAt` instead of `request.time` -> DENIED.
9. **Immutable Owner Tampering**: updating `ownerUid` on an existing `Shop` or `Product` -> DENIED.
10. **Terminal Order/Shipment Mutation**: non-admin mutating a `delivered` order/shipment -> DENIED.
11. **Value Poisoning**: setting `pricePkr: -500` or `pricePkr: "free"` -> DENIED by type and range validation.
12. **Client-Delegated List on Shipments**: unauthenticated user running `list` on `/shipments` -> DENIED.
