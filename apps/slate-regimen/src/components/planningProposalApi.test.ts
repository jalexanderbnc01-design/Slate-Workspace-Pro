import assert from 'node:assert/strict';
import test from 'node:test';
import { applyProposal, PlanningRefusal, refusalFromBody } from './planningProposalApi';

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('a refusal keeps the server reasons and the unverified constraints', () => {
  const refusal = refusalFromBody(422, {
    code: 'PLANNING_VALIDATION_FAILED',
    error: 'This proposal no longer passes validation.',
    errors: [{ code: 'STALE_RECORD', message: 'The block changed after this proposal was drafted.' }],
    unverified: [{ constraint: 'dependency', reason: 'predecessor not scheduled' }],
  }, 'Apply failed');
  assert.ok(refusal instanceof PlanningRefusal);
  assert.equal(refusal.code, 'PLANNING_VALIDATION_FAILED');
  assert.equal(refusal.message, 'This proposal no longer passes validation.');
  assert.equal(refusal.reasons[0].code, 'STALE_RECORD');
  assert.equal(refusal.unverified[0].constraint, 'dependency');
});

test('an apply refused with 422 surfaces the server reasons, not a generic status message', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith('/api/auth/local-token')) return jsonResponse({ ok: true, token: 'test-token' }, 200);
    return jsonResponse({
      ok: false,
      code: 'PLANNING_VALIDATION_FAILED',
      error: 'This proposal no longer passes validation.',
      errors: [{ code: 'STALE_RECORD', message: 'The block changed after this proposal was drafted.' }],
      unverified: [],
    }, 422);
  }) as typeof fetch;
  try {
    await assert.rejects(applyProposal('appr-test'), (error: unknown) => {
      assert.ok(error instanceof PlanningRefusal);
      assert.equal(error.message, 'This proposal no longer passes validation.');
      assert.equal(error.reasons.length, 1);
      return true;
    });
  } finally {
    globalThis.fetch = realFetch;
  }
});
