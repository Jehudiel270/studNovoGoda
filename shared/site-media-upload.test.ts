import assert from 'node:assert/strict'
import test from 'node:test'
import { MAX_SITE_MEDIA_BYTES, MAX_SITE_VIDEO_SECONDS, validateSiteAudioUpload, validateSiteMediaUpload, validateSiteMediaUploadBatch } from './site-media-upload.ts'

test('accepts supported image and video extensions when the browser omits MIME metadata', () => {
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.JPEG', contentType: '', bytes: 1024 }, 'image'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.MOV', contentType: '', bytes: 1024 }, 'video'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.mp4', contentType: 'application/octet-stream', bytes: 1024 }, 'video'), null)
})

test('accepts common browser MIME aliases', () => {
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.jpg', contentType: 'image/pjpeg', bytes: 1024 }, 'image'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'photo.png', contentType: 'image/x-png', bytes: 1024 }, 'image'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.mov', contentType: 'video/x-msvideo', bytes: 1024 }, 'video'), null)
  assert.equal(validateSiteMediaUpload({ fileName: 'clip.mp4', contentType: 'video/x-m4v', bytes: 1024 }, 'video'), null)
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

test('keeps valid videos in a batch when other selected files are invalid', () => {
  const supported = { name: 'souvenir.mp4', type: 'video/mp4', size: 1024 }
  const unsupported = { name: 'poster.png', type: 'image/png', size: 1024 }
  const tooLarge = { name: 'long-video.mov', type: 'video/quicktime', size: MAX_SITE_MEDIA_BYTES.video + 1 }

  assert.deepEqual(validateSiteMediaUploadBatch([supported, unsupported, tooLarge], 'video'), {
    accepted: [supported],
    rejected: [
      { file: unsupported, error: 'type' },
      { file: tooLarge, error: 'size' }
    ]
  })
})

test('keeps the video duration limit at five minutes', () => {
  assert.equal(MAX_SITE_VIDEO_SECONDS, 300)
})

test('accepts audio files when browsers omit or alias MIME metadata', () => {
  assert.equal(validateSiteAudioUpload({ fileName: 'track.mp3', contentType: '', bytes: 1024 }), null)
  assert.equal(validateSiteAudioUpload({ fileName: 'track.ogg', contentType: 'application/ogg', bytes: 1024 }), null)
  assert.equal(validateSiteAudioUpload({ fileName: 'track.m4a', contentType: 'video/mp4', bytes: 1024 }), null)
  assert.equal(validateSiteAudioUpload({ fileName: 'track.aac', contentType: 'application/octet-stream', bytes: 1024 }), null)
})

test('rejects contradictory audio MIME metadata', () => {
  assert.equal(validateSiteAudioUpload({ fileName: 'track.mp3', contentType: 'image/jpeg', bytes: 1024 }), 'type')
  assert.equal(validateSiteAudioUpload({ fileName: 'track.mp3', contentType: 'audio/wav', bytes: 1024 }), 'type')
  assert.equal(validateSiteAudioUpload({ fileName: 'track.gif', contentType: 'audio/mpeg', bytes: 1024 }), 'type')
})
