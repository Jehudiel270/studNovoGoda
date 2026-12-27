import assert from 'node:assert/strict'
import test from 'node:test'
import { MAX_SITE_MEDIA_BYTES, validateSiteMediaUpload } from './site-media-upload.ts'

test('accepts supported image and video extensions when the browser omits MIME metadata', () => {
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.JPEG', contentType: '', bytes: 1024 }, 'image'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.MOV', contentType: '', bytes: 1024 }, 'video'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.mp4', contentType: 'application/octet-stream', bytes: 1024 }, 'video'), null)
})

test('rejects unsupported extensions and MIME types that contradict the extension', () => {
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.gif', contentType: 'image/gif', bytes: 1024 }, 'image'), 'type')
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.mp4', contentType: 'video/quicktime', bytes: 1024 }, 'video'), 'type')
})

test('enforces independent image and video size limits', () => {
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.png', contentType: 'image/png', bytes: MAX_SITE_MEDIA_BYTES.image }, 'image'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.png', contentType: 'image/png', bytes: MAX_SITE_MEDIA_BYTES.image + 1 }, 'image'), 'size')
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.webm', contentType: 'video/webm', bytes: MAX_SITE_MEDIA_BYTES.video }, 'video'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.webm', contentType: 'video/webm', bytes: MAX_SITE_MEDIA_BYTES.video + 1 }, 'video'), 'size')
})
