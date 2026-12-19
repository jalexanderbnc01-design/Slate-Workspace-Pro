import assert from 'node:assert/strict';
import test from 'node:test';
import { deriveProposalStatus, LifecycleInput } from './proposalLifecycle';

const base: LifecycleInput = { hasProposal: true, unplacedCount: 0, draftChecksPass: true, phase: 'drafted', approvalStatus: null, refusal: null, results: [] };

test('no proposal has no status', () => {
  assert.equal(deriveProposalStatus({ ...base, hasProposal: false }), null);
});

test('a fully placed, passing draft is ready for approval; a partial draft is a draft', () => {
  assert.equal(deriveProposalStatus(base), 'ready');
  assert.equal(deriveProposalStatus({ ...base, unplacedCount: 1 }), 'draft');
});

test('a failing local check is validation failed', () => {
  assert.equal(deriveProposalStatus({ ...base, draftChecksPass: false }), 'validation_failed');
});

test('an open ledger record is pending approval, and an approved one is approved', () => {
  assert.equal(deriveProposalStatus({ ...base, phase: 'awaiting', approvalStatus: 'PENDING' }), 'pending');
  assert.equal(deriveProposalStatus({ ...base, phase: 'awaiting', approvalStatus: 'APPROVED_ONCE' }), 'approved');
});

test('applying, applied and rejected follow the execution result', () => {
  assert.equal(deriveProposalStatus({ ...base, phase: 'applying' }), 'applying');
  assert.equal(deriveProposalStatus({ ...base, phase: 'applied', results: [{ ok: true }, { ok: true }] }), 'applied');
  assert.equal(deriveProposalStatus({ ...base, phase: 'applied', results: [{ ok: true }, { ok: false }] }), 'execution_failed');
  assert.equal(deriveProposalStatus({ ...base, phase: 'rejected' }), 'rejected');
});

test('a stale record or expired approval is a stale proposal; a rollback is an execution failure', () => {
  assert.equal(deriveProposalStatus({ ...base, phase: 'awaiting', refusal: { code: 'PLANNING_VALIDATION_FAILED', reasonCodes: ['STALE_RECORD'] } }), 'stale');
  assert.equal(deriveProposalStatus({ ...base, refusal: { code: 'PROPOSAL_EXPIRED', reasonCodes: [] } }), 'stale');
  assert.equal(deriveProposalStatus({ ...base, phase: 'awaiting', refusal: { code: 'APPLY_ROLLED_BACK', reasonCodes: [] } }), 'execution_failed');
});

test('a refusal on a conflicting or invalid change is a validation failure', () => {
  assert.equal(deriveProposalStatus({ ...base, phase: 'awaiting', refusal: { code: 'PLANNING_VALIDATION_FAILED', reasonCodes: ['CALENDAR_CONFLICT'] } }), 'validation_failed');
});
