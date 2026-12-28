export function normalizeGiftSectionKind(section: { slug: string, kind: string }): string {
  return section.kind === 'reply' || section.slug.toLowerCase() === 'reponse'
    ? 'reply'
    : section.kind
}
