'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { decideRefund, DECISIONS, SUPERVISOR_THRESHOLD } = require('../src/refund-approval');

const base = (over = {}) => ({
  amount: 50,
  currency: 'USD',
  originalPaymentMethod: 'card_1234',
  requestedDestination: 'card_1234',
  supervisorApproved: false,
  ...over,
});
const decision = (over) => decideRefund(base(over)).decision;

test('approves a small refund to the original method', () => {
  assert.equal(decision(), DECISIONS.APPROVE);
});

test('threshold constant is 100', () => {
  assert.equal(SUPERVISOR_THRESHOLD, 100);
});

test('rejects zero and negative amounts', () => {
  assert.equal(decision({ amount: 0 }), 'reject');
  assert.equal(decision({ amount: -5 }), 'reject');
  assert.equal(decision({ amount: -500, supervisorApproved: true }), 'reject');
});

test('rejects non-finite or non-numeric amounts', () => {
  for (const amount of [NaN, Infinity, -Infinity, '50', null, undefined]) {
    assert.equal(decision({ amount }), 'reject', String(amount));
  }
});

test('rejects a different destination, even with approval or large amount', () => {
  assert.equal(decision({ requestedDestination: 'card_9999' }), 'reject');
  assert.equal(decision({ amount: 500, requestedDestination: 'bank_1', supervisorApproved: true }), 'reject');
  assert.equal(decision({ amount: 500, requestedDestination: 'bank_1' }), 'reject');
});

test('rejects missing or empty payment method or destination', () => {
  assert.equal(decision({ originalPaymentMethod: undefined, requestedDestination: undefined }), 'reject');
  assert.equal(decision({ originalPaymentMethod: '', requestedDestination: '' }), 'reject');
  assert.equal(decision({ requestedDestination: undefined }), 'reject');
});

test('exactly 100 is approved without supervisor', () => {
  assert.equal(decision({ amount: 100 }), 'approve');
});

test('over 100 needs approval without supervisor', () => {
  assert.equal(decision({ amount: 100.01 }), 'needs-approval');
  assert.equal(decision({ amount: 1000 }), 'needs-approval');
});

test('over 100 is approved when supervisor approved', () => {
  assert.equal(decision({ amount: 100.01, supervisorApproved: true }), 'approve');
  assert.equal(decision({ amount: 1000, supervisorApproved: true }), 'approve');
});

test('only boolean true counts as supervisor approval', () => {
  for (const supervisorApproved of ['true', 'false', 1, {}, null, undefined]) {
    assert.equal(decision({ amount: 200, supervisorApproved }), 'needs-approval', String(supervisorApproved));
  }
});

test('rejects unsupported currency', () => {
  assert.equal(decision({ currency: 'EUR' }), 'reject');
  assert.equal(decision({ currency: undefined }), 'reject');
});

test('malformed requests are rejected, not thrown', () => {
  for (const req of [undefined, null, 'x', 42]) {
    assert.equal(decideRefund(req).decision, 'reject');
  }
  assert.equal(decideRefund({}).decision, 'reject');
});

test('every result has a non-empty reason', () => {
  for (const over of [{}, { amount: 0 }, { amount: 200 }]) {
    const r = decideRefund(base(over));
    assert.equal(typeof r.reason, 'string');
    assert.ok(r.reason.length > 0);
  }
});
