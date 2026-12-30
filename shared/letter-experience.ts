import { z } from 'zod'

export const LETTER_EXPERIENCE_STYLE_CHOICES = [
  {
    value: 'annif-rea',
    label: 'Annif Réa',
    description: 'Les lettres du prénom et du nom tournent doucement autour des anneaux.'
  },
  {
    value: 'claude-zip',
    label: 'Version Claude (ZIP)',
    description: 'La disposition de la version fournie dans le ZIP, avec des anneaux fixes.'
  }
] as const

export type LetterExperienceStyle = typeof LETTER_EXPERIENCE_STYLE_CHOICES[number]['value']

export const DEFAULT_LETTER_EXPERIENCE_STYLE: LetterExperienceStyle = 'annif-rea'

export function normalizeLetterExperienceStyle(value: unknown): LetterExperienceStyle {
  return value === 'claude-zip' ? 'claude-zip' : DEFAULT_LETTER_EXPERIENCE_STYLE
}

export const DEFAULT_GIFT_LETTER_MEANINGS: Record<string, string> = {
  A: 'Attentionnée',
  B: 'Bienveillante',
  C: 'Créative',
  D: 'Douce',
  E: 'Éblouissante',
  F: 'Formidable',
  G: 'Généreuse',
  H: 'Honnête',
  I: 'Inspirante',
  J: 'Joyeuse',
  K: 'Un kaléidoscope de bonne humeur',
  L: 'Lumineuse',
  M: 'Merveilleuse',
  N: 'Naturelle',
  O: 'Optimiste',
  P: 'Précieuse',
  Q: 'Quelqu’un d’exceptionnel',
  R: 'Rayonnante',
  S: 'Solaire',
  T: 'Talentueuse',
  U: 'Unique',
  V: 'Valeureuse',
  W: 'Wonderful, à sa façon',
  X: 'X-traordinaire',
  Y: 'Yeux pétillants et cœur immense',
  Z: 'Un zeste de magie'
}

export const LOCALIZED_GIFT_LETTER_MEANINGS: Record<string, Record<string, string>> = {
  fr: DEFAULT_GIFT_LETTER_MEANINGS,
  en: { A:'Amazing',B:'Beautiful',C:'Creative',D:'Delightful',E:'Exceptional',F:'Fantastic',G:'Generous',H:'Honest',I:'Inspiring',J:'Joyful',K:'Kindhearted',L:'Lovely',M:'Marvelous',N:'Natural',O:'Optimistic',P:'Precious',Q:'Quite extraordinary',R:'Radiant',S:'Sunny',T:'Talented',U:'Unique',V:'Valuable',W:'Wonderful in their own way',X:'X-traordinary',Y:'Bright eyes and a big heart',Z:'A zest of magic' },
  es: { A:'Cariñosa',B:'Bondadosa',C:'Creativa',D:'Dulce',E:'Espléndida',F:'Fantástica',G:'Generosa',H:'Honesta',I:'Inspiradora',J:'Alegre',K:'Kalidoscopio de alegría',L:'Luminosa',M:'Maravillosa',N:'Natural',O:'Optimista',P:'Preciosa',Q:'Alguien excepcional',R:'Radiante',S:'Solar',T:'Talentosa',U:'Única',V:'Valiente',W:'Wonderful a su manera',X:'Extraordinaria',Y:'Ojos brillantes y corazón inmenso',Z:'Una pizca de magia' },
  pt: { A:'Atenciosa',B:'Benevolente',C:'Criativa',D:'Doce',E:'Esplêndida',F:'Formidable',G:'Generosa',H:'Honesta',I:'Inspiradora',J:'Alegre',K:'Caleidoscópio de alegria',L:'Luminosa',M:'Maravilhosa',N:'Natural',O:'Otimista',P:'Preciosa',Q:'Alguém excepcional',R:'Radiante',S:'Solar',T:'Talentosa',U:'Única',V:'Valente',W:'Wonderful à sua maneira',X:'Extraordinária',Y:'Olhos brilhantes e coração imenso',Z:'Um toque de magia' },
  de: { A:'Aufmerksam',B:'Bezaubernd',C:'Kreativ',D:'Zart',E:'Erstrahlend',F:'Fantastisch',G:'Großzügig',H:'Ehrlich',I:'Inspirierend',J:'Fröhlich',K:'Kaleidoskop guter Laune',L:'Leuchtend',M:'Wundervoll',N:'Natürlich',O:'Optimistisch',P:'Kostbar',Q:'Jemand Besonderes',R:'Strahlend',S:'Sonnig',T:'Talentiert',U:'Einzigartig',V:'Mutig',W:'Wonderful auf ihre Art',X:'Extraordinär',Y:'Leuchtende Augen und ein großes Herz',Z:'Eine Prise Magie' },
  it: { A:'Attenta',B:'Benevola',C:'Creativa',D:'Dolce',E:'Splendente',F:'Formidabile',G:'Generosa',H:'Onesta',I:'Ispirante',J:'Gioiosa',K:'Kaleidoscopio di allegria',L:'Luminosa',M:'Meravigliosa',N:'Naturale',O:'Ottimista',P:'Preziosa',Q:'Qualcuno di eccezionale',R:'Radiante',S:'Solare',T:'Talentuosa',U:'Unica',V:'Valorosa',W:'Wonderful a modo suo',X:'Straordinaria',Y:'Occhi scintillanti e cuore immenso',Z:'Un pizzico di magia' },
  nl: { A:'Aandachtig',B:'Beminnelijk',C:'Creatief',D:'Zacht',E:'Stralend',F:'Formidable',G:'Vrijgevig',H:'Eerlijk',I:'Inspirerend',J:'Vrolijk',K:'Caleidoscoop van goed humeur',L:'Lichtgevend',M:'Wonderbaarlijk',N:'Natuurlijk',O:'Optimistisch',P:'Kostbaar',Q:'Iemand buitengewoons',R:'Stralend',S:'Zonnig',T:'Getalenteerd',U:'Uniek',V:'Moedig',W:'Wonderful op haar manier',X:'Extraordinair',Y:'Stralende ogen en een groot hart',Z:'Een vleugje magie' },
  pl: { A:'Uważna',B:'Dobrotliwa',C:'Kreatywna',D:'Łagodna',E:'Olśniewająca',F:'Wspaniała',G:'Hojna',H:'Szczera',I:'Inspirująca',J:'Radosna',K:'Kalejdoskop dobrego humoru',L:'Promienna',M:'Cudowna',N:'Naturalna',O:'Optimistyczna',P:'Wyjątkowa',Q:'Ktoś wyjątkowy',R:'Rozpromieniona',S:'Słoneczna',T:'Utalentowana',U:'Unikalna',V:'Odważna',W:'Wonderful na swój sposób',X:'Niezwykła',Y:'Błyszczące oczy i wielkie serce',Z:'Szczypta magii' },
  ru: { A:'Внимательная',B:'Добрая',C:'Креативная',D:'Нежная',E:'Ослепительная',F:'Замечательная',G:'Щедрая',H:'Честная',I:'Вдохновляющая',J:'Радостная',K:'Калейдоскоп хорошего настроения',L:'Светлая',M:'Чудесная',N:'Естественная',O:'Оптимистичная',P:'Драгоценная',Q:'Кто-то исключительный',R:'Лучезарная',S:'Солнечная',T:'Талантливая',U:'Уникальная',V:'Отважная',W:'Wonderful по-своему',X:'Необыкновенная',Y:'Сияющие глаза и огромное сердце',Z:'Щепотка магии' },
  uk: { A:'Уважна',B:'Доброзичлива',C:'Творча',D:'Ніжна',E:'Осяйна',F:'Чудова',G:'Щедра',H:'Чесна',I:'Надихаюча',J:'Радісна',K:'Калейдоскоп гарного настрою',L:'Світла',M:'Чудова',N:'Природна',O:'Оптимістична',P:'Дорогоцінна',Q:'Хтось винятковий',R:'Промениста',S:'Сонячна',T:'Талановита',U:'Унікальна',V:'Відважна',W:'Wonderful по-своєму',X:'Надзвичайна',Y:'Сяючі очі та велике серце',Z:'Щіпка магії' },
  tr: { A:'Dikkatli',B:'İyiliksever',C:'Yaratıcı',D:'Nazik',E:'Göz kamaştırıcı',F:'Harika',G:'Cömert',H:'Dürüst',I:'İlham veren',J:'Neşeli',K:'İyi ruh halinin kaleydoskopu',L:'Işıltılı',M:'Muhteşem',N:'Doğal',O:'İyimser',P:'Kıymetli',Q:'Olağanüstü biri',R:'Parlayan',S:'Güneş gibi',T:'Yetenekli',U:'Benzersiz',V:'Cesur',W:'Kendi tarzında wonderful',X:'Olağanüstü',Y:'Parlayan gözler ve büyük kalp',Z:'Bir tutam büyü' },
  ar: { A:'منتبهة',B:'محبّة',C:'مبدعة',D:'لطيفة',E:'مبهرة',F:'رائعة',G:'كريمة',H:'صادقة',I:'ملهمة',J:'فرحة',K:'كاليدوسكوب من مزاج جيد',L:'مضيئة',M:'رائعة',N:'طبيعية',O:'متفائلة',P:'ثمينة',Q:'شخص استثنائي',R:'مشعة',S:'مشمسة',T:'موهوبة',U:'فريدة',V:'شجاعة',W:'رائعة بطريقتها',X:'استثنائية',Y:'عيون متلألئة وقلب كبير',Z:'رشة سحر' },
  hi: { A:'ध्यान रखने वाली',B:'सद्भावना से भरपूर',C:'रचनात्मक',D:'कोमल',E:'चमकदार',F:'शानदार',G:'उदार',H:'ईमानदार',I:'प्रेरणादायक',J:'आनंदित',K:'अच्छे मूड का कैलिडोस्कोप',L:'उज्ज्वल',M:'अद्भुत',N:'प्राकृतिक',O:'आशावादी',P:'अनमोल',Q:'असाधारण कोई',R:'दमकती',S:'धूप जैसी',T:'प्रतिभाशाली',U:'अद्वितीय',V:'साहसी',W:'अपने अंदाज़ में wonderful',X:'असाधारण',Y:'चमकती आँखें और बड़ा दिल',Z:'जादू की एक चुटकी' },
  zh: { A:'体贴',B:'善良',C:'有创造力',D:'温柔',E:'闪亮',F:'出色',G:'慷慨',H:'诚实',I:'鼓舞人心',J:'快乐',K:'好心情万花筒',L:'明亮',M:'奇妙',N:'自然',O:'乐观',P:'宝贵',Q:'非凡之人',R:'光芒四射',S:'阳光',T:'有才华',U:'独一无二',V:'勇敢',W:'用自己的方式 wonderful',X:'非凡',Y:'闪亮的眼睛和宽大的心',Z:'一点魔法' },
  ja: { A:'思いやりがある',B:'優しい',C:'創造的',D:'柔らかい',E:'輝いている',F:'素晴らしい',G:'寛大',H:'正直',I:'感動を与える',J:'陽気',K:'良い気分の万華鏡',L:'光り輝く',M:'素敵',N:'自然体',O:'楽観的',P:'大切',Q:'特別な誰か',R:'輝いている',S:'太陽のよう',T:'才能がある',U:'唯一無二',V:'勇敢',W:'自分らしい wonderful',X:'特別',Y:'瞳が輝き心が大きい',Z:'魔法のひとさじ' },
  ko: { A:'배려심 많은',B:'친절한',C:'창의적인',D:'부드러운',E:'눈부신',F:'훌륭한',G:'관대한',H:'정직한',I:'영감을 주는',J:'즐거운',K:'좋은 기분의 만화경',L:'빛나는',M:'놀라운',N:'자연스러운',O:'낙관적인',P:'소중한',Q:'특별한 사람',R:'환한',S:'햇살 같은',T:'재능 있는',U:'유일무이한',V:'용감한',W:'자신만의 wonderful',X:'특별한',Y:'반짝이는 눈과 큰 마음',Z:'마법 한 줌' },
  sw: { A:'Mwenye tahadhari',B:'Mwenye huruma',C:'Mbunifu',D:'Mpole',E:'Mwangaza',F:'Bora',G:'Mkarimu',H:'Mwenye uaminifu',I:'Inayohamasisha',J:'Mchangamfu',K:'Kaleidoskopu ya hali nzuri',L:'Inayoangaza',M:'Ya ajabu',N:'Asilia',O:'Mwenye matumaini',P:'Thamani',Q:'Mtu wa pekee',R:'Inayong’aa',S:'Ya jua',T:'Mwenye vipawa',U:'Wa kipekee',V:'Jasiri',W:'Wonderful kwa njia yake',X:'Isiyo ya kawaida',Y:'Macho yanayong’aa na moyo mkubwa',Z:'Kidogo cha uchawi' }
}

export function getDefaultGiftLetterMeanings(language: string): Record<string, string> {
  const locale = language.toLowerCase().split('-')[0] ?? 'fr'
  return LOCALIZED_GIFT_LETTER_MEANINGS[locale] ?? LOCALIZED_GIFT_LETTER_MEANINGS.fr!
}

export const giftLetterMeaningsSchema = z.record(
  z.string().regex(/^[A-Z]$/),
  z.string().trim().max(800)
).refine(meanings => Object.keys(meanings).length <= 26)

export type GiftLetterMeanings = z.infer<typeof giftLetterMeaningsSchema>

export function normalizeGiftLetterMeanings(value: unknown): GiftLetterMeanings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}

  const meanings: GiftLetterMeanings = {}
  for (const [letter, meaning] of Object.entries(value)) {
    const text = typeof meaning === 'string' ? meaning : null
    if (!/^[A-Z]$/.test(letter) || text === null) continue
    const normalized = text.trim().slice(0, 800)
    if (normalized) meanings[letter] = normalized
  }

  return meanings
}

export function normalizeGiftLetterMeaningsByLanguage(value: unknown): Record<string, GiftLetterMeanings> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  const source = value as Record<string, unknown>
  const nested = Object.fromEntries(Object.entries(source).flatMap(([language, meanings]) => {
    const normalized = normalizeGiftLetterMeanings(meanings)
    return Object.keys(normalized).length ? [[language, normalized]] : []
  }))
  if (Object.keys(nested).length) return nested
  const flat = normalizeGiftLetterMeanings(value)
  return Object.keys(flat).length ? { fr: flat } : {}
}

export function resolveGiftLetterMeanings(
  name: string,
  overrides: unknown,
  defaults: unknown,
  language = 'fr'
): GiftLetterMeanings {
  const normalizedOverrides = normalizeGiftLetterMeanings(overrides)
  const normalizedDefaults = normalizeGiftLetterMeanings(defaults)
  const localizedDefaults = getDefaultGiftLetterMeanings(language)
  const locale = language.toLowerCase().split(/[-_]/)[0] ?? 'fr'

  return Object.fromEntries(lettersForName(name).map((letter) => {
    const override = normalizedOverrides[letter]
    const isLegacyFrenchDefault = locale !== 'fr' && override === DEFAULT_GIFT_LETTER_MEANINGS[letter]
    return [
      letter,
      isLegacyFrenchDefault
        ? normalizedDefaults[letter] ?? localizedDefaults[letter]!
        : override ?? normalizedDefaults[letter] ?? localizedDefaults[letter]!
    ]
  }))
}

export function lettersForName(name: string): string[] {
  const normalized = name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleUpperCase('fr')
    .replace(/[^A-Z]/g, '')
  return Array.from(new Set(normalized))
}
