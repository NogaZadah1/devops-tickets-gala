'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startOffice } = require('./office');
const { eventFor } = require('../src/event');

const event = eventFor(process.env.OFFICE_ID || 'T-0000');

test('R1: every purchase gets the next number', async (t) => {
  const office = await startOffice(t);
  const a = await office.buy('ann');
  const b = await office.buy('ben');

  assert.equal(a.status, 200);
  assert.equal(b.body.ticket, a.body.ticket + 1);
});

test('R3: an unknown kind gets an error, and nothing is sold', async (t) => {
  const office = await startOffice(t);
  const r = await office.buy('gil', { kind: 'gold' });

  assert.equal(r.status, 400);
  assert.equal((await office.get('/stats')).body.sold, 0);
});

test('R4: another code takes nothing off', async (t) => {
  const office = await startOffice(t);
  const r = await office.buy('dov', {
    kind: 'vip',
    promo: 'NOT-A-CODE'
  });

  assert.equal(r.body.price, 250);
});

test('R5: a restart keeps the tickets, the last number and the revenue', async (t) => {
  const office = await startOffice(t);

  await office.buy('ann');
  await office.buy('ben', { kind: 'vip', promo: event.promo });

  const before = (await office.get('/stats')).body;

  await office.restart();

  const after = (await office.get('/stats')).body;

  assert.deepEqual(
    [after.sold, after.last, after.revenue],
    [before.sold, before.last, before.revenue]
  );
  assert.equal(after.revenue, 290);
});