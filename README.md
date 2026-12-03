# kiroween2026
Kiroween 2026 demo: Kiro builds a feature, says done; the Zombie Handoff Power shows it isn't.

## Refund approval

`src/refund-approval.js` decides whether a refund request is approved, needs a supervisor, or is rejected. Plain Node.js, no dependencies.

```js
const { decideRefund } = require('./src/refund-approval');

decideRefund({
  amount: 150,
  currency: 'USD',
  originalPaymentMethod: 'card_1234',
  destination: 'card_1234',
  supervisorApproved: false,
});
// { decision: 'needs-approval', reason: 'Refunds over 100 USD need supervisor approval' }
```

Returns `{ decision, reason }` where `decision` is `approve`, `needs-approval` or `reject`. Checks run in this order, and the first match wins:

1. Invalid request, non-numeric amount, or amount <= 0: `reject`
2. Currency other than USD: `reject`
3. Missing original method, or destination not equal to it: `reject`
4. Amount over 100 and `supervisorApproved` is not exactly `true`: `needs-approval`
5. Otherwise: `approve`

Because rejection checks run first, supervisor approval never overrides a bad amount or destination. Exactly 100 does not need approval.

### Assumptions
- The $100 threshold is in USD, so only USD is supported. Other currencies are rejected rather than converted.
- Payment methods are opaque string identifiers compared with strict equality.

### Tests

```
npm test
```
