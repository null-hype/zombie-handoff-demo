# Design: Refund Approval

## Overview
One pure function, `decideRefund(request)`, in `src/refund-approval.js` (CommonJS). No I/O, no state, no dependencies.

## Interface
```js
decideRefund({ amount, currency, originalPaymentMethod, requestedDestination, supervisorApproved })
  // => { decision: 'approve' | 'needs-approval' | 'reject', reason: string }
```
Exports: `decideRefund`, `DECISIONS`, `SUPERVISOR_THRESHOLD` (100).

## Evaluation order
Rejections first, so an invalid request never reaches the approval gate.
1. Request is not an object -> reject.
2. `amount` not a finite number, or <= 0 -> reject.
3. `currency !== 'USD'` -> reject.
4. Original method or destination missing/empty, or not equal -> reject.
5. `amount > 100` and `supervisorApproved !== true` -> needs-approval.
6. Otherwise -> approve.

## Decisions
- Strict `=== true` for approval, so truthy strings like `"false"` cannot approve.
- Never throws on bad input; returns `reject`.
- Floating-point: amounts are compared as given. Callers pass decimal dollars; the boundary (100 vs 100.01) behaves as expected.

## Testing (node:test)
`test/refund-approval.test.js` covers each requirement: non-positive and invalid amounts, destination mismatch (including with approval and large amounts), threshold boundary (100, 100.01), approval true/false/truthy-non-boolean, currency, malformed input, and precedence. Run with `node --test`.
