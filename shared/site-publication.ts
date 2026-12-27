export function hasMemoriesMedia(mediaKinds: readonly string[]): boolean {
  return mediaKinds.some(kind => kind === 'image' || kind === 'video')
}
