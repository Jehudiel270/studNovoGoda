import type { GiftPublicLanguage } from '#shared/gift-public-copy'

export const GAME_LOCALES: readonly GiftPublicLanguage[] = [
  'fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw',
]

export type LocalizedSourceCopy = Record<GiftPublicLanguage, string>

export const GAME_SOURCE_COPY = {
  exact: {
    fr:'Exact !', en:'Correct!', es:'¡Exacto!', pt:'Certo!', de:'Richtig!', it:'Esatto!', nl:'Juist!', pl:'Dobrze!', ru:'Верно!', uk:'Правильно!', tr:'Doğru!', ar:'صحيح!', hi:'सही!', zh:'正确！', ja:'正解！', ko:'정답!', sw:'Sahihi!',
  },
  notQuite: {
    fr:'Pas tout à fait.', en:'Not quite.', es:'No del todo.', pt:'Não é bem isso.', de:'Nicht ganz.', it:'Non proprio.', nl:'Niet helemaal.', pl:'Niezupełnie.', ru:'Не совсем.', uk:'Не зовсім.', tr:'Tam değil.', ar:'ليس تماماً.', hi:'पूरा नहीं।', zh:'不完全正确。', ja:'惜しい！', ko:'아쉽네요.', sw:'Si kabisa.',
  },
  validate: {
    fr:'Valider', en:'Validate', es:'Validar', pt:'Validar', de:'Bestätigen', it:'Conferma', nl:'Bevestigen', pl:'Zatwierdź', ru:'Подтвердить', uk:'Підтвердити', tr:'Doğrula', ar:'تأكيد', hi:'पुष्टि करें', zh:'确认', ja:'確認', ko:'확인', sw:'Thibitisha',
  },
  next: {
    fr:'Suivante', en:'Next', es:'Siguiente', pt:'Seguinte', de:'Weiter', it:'Successiva', nl:'Volgende', pl:'Następna', ru:'Далее', uk:'Наступна', tr:'Sonraki', ar:'التالي', hi:'आगे', zh:'下一步', ja:'次へ', ko:'다음', sw:'Inayofuata',
  },
  viewResult: {
    fr:'Voir le résultat', en:'View result', es:'Ver el resultado', pt:'Ver resultado', de:'Ergebnis ansehen', it:'Vedi il risultato', nl:'Resultaat bekijken', pl:'Zobacz wynik', ru:'Посмотреть результат', uk:'Переглянути результат', tr:'Sonucu gör', ar:'عرض النتيجة', hi:'परिणाम देखें', zh:'查看结果', ja:'結果を見る', ko:'결과 보기', sw:'Angalia matokeo',
  },
  tryAgain: {
    fr:'Réessayer', en:'Try again', es:'Reintentar', pt:'Tentar novamente', de:'Erneut versuchen', it:'Riprova', nl:'Opnieuw proberen', pl:'Spróbuj ponownie', ru:'Попробовать снова', uk:'Спробувати знову', tr:'Tekrar dene', ar:'حاول مجدداً', hi:'फिर कोशिश करें', zh:'再试一次', ja:'もう一度', ko:'다시 시도', sw:'Jaribu tena',
  },
} satisfies Record<string, LocalizedSourceCopy>

export function gameSourceText(language: string | null | undefined, key: keyof typeof GAME_SOURCE_COPY): string {
  const raw = language?.trim().toLowerCase().split(/[-_]/)[0]
  const locale: GiftPublicLanguage = raw && (GAME_LOCALES as readonly string[]).includes(raw) ? raw as GiftPublicLanguage : 'fr'
  return GAME_SOURCE_COPY[key][locale]
}
