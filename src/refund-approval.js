'use strict';

const APPROVAL_THRESHOLD = 100;
const SUPPORTED_CURRENCY = 'USD';

const DECISIONS = Object.freeze({
  APPROVE: 'approve',
  NEEDS_APPROVAL: 'needs-approval',
  REJECT: 'reject',
});

const result = (decision, reason) => ({ decision, reason });

/**
 * Decide what to do with a refund request.
 *
 * @param {object} request
 * @param {number} request.amount                 Refund amount, in major units (e.g. dollars).
 * @param {string} request.currency               Only "USD" is supported.
 * @param {string} request.originalPaymentMethod  Identifier of the method used for the original payment.
 * @param {string} request.destination            Identifier of the requested refund destination.
 * @param {boolean} request.supervisorApproved    Whether a supervisor has approved this refund.
 * @returns {{decision: 'approve'|'needs-approval'|'reject', reason: string}}
 */
function decideRefund(request) {
  if (request === null || typeof request !== 'object') {
    return result(DECISIONS.REJECT, 'Invalid request');
  }
  const { amount, currency, originalPaymentMethod, destination, supervisorApproved } = request;

  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return result(DECISIONS.REJECT, 'Amount must be a finite number');
  }
  if (amount <= 0) {
    return result(DECISIONS.REJECT, 'Amount must be greater than zero');
  }
  if (currency !== SUPPORTED_CURRENCY) {
    return result(DECISIONS.REJECT, `Unsupported currency: only ${SUPPORTED_CURRENCY} is supported`);
  }
  if (!isNonEmptyString(originalPaymentMethod)) {
    return result(DECISIONS.REJECT, 'Original payment method is required');
  }
  if (destination !== originalPaymentMethod) {
    return result(DECISIONS.REJECT, 'Refund must go back to the original payment method');
  }
  if (amount > APPROVAL_THRESHOLD && supervisorApproved !== true) {
    return result(DECISIONS.NEEDS_APPROVAL, `Refunds over ${APPROVAL_THRESHOLD} ${SUPPORTED_CURRENCY} need supervisor approval`);
  }
  return result(DECISIONS.APPROVE, 'Refund approved');
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

module.exports = { decideRefund, DECISIONS, APPROVAL_THRESHOLD };
