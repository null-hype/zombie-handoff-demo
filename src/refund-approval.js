'use strict';

const SUPERVISOR_THRESHOLD = 100;
const SUPPORTED_CURRENCY = 'USD';

const Decision = Object.freeze({
  APPROVE: 'approve',
  NEEDS_APPROVAL: 'needs-approval',
  REJECT: 'reject',
});

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';

/**
 * @param {object} request
 * @param {number} request.amount
 * @param {string} request.currency
 * @param {string} request.originalPaymentMethod
 * @param {string} request.destination
 * @param {boolean} request.supervisorApproved
 * @returns {{decision: string, reason: string}}
 */
function decideRefund(request) {
  const r = request;
  if (r === null || typeof r !== 'object') {
    return reject('Request must be an object.');
  }
  if (typeof r.amount !== 'number' || !Number.isFinite(r.amount)) {
    return reject('Amount must be a finite number.');
  }
  if (r.amount <= 0) {
    return reject('Amount must be greater than zero.');
  }
  if (r.currency !== SUPPORTED_CURRENCY) {
    return reject(`Unsupported currency; only ${SUPPORTED_CURRENCY} is handled.`);
  }
  if (!isNonEmptyString(r.originalPaymentMethod) || !isNonEmptyString(r.destination)) {
    return reject('Original payment method and destination are required.');
  }
  if (r.destination !== r.originalPaymentMethod) {
    return reject('Refunds can only go to the original payment method.');
  }
  if (r.amount > SUPERVISOR_THRESHOLD && r.supervisorApproved !== true) {
    return {
      decision: Decision.NEEDS_APPROVAL,
      reason: `Refunds over ${SUPERVISOR_THRESHOLD} ${SUPPORTED_CURRENCY} need supervisor approval.`,
    };
  }
  return { decision: Decision.APPROVE, reason: 'Refund meets all rules.' };
}

function reject(reason) {
  return { decision: Decision.REJECT, reason };
}

module.exports = { decideRefund, Decision, SUPERVISOR_THRESHOLD };
