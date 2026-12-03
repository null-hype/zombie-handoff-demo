# kiroween2026
Kiroween 2026 demo: Kiro builds a feature, says done; the Zombie Handoff Power shows it isn't.

## Refund approval

Decides whether a refund request is approved, needs supervisor approval, or is rejected. Plain Node.js, no dependencies.

```js
const { decideRefund } = require('./src/refund-approval');

decideRefund({
  amount: 150,
  currency: 'USD',
  originalPaymentMethod: 'card_1234',
  requestedDestination: 'card_1234',
  supervisorApproved: false,
});
// { decision: 'needs-approval', reason: 'Refunds over 100 USD need supervisor approval' }
```

Rules, checked in this order:
1. Amount must be a finite number greater than zero, else `reject`.
2. Currency must be `USD` (no conversion), else `reject`.
3. The destination must equal the original payment method, else `reject`.
4. Over 100 without `supervisorApproved === true` gives `needs-approval`.
5. Otherwise `approve`.

Run tests with `npm test` (Node 18+). The spec is in `.kiro/specs/refund-approval/`.
