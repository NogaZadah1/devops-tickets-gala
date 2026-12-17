'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { checkout, BadRequest } = require('../src/checkout');
const { eventFor } = require('../src/event');

const event = eventFor(process.env.OFFICE_ID || 'T-0000');

test('R2: a ticket with no kind is a regular ticket, and costs 90', () => {
  assert.deepEqual(checkout({}, event), { kind: 'regular', price: 90 });
});

test("R2: a vip ticket's price", () => {
  assert.equal(checkout({ kind: 'vip' }, event).price, 250);
});

test('R3: an unknown kind is refused', () => {
  assert.throws(() => checkout({ kind: 'gold' }, event), BadRequest);
});

test("R4: the concert's code takes 20% off, any other code nothing", () => {
  assert.equal(
    checkout({ kind: 'vip', promo: event.promo }, event).price,
    200
  );
  assert.equal(
    checkout({ kind: 'vip', promo: 'NOT-A-CODE' }, event).price,
    250
  );
});