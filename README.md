# kiroween2026
Kiroween 2026 demo: Kiro builds a feature, says done; the Zombie Handoff Power shows it isn't.

## Refund approval module

`src/refund-approval.js` decides whether a refund request is approved, needs a supervisor, or is rejected. No dependencies.

```js
const { decideRefund } = require('./src/refund-approval');

decideRefund({
  amount: 150,
  currency: 'USD',
  originalPaymentMethod: 'card_1234',
  destination: 'card_1234',
  supervisorApproved: false,
});
// { decision: 'needs-approval', reason: '...' }
```

Rules, checked in this order:

1. Amount must be a finite number greater than zero, otherwise `reject`.
2. Currency must be `USD`, otherwise `reject`.
3. Destination must equal the original payment method (strict string match), otherwise `reject`. A supervisor cannot override this.
4. Amount over 100 without `supervisorApproved === true` gives `needs-approval`.
5. Otherwise `approve`.

Assumptions: the $100 threshold only makes sense for USD, so other currencies are rejected until a conversion policy exists. Exactly 100 does not need approval.

Run tests: `npm test` (Node 18+).
