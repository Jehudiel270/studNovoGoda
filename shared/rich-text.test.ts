import assert from 'node:assert/strict'
import test from 'node:test'
import { sanitizeHtmlWithoutImages } from './rich-text.ts'

test('clipboard HTML can keep its text and formatting without duplicating uploaded images', () => {
  const html = '<p>Avant <strong>le visuel</strong> <img src="https://example.com/image.jpg" alt="Photo"> après.</p>'

  assert.equal(sanitizeHtmlWithoutImages(html), '<p>Avant <strong>le visuel</strong>  après.</p>')
})

test('image stripping still sanitizes unsafe clipboard markup', () => {
  const html = '<p>Texte<img src="javascript:alert(1)" onerror="alert(1)"></p><script>danger()</script>'

  assert.equal(sanitizeHtmlWithoutImages(html), '<p>Texte</p>')
})
