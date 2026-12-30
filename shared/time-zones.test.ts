import assert from 'node:assert/strict'
import test from 'node:test'
import { getTimeZoneGroups, isValidTimeZone } from './time-zones.ts'

test('time zone options cover the runtime IANA list and include UTC offsets', () => {
  const options = getTimeZoneGroups('fr', Date.UTC(2027, 0, 1)).flatMap(group => group.options)
  const identifiers = new Set(options.map(option => option.value))

  assert.ok(identifiers.has('UTC'))
  assert.ok(identifiers.has('Europe/Paris'))
  assert.ok(identifiers.has('America/New_York'))
  assert.ok(options.find(option => option.value === 'Europe/Paris')?.label.includes('UTC'))
  assert.ok(options.length > 300)
})

test('time zone validation accepts IANA zones and rejects invalid values', () => {
  assert.equal(isValidTimeZone('Europe/Paris'), true)
  assert.equal(isValidTimeZone('UTC'), true)
  assert.equal(isValidTimeZone('Not/AZone'), false)
})
