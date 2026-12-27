import assert from 'node:assert/strict'
import test from 'node:test'
import { isCloudinaryResourceInFolder } from './cloudinary.ts'

test('matches dynamic Cloudinary folders independently of public ID format', () => {
  assert.equal(isCloudinaryResourceInFolder({
    public_id: 'random-id',
    asset_folder: 'studio-de-voeux/site-id/images'
  }, 'studio-de-voeux/site-id/images/'), true)
})

test('supports legacy folders and IDs that contain the folder prefix', () => {
  assert.equal(isCloudinaryResourceInFolder({
    public_id: 'studio-de-voeux/site-id/audio/track',
    folder: 'studio-de-voeux/site-id/audio'
  }, 'studio-de-voeux/site-id/audio/'), true)
  assert.equal(isCloudinaryResourceInFolder({
    public_id: 'studio-de-voeux/site-id/audio/track'
  }, 'studio-de-voeux/site-id/audio'), true)
})

test('rejects assets reported in another folder even if their ID looks prefixed', () => {
  assert.equal(isCloudinaryResourceInFolder({
    public_id: 'studio-de-voeux/site-id/images/random-id',
    asset_folder: 'studio-de-voeux/another-site/images'
  }, 'studio-de-voeux/site-id/images'), false)
})
