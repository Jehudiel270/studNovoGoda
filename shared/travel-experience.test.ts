import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeGiftTravelStops, resolveGiftTravelStops } from './travel-experience.ts'

const imageId = 'c0a80101-0000-4000-8000-000000000001'
const otherImageId = 'c0a80101-0000-4000-8000-000000000002'

test('normalizes travel entries and sanitizes their rich narratives', () => {
  const stops = normalizeGiftTravelStops([
    { title: '  Notre premier arrêt ', location: '  Lyon ', date: 'Juin 2025', html: '<p>Un <strong>beau</strong> jour<script>alert(1)</script></p>' },
    { title: '', html: 'invalid' },
    null
  ])

  assert.deepEqual(stops, [{
    title: 'Notre premier arrêt',
    location: 'Lyon',
    date: 'Juin 2025',
    html: '<p>Un <strong>beau</strong> jour</p>'
  }])
})

test('keeps an uncapped itinerary and resolves only images belonging to the site', () => {
  const stops = Array.from({ length: 120 }, (_, index) => ({
    title: `Étape ${index + 1}`,
    location: '',
    date: '',
    html: '',
    ...(index === 0 ? { mediaId: imageId } : index === 1 ? { mediaId: otherImageId } : {})
  }))

  const resolved = resolveGiftTravelStops(stops, [
    { id: imageId, siteId: 'site-a', kind: 'image', secureUrl: 'https://images.example/trip.jpg', altText: 'Lyon' },
    { id: otherImageId, siteId: 'site-b', kind: 'image', secureUrl: 'https://images.example/other.jpg', altText: 'Autre' }
  ], 'site-a')

  assert.equal(resolved.length, 120)
  assert.deepEqual(resolved[0]?.media, { url: 'https://images.example/trip.jpg', alt: 'Lyon' })
  assert.equal(resolved[1]?.media, undefined)
})

test('supports a secure external photo URL for a travel step', () => {
  const [stop] = normalizeGiftTravelStops([{
    title: 'Notre étape',
    mediaUrl: 'https://images.example/trip.jpg'
  }])

  assert.equal(stop?.mediaUrl, 'https://images.example/trip.jpg')
  assert.deepEqual(resolveGiftTravelStops([stop], [], 'site-a')[0]?.media, {
    url: 'https://images.example/trip.jpg',
    alt: 'Souvenir du voyage'
  })
})

test('rejects insecure or credential-bearing travel image URLs', () => {
  assert.deepEqual(normalizeGiftTravelStops([
    { title: 'HTTP', mediaUrl: 'http://images.example/trip.jpg' },
    { title: 'Credentials', mediaUrl: 'https://user:pass@images.example/trip.jpg' }
  ]), [])
})
