import assert from 'node:assert/strict'
import test from 'node:test'
import { gallerySelectionsFromHtml, normalizeGiftGalleryItems, resolveGiftGalleryItems } from './gallery-experience.ts'

const firstId = 'c0a80101-0000-4000-8000-000000000001'
const secondId = 'c0a80101-0000-4000-8000-000000000002'

test('normalizes gallery input, applies defaults, and drops invalid or duplicate selections', () => {
  const items = normalizeGiftGalleryItems([
    { mediaId: firstId, caption: '  Souvenir  ' },
    { mediaId: firstId, caption: 'Doublon', animation: 'zoom-in' },
    { mediaId: secondId, caption: 'Invalid preset', animation: 'bounce' },
    { mediaId: 'not-an-id', caption: 'Invalid media' },
    null
  ])

  assert.deepEqual(items, [{ mediaId: firstId, caption: 'Souvenir', animation: 'fade-up' }])
})

test('resolves selected images and videos owned by the requested site', () => {
  const items = resolveGiftGalleryItems([
    { mediaId: firstId, caption: 'Notre moment', animation: 'zoom-in' },
    { mediaId: secondId, caption: '', animation: 'fade-up' }
  ], [
    { id: firstId, siteId: 'site-a', kind: 'image', secureUrl: 'https://images.example/one.jpg', altText: null },
    { id: secondId, siteId: 'site-a', kind: 'video', secureUrl: 'https://videos.example/two.mp4', altText: null },
    { id: 'c0a80101-0000-4000-8000-000000000003', siteId: 'site-b', kind: 'video', secureUrl: 'https://videos.example/other.mp4', altText: 'Other site' },
    { id: 'c0a80101-0000-4000-8000-000000000004', siteId: 'site-a', kind: 'audio', secureUrl: 'https://images.example/audio.mp3', altText: null }
  ], 'site-a')

  assert.deepEqual(items, [{
    id: firstId,
    kind: 'image',
    url: 'https://images.example/one.jpg',
    alt: 'Image du site',
    caption: 'Notre moment',
    animation: 'zoom-in'
  }, {
    id: secondId,
    kind: 'video',
    url: 'https://videos.example/two.mp4',
    alt: 'Vidéo du site',
    caption: '',
    animation: 'fade-up'
  }])
})

test('migrates images previously inserted as rich text into gallery selections', () => {
  const selections = gallerySelectionsFromHtml(
    '<p><img src="https://images.example/one.jpg?width=800&amp;quality=auto" alt="Souvenir"></p><img src="https://external.example/photo.jpg">',
    [
      { id: firstId, secureUrl: 'https://images.example/one.jpg?width=800&quality=auto' },
      { id: secondId, secureUrl: 'https://images.example/two.jpg' }
    ]
  )

  assert.deepEqual(selections, [{ mediaId: firstId, caption: '', animation: 'fade-up' }])
})

test('keeps rich captions safe and accepts galleries larger than the former 100-image cap', () => {
  const richCaption = normalizeGiftGalleryItems([
    { mediaId: firstId, caption: '<p>Un <strong>beau</strong> souvenir<script>alert(1)</script></p>' }
  ])
  assert.equal(richCaption[0]?.caption, '<p>Un <strong>beau</strong> souvenir</p>')

  const manyItems = Array.from({ length: 120 }, (_, index) => ({
    mediaId: `c0a80101-0000-4000-8000-${String(index + 100).padStart(12, '0')}`,
    caption: `<p>Souvenir ${index + 1}</p>`
  }))
  assert.equal(normalizeGiftGalleryItems(manyItems).length, 120)
})
