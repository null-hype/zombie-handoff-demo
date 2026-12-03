'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { decideRefund, Decision } = require('../src/refund-approval');

const base = {
  amount: 50,
  currency: 'USD',
  originalPaymentMethod: 'card_1234',
  destination: 'card_1234',
  supervisorApproved: false,
};
const decide = (o) => decideRefund({ ...base, ...o }).decision;

test('approves small refund to original method', () => {
  assert.equal(decide({}), Decision.APPROVE);
});

test('approves exactly 100 without supervisor', () => {
  assert.equal(decide({ amount: 100 }), Decision.APPROVE);
});

test('over 100 needs approval when not approved', () => {
  assert.equal(decide({ amount: 100.01 }), Decision.NEEDS_APPROVAL);
});

test('over 100 is approved with supervisor approval', () => {
  assert.equal(decide({ amount: 500, supervisorApproved: true }), Decision.APPROVE);
});

test('only literal true counts as supervisor approval', () => {
  assert.equal(decide({ amount: 500, supervisorApproved: 'yes' }), Decision.NEEDS_APPROVAL);
});

test('rejects zero, negative, NaN, Infinity and non-number amounts', () => {
  for (const amount of [0, -5, NaN, Infinity, '50', null, undefined]) {
    assert.equal(decide({ amount }), Decision.REJECT, String(amount));
  }
});

test('rejects a different destination, even with supervisor approval', () => {
  assert.equal(decide({ destination: 'card_9999' }), Decision.REJECT);
  assert.equal(
    decide({ amount: 500, supervisorApproved: true, destination: 'bank_1' }),
    Decision.REJECT
  );
});

test('rejects missing payment method or destination', () => {
  assert.equal(decide({ originalPaymentMethod: '', destination: '' }), Decision.REJECT);
  assert.equal(decide({ originalPaymentMethod: undefined, destination: undefined }), Decision.REJECT);
});

test('rejects unsupported currency', () => {
  assert.equal(decide({ currency: 'EUR' }), Decision.REJECT);
});

test('rejects non-object requests', () => {
  assert.equal(decideRefund(null).decision, Decision.REJECT);
  assert.equal(decideRefund(undefined).decision, Decision.REJECT);
});

test('includes a reason', () => {
  assert.ok(decideRefund(base).reason.length > 0);
});
