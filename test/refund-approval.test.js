'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { decideRefund, DECISIONS } = require('../src/refund-approval');

const base = {
  amount: 50,
  currency: 'USD',
  originalPaymentMethod: 'card_1234',
  destination: 'card_1234',
  supervisorApproved: false,
};
const decide = (overrides) => decideRefund({ ...base, ...overrides });

test('approves a small refund to the original method', () => {
  assert.equal(decide({}).decision, DECISIONS.APPROVE);
});

test('approves exactly 100 without supervisor approval', () => {
  assert.equal(decide({ amount: 100 }).decision, DECISIONS.APPROVE);
});

test('over 100 without approval needs approval', () => {
  assert.equal(decide({ amount: 100.01 }).decision, DECISIONS.NEEDS_APPROVAL);
  assert.equal(decide({ amount: 500 }).decision, DECISIONS.NEEDS_APPROVAL);
});

test('over 100 with supervisor approval is approved', () => {
  assert.equal(decide({ amount: 500, supervisorApproved: true }).decision, DECISIONS.APPROVE);
});

test('only boolean true counts as supervisor approval', () => {
  for (const v of ['true', 1, 'yes', undefined, null]) {
    assert.equal(decide({ amount: 500, supervisorApproved: v }).decision, DECISIONS.NEEDS_APPROVAL);
  }
});

test('rejects zero and negative amounts, even with approval', () => {
  for (const amount of [0, -0, -1, -500]) {
    assert.equal(decide({ amount, supervisorApproved: true }).decision, DECISIONS.REJECT);
  }
});

test('rejects non-numeric or non-finite amounts', () => {
  for (const amount of ['50', null, undefined, NaN, Infinity, -Infinity]) {
    assert.equal(decide({ amount }).decision, DECISIONS.REJECT);
  }
});

test('rejects a destination different from the original method, even with approval', () => {
  assert.equal(decide({ destination: 'card_9999' }).decision, DECISIONS.REJECT);
  assert.equal(decide({ destination: 'bank_1', amount: 500, supervisorApproved: true }).decision, DECISIONS.REJECT);
});

test('rejects a missing destination or original method', () => {
  assert.equal(decide({ destination: undefined }).decision, DECISIONS.REJECT);
  assert.equal(decide({ originalPaymentMethod: '', destination: '' }).decision, DECISIONS.REJECT);
  assert.equal(decide({ originalPaymentMethod: undefined, destination: undefined }).decision, DECISIONS.REJECT);
});

test('rejects unsupported currencies', () => {
  assert.equal(decide({ currency: 'EUR' }).decision, DECISIONS.REJECT);
  assert.equal(decide({ currency: undefined }).decision, DECISIONS.REJECT);
});

test('rejects a missing or malformed request', () => {
  for (const req of [undefined, null, 'x', 5]) {
    assert.equal(decideRefund(req).decision, DECISIONS.REJECT);
  }
});

test('every result has a reason', () => {
  for (const o of [{}, { amount: 500 }, { amount: 0 }]) {
    assert.equal(typeof decide(o).reason, 'string');
  }
});
