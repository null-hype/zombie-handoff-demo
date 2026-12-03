# Requirements: Refund Approval

## Introduction
A small Node.js module (no dependencies) for support tooling. Given a refund request, it returns one of three decisions: `approve`, `needs-approval`, or `reject`.

A request has: `amount`, `currency`, `originalPaymentMethod`, `requestedDestination`, `supervisorApproved`.

## Assumptions
- The $100 threshold applies to USD. Other currencies are not converted, so they are rejected as unsupported.
- Amounts are in major units (dollars), so exactly 100 does not exceed the threshold.
- Payment methods and destinations are opaque identifiers compared by exact string equality.

## Requirements

### 1. Reject non-positive amounts
**User story:** As a support lead, I want zero and negative refunds rejected so that bad data never pays out.
1. WHEN `amount` is zero or negative THEN the decision SHALL be `reject`.
2. WHEN `amount` is not a finite number (NaN, Infinity, string, missing) THEN the decision SHALL be `reject`.

### 2. Refund only to the original payment method
**User story:** As a finance owner, I want refunds to return only to the original payment method to limit fraud.
1. WHEN `requestedDestination` differs from `originalPaymentMethod` THEN the decision SHALL be `reject`, regardless of amount or supervisor approval.
2. WHEN either value is missing or empty THEN the decision SHALL be `reject`.

### 3. Supervisor approval over $100
**User story:** As a support lead, I want large refunds gated by a supervisor.
1. WHEN `amount` is greater than 100 and `supervisorApproved` is not `true` THEN the decision SHALL be `needs-approval`.
2. WHEN `amount` is greater than 100 and `supervisorApproved` is `true` THEN the decision SHALL be `approve`.
3. WHEN `amount` is between 0 (exclusive) and 100 (inclusive) and rules 1 and 2 pass THEN the decision SHALL be `approve`.
4. Only the boolean `true` counts as approval.

### 4. Currency
1. WHEN `currency` is not `USD` THEN the decision SHALL be `reject` with an unsupported-currency reason.

### 5. Result shape and precedence
1. The result SHALL be `{ decision, reason }` with a human-readable reason.
2. Rejection rules take precedence over `needs-approval`: a request that is invalid or goes to the wrong destination is never `needs-approval`.
3. A missing or non-object request SHALL be rejected, not throw.
