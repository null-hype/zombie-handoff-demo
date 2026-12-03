'use strict';

const DECISIONS = Object.freeze({
  APPROVE: 'approve',
  NEEDS_APPROVAL: 'needs-approval',
  REJECT: 'reject',
});

const SUPERVISOR_THRESHOLD = 100;
const SUPPORTED_CURRENCY = 'USD';

const result = (decision, reason) => ({ decision, reason });
const reject = (reason) => result(DECISIONS.REJECT, reason);
const isPresent = (v) => typeof v === 'string' && v.length > 0;

function decideRefund(request) {
  if (request === null || typeof request !== 'object') {
    return reject('Invalid request');
  }
  const {
    amount,
    currency,
    originalPaymentMethod,
    requestedDestination,
    supervisorApproved,
  } = request;

  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return reject('Amount must be a finite number');
  }
  if (amount <= 0) {
    return reject('Amount must be greater than zero');
  }
  if (currency !== SUPPORTED_CURRENCY) {
    return reject(`Unsupported currency: only ${SUPPORTED_CURRENCY} is supported`);
  }
  if (!isPresent(originalPaymentMethod) || !isPresent(requestedDestination)) {
    return reject('Original payment method and destination are required');
  }
  if (requestedDestination !== originalPaymentMethod) {
    return reject('Refunds can only go to the original payment method');
  }
  if (amount > SUPERVISOR_THRESHOLD && supervisorApproved !== true) {
    return result(
      DECISIONS.NEEDS_APPROVAL,
      `Refunds over ${SUPERVISOR_THRESHOLD} ${SUPPORTED_CURRENCY} need supervisor approval`
    );
  }
  return result(DECISIONS.APPROVE, 'Refund approved');
}

module.exports = { decideRefund, DECISIONS, SUPERVISOR_THRESHOLD };
