import assert from 'node:assert/strict'
import test from 'node:test'
import { midnightIn, newYearDefaults, normalizeNewYear, publicNewYear } from './new-year.ts'

test('legacy sites do not enable the optional New Year experience by default', () => {
  assert.equal(normalizeNewYear(null).enabled, false)
})

test('New Year midnight is calculated in the recipient time zone', () => {
  assert.equal(midnightIn('2027-01-01', 'Pacific/Auckland'), Date.UTC(2026, 11, 31, 11))
})

test('secret messages are withheld until the configured midnight', () => {
  const settings = { ...newYearDefaults, enabled: true, secretMessage: 'À minuit' }
  const target = midnightIn(settings.date, 'Europe/Paris')
  assert.equal(publicNewYear(settings, 'Europe/Paris', target - 1).secretMessage, '')
  assert.equal(publicNewYear(settings, 'Europe/Paris', target).secretMessage, 'À minuit')
})

test('disabled experiences do not expose saved public settings after midnight', () => {
  const settings = { ...newYearDefaults, enabled: false, accent: '#123456', secretMessage: 'Ne pas révéler' }
  assert.deepEqual(publicNewYear(settings, 'UTC', Date.UTC(2028, 0, 1)), newYearDefaults)
})

test('invalid calendar dates normalize to the configured default', () => {
  assert.equal(normalizeNewYear({ date: '2027-02-31' }).date, newYearDefaults.date)
})
