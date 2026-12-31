import assert from 'node:assert/strict'
import test from 'node:test'
import { canListDashboardSite } from './dashboard-site-visibility.ts'

test('dashboard lists owned sites and sites explicitly shared with the account only', () => {
  assert.equal(canListDashboardSite('owner', 'owner', false), true)
  assert.equal(canListDashboardSite('collaborator', 'owner', true), true)
  assert.equal(canListDashboardSite('super-admin', 'another-owner', false), false)
})
