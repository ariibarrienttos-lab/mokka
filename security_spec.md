# M★kka Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path in Firestore is denied for both reads and writes.
2. **Public vs. Private Isolation**:
   - `/products/{productId}`: Only documents with `activo == true` are publicly readable/listable. Inactive/draft products and all mutations are restricted strictly to verified Admins.
   - `/settings/store`: Only the single document `store` is publicly readable (`get`) for non-sensitive storefront display (store name, Metro stations, public transfer details, Mercado Pago link). `list` and all writes are strictly Admin-only.
   - `/orders/{orderId}`: Contains customer PII (`nombre`, `correo`, `telefono`, `rut`, `direccion`). Guests may ONLY `create` a new order in initial state `estado == 'pendiente'` with strict schema validation and server timestamp enforcement (`createdAt == request.time`, `updatedAt == request.time`). Reading, listing, updating, or deleting orders is strictly Admin-only.
   - `/orders/{orderId}/assets/{assetId}`: Contains customer custom design photos and payment receipts. `create` requires the parent order document to already exist AND still be in `estado == 'pendiente'` (Master Gate + Consistency Invariant), with each asset strictly bounded under 450 KB. Reading, listing, and deleting assets is strictly Admin-only; updates are forbidden.
   - `/admins/{uid}`: Strictly Admin-only. Bootstrap admin is `arii.barrienttos@gmail.com` with `request.auth.token.email_verified == true`.
3. **Immutability & Temporal Integrity**:
   - `createdAt` is always verified against `request.time` on create and locked immutable (`incoming().createdAt == existing().createdAt`) on update.
   - `updatedAt` is always verified against `request.time` on create and update.
   - Order `codigo`, `subtotal`, `costoEnvio`, `total`, and customer fields cannot be mutated after creation; Admin updates are restricted via `affectedKeys().hasOnly(['estado', 'notaAdmin', 'updatedAt'])`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof**: Auth token claims `email: 'arii.barrienttos@gmail.com'` with `email_verified: false` attempting to list `/orders`. -> MUST DENY.
2. **PII Order Scraping**: Authenticated non-admin user attempting `get` or `list` on `/orders` or `/orders/{id}/assets`. -> MUST DENY.
3. **Order Status Shortcutting on Create**: Guest attempting to create an order with `estado: 'pagado'` instead of `'pendiente'`. -> MUST DENY.
4. **Shadow Field Injection on Order Create**: Guest sending an extra field `descuentoAdmin: 99999` or `isVerified: true` on `/orders/{orderId}`. -> MUST DENY.
5. **Orphaned Asset Write**: Guest attempting to create `/orders/nonexistent-order/assets/a1` when parent order does not exist. -> MUST DENY.
6. **Post-Payment Asset Injection**: Guest attempting to upload a new asset into an order whose parent `estado` is `'pagado'` or `'entregado'`. -> MUST DENY.
7. **Resource Exhaustion / Oversized Payload**: Guest sending a 600 KB `dataUrl` or 500-char `orderId` or 100-item array. -> MUST DENY.
8. **Backdated Timestamp Spoofing**: Client creating a product or order with a fake client timestamp instead of `serverTimestamp()` (`request.time`). -> MUST DENY.
9. **Draft Product Leak**: Public user attempting `get` or `list` on a `/products/{id}` document where `activo: false`. -> MUST DENY.
10. **Non-Admin Product Price Tampering**: Authenticated non-admin attempting to update `/products/luna` price to `1`. -> MUST DENY.
11. **Self-Assigned Admin Escalation**: Authenticated non-admin attempting to create `/admins/{theirUid}` with `role: 'admin'`. -> MUST DENY.
12. **Admin Immutable Field Tampering**: Admin attempting to overwrite `codigo` or `createdAt` on an existing order instead of only `['estado', 'notaAdmin', 'updatedAt']`. -> MUST DENY.
