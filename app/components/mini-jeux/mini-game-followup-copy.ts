import { normalizeMiniGameLocale, type MiniGameLocale } from './mini-game-copy.ts'

type SimonColor = 'rose' | 'violet' | 'yellow' | 'turquoise'
type CakeCopy = {
  rules: readonly [string, string, string, string]
  floorLabel: string
  perfectLabel: string
  perfect: string
  perfectCombo: string
  won: string
  lost: string
  aria: string
  place: string
}

const SIMON_COLORS: Record<MiniGameLocale, Record<SimonColor, string>> = {
  fr: { rose: 'rose', violet: 'violette', yellow: 'jaune', turquoise: 'turquoise' },
  en: { rose: 'pink', violet: 'purple', yellow: 'yellow', turquoise: 'teal' },
  es: { rose: 'rosa', violet: 'violeta', yellow: 'amarilla', turquoise: 'verde azulado' },
  pt: { rose: 'rosa', violet: 'violeta', yellow: 'amarela', turquoise: 'verde-turquesa' },
  de: { rose: 'rosa', violet: 'lila', yellow: 'gelb', turquoise: 'türkis' },
  it: { rose: 'rosa', violet: 'viola', yellow: 'gialla', turquoise: 'turchese' },
  nl: { rose: 'roze', violet: 'paars', yellow: 'geel', turquoise: 'blauwgroen' },
  pl: { rose: 'różowa', violet: 'fioletowa', yellow: 'żółta', turquoise: 'turkusowa' },
  ru: { rose: 'розовая', violet: 'фиолетовая', yellow: 'жёлтая', turquoise: 'бирюзовая' },
  uk: { rose: 'рожева', violet: 'фіолетова', yellow: 'жовта', turquoise: 'бірюзова' },
  tr: { rose: 'pembe', violet: 'mor', yellow: 'sarı', turquoise: 'camgöbeği' },
  ar: { rose: 'وردية', violet: 'بنفسجية', yellow: 'صفراء', turquoise: 'زرقاء مخضرة' },
  hi: { rose: 'गुलाबी', violet: 'बैंगनी', yellow: 'पीली', turquoise: 'हरिनील' },
  zh: { rose: '粉色', violet: '紫色', yellow: '黄色', turquoise: '蓝绿色' },
  ja: { rose: 'ピンク', violet: '紫', yellow: '黄色', turquoise: '青緑' },
  ko: { rose: '분홍', violet: '보라', yellow: '노랑', turquoise: '청록' },
  sw: { rose: 'waridi', violet: 'zambarau', yellow: 'njano', turquoise: 'samawati ya kijani' },
}

const SIMON_LOST: Record<MiniGameLocale, string> = {
  fr: 'Séquence réussie : {count}. Encore un essai ?',
  en: 'Sequence completed: {count}. Try again!',
  es: 'Secuencia completada: {count}. ¡Inténtalo otra vez!',
  pt: 'Sequência completada: {count}. Tenta outra vez!',
  de: 'Geschaffte Sequenz: {count}. Versuch es erneut!',
  it: 'Sequenza completata: {count}. Riprova!',
  nl: 'Voltooide reeks: {count}. Probeer het opnieuw!',
  pl: 'Ukończona sekwencja: {count}. Spróbuj ponownie!',
  ru: 'Успешная последовательность: {count}. Попробуй ещё раз!',
  uk: 'Успішна послідовність: {count}. Спробуй ще раз!',
  tr: 'Tamamlanan sıra: {count}. Tekrar dene!',
  ar: 'اكتمل التسلسل: {count}. حاول مرة أخرى!',
  hi: 'पूरा किया गया क्रम: {count}। फिर कोशिश करें!',
  zh: '完成的序列：{count}。再试一次！',
  ja: '成功した並び：{count}。もう一度挑戦！',
  ko: '완성한 순서: {count}. 다시 시도하세요!',
  sw: 'Mfuatano uliofanikiwa: {count}. Jaribu tena!',
}

const MEMORY_RESULT: Record<MiniGameLocale, string> = {
  fr: 'Toutes les paires sont trouvées. Coups : {moves}. Temps : {time}.',
  en: 'All pairs found. Moves: {moves}. Time: {time}.',
  es: 'Todas las parejas encontradas. Movimientos: {moves}. Tiempo: {time}.',
  pt: 'Todos os pares encontrados. Jogadas: {moves}. Tempo: {time}.',
  de: 'Alle Paare gefunden. Züge: {moves}. Zeit: {time}.',
  it: 'Tutte le coppie trovate. Mosse: {moves}. Tempo: {time}.',
  nl: 'Alle paren gevonden. Beurten: {moves}. Tijd: {time}.',
  pl: 'Znaleziono wszystkie pary. Ruchy: {moves}. Czas: {time}.',
  ru: 'Все пары найдены. Ходы: {moves}. Время: {time}.',
  uk: 'Усі пари знайдено. Ходи: {moves}. Час: {time}.',
  tr: 'Tüm çiftler bulundu. Hamle: {moves}. Süre: {time}.',
  ar: 'تم العثور على كل الأزواج. الحركات: {moves}. الوقت: {time}.',
  hi: 'सभी जोड़े मिल गए। चालें: {moves}। समय: {time}।',
  zh: '已找到所有配对。步数：{moves}。用时：{time}。',
  ja: 'すべてのペアを発見。手数：{moves}。時間：{time}。',
  ko: '모든 쌍을 찾았어요. 이동 횟수: {moves}. 시간: {time}.',
  sw: 'Jozi zote zimepatikana. Hatua: {moves}. Muda: {time}.',
}

const MEMORY_CARDS: Record<MiniGameLocale, string> = {
  fr: 'cartes', en: 'cards', es: 'cartas', pt: 'cartas', de: 'Karten',
  it: 'carte', nl: 'kaarten', pl: 'kart', ru: 'карты', uk: 'картки',
  tr: 'kart', ar: 'بطاقات', hi: 'कार्ड', zh: '张卡', ja: '枚のカード',
  ko: '장 카드', sw: 'kadi',
}

export function miniSimonColor(language: string | null | undefined, color: SimonColor): string {
  return SIMON_COLORS[normalizeMiniGameLocale(language)][color]
}

export function miniSimonLost(language: string | null | undefined, count: number): string {
  return SIMON_LOST[normalizeMiniGameLocale(language)].replace('{count}', String(count))
}

export function miniMemoryResult(language: string | null | undefined, moves: number, time: string): string {
  return MEMORY_RESULT[normalizeMiniGameLocale(language)]
    .replace('{moves}', String(moves))
    .replace('{time}', time)
}

export function miniMemoryCards(language: string | null | undefined): string {
  return MEMORY_CARDS[normalizeMiniGameLocale(language)]
}

const CAKE_COPY: Record<MiniGameLocale, CakeCopy> = {
  fr: {
    rules: ['Un étage de gâteau glisse de gauche à droite. Touche l’écran (ou appuie sur Espace ou Entrée) pour le poser.', 'Ce qui dépasse de l’étage du dessous est coupé : l’étage suivant sera plus étroit.', 'Un étage posé presque pile garde sa largeur, et trois « parfaits » d’affilée l’élargissent un peu.', 'Atteins {target} étages pour gagner. Si tu rates complètement, le gâteau s’effondre.'],
    floorLabel: 'Étages', perfectLabel: 'Parfaits', perfect: 'Parfait !', perfectCombo: 'Parfait ×{count} !',
    won: 'Un gâteau de {count} étages, digne d’un grand pâtissier. Il ne manque que la bougie !',
    lost: 'Étages empilés : {count}. Le gâteau s’est effondré.',
    aria: 'Gâteau de {count} étages', place: 'Poser l’étage',
  },
  en: {
    rules: ['A cake layer slides from side to side. Tap the screen (or press Space or Enter) to place it.', 'Any part that sticks out past the layer below is cut off, making the next layer narrower.', 'A nearly perfect placement keeps its width; three perfect placements in a row widen it a little.', 'Reach {target} layers to win. If you miss completely, the cake collapses.'],
    floorLabel: 'Layers', perfectLabel: 'Perfect streak', perfect: 'Perfect!', perfectCombo: 'Perfect ×{count}!',
    won: 'A {count}-layer cake worthy of a master baker. It only needs a candle!',
    lost: 'Layers stacked: {count}. The cake collapsed.',
    aria: 'Cake with {count} layers', place: 'Place layer',
  },
  es: {
    rules: ['Una capa de tarta se desliza de un lado a otro. Toca la pantalla (o pulsa Espacio o Intro) para colocarla.', 'La parte que sobresale de la capa inferior se corta y la siguiente será más estrecha.', 'Si colocas una capa casi perfectamente, conserva su anchura; tres aciertos perfectos seguidos la ensanchan un poco.', 'Alcanza {target} capas para ganar. Si fallas por completo, la tarta se derrumba.'],
    floorLabel: 'Capas', perfectLabel: 'Racha perfecta', perfect: '¡Perfecto!', perfectCombo: '¡Perfecto ×{count}!',
    won: 'Una tarta de {count} capas digna de un gran repostero. ¡Solo falta la vela!',
    lost: 'Capas apiladas: {count}. La tarta se derrumbó.',
    aria: 'Tarta de {count} capas', place: 'Colocar capa',
  },
  pt: {
    rules: ['Uma camada do bolo desliza de um lado para o outro. Toca no ecrã (ou carrega em Espaço ou Enter) para a pousar.', 'A parte que ultrapassa a camada de baixo é cortada, deixando a seguinte mais estreita.', 'Uma camada quase perfeita mantém a largura; três acertos perfeitos seguidos alargam-na um pouco.', 'Alcança {target} camadas para ganhar. Se falhares por completo, o bolo desmorona.'],
    floorLabel: 'Camadas', perfectLabel: 'Sequência perfeita', perfect: 'Perfeito!', perfectCombo: 'Perfeito ×{count}!',
    won: 'Um bolo de {count} camadas digno de um grande pasteleiro. Só falta a vela!',
    lost: 'Camadas empilhadas: {count}. O bolo desmoronou.',
    aria: 'Bolo com {count} camadas', place: 'Pousar camada',
  },
  de: {
    rules: ['Eine Tortenetage gleitet hin und her. Tippe auf den Bildschirm (oder drücke die Leertaste oder Eingabetaste), um sie abzusetzen.', 'Was über die darunterliegende Etage hinausragt, wird abgeschnitten. Die nächste Etage wird dadurch schmaler.', 'Bei einer fast perfekten Platzierung bleibt die Breite erhalten; drei perfekte Treffer in Folge machen die Etage etwas breiter.', 'Erreiche {target} Etagen, um zu gewinnen. Bei einem völligen Fehlschlag stürzt die Torte ein.'],
    floorLabel: 'Etagen', perfectLabel: 'Perfekte Serie', perfect: 'Perfekt!', perfectCombo: 'Perfekt ×{count}!',
    won: 'Eine {count}-stöckige Torte wie vom Konditormeister. Nur die Kerze fehlt noch!',
    lost: 'Gestapelte Etagen: {count}. Die Torte ist eingestürzt.',
    aria: 'Torte mit {count} Etagen', place: 'Etage absetzen',
  },
  it: {
    rules: ['Uno strato della torta scorre da un lato all’altro. Tocca lo schermo (o premi Spazio o Invio) per posarlo.', 'La parte che sporge dallo strato sottostante viene tagliata e quello successivo sarà più stretto.', 'Uno strato posato quasi perfettamente mantiene la larghezza; tre perfezioni di fila lo allargano un po’.', 'Raggiungi {target} strati per vincere. Se manchi completamente, la torta crolla.'],
    floorLabel: 'Strati', perfectLabel: 'Serie perfetta', perfect: 'Perfetto!', perfectCombo: 'Perfetto ×{count}!',
    won: 'Una torta di {count} strati degna di un grande pasticcere. Manca solo la candela!',
    lost: 'Strati impilati: {count}. La torta è crollata.',
    aria: 'Torta di {count} strati', place: 'Posa lo strato',
  },
  nl: {
    rules: ['Een taartlaag schuift heen en weer. Tik op het scherm (of druk op Spatie of Enter) om de laag te plaatsen.', 'Alles wat buiten de laag eronder steekt, wordt afgesneden. De volgende laag wordt daardoor smaller.', 'Bij een bijna perfecte plaatsing blijft de breedte gelijk; drie perfecte plaatsingen achter elkaar maken de laag iets breder.', 'Bereik {target} lagen om te winnen. Als je er helemaal naast zit, stort de taart in.'],
    floorLabel: 'Lagen', perfectLabel: 'Perfecte reeks', perfect: 'Perfect!', perfectCombo: 'Perfect ×{count}!',
    won: 'Een taart van {count} lagen, waardig aan een meesterbakker. Alleen de kaars ontbreekt nog!',
    lost: 'Gestapelde lagen: {count}. De taart is ingestort.',
    aria: 'Taart met {count} lagen', place: 'Laag plaatsen',
  },
  pl: {
    rules: ['Warstwa tortu przesuwa się z jednej strony na drugą. Dotknij ekranu (lub naciśnij spację albo Enter), aby ją położyć.', 'Część wystająca poza warstwę poniżej zostaje odcięta, więc następna warstwa będzie węższa.', 'Prawie idealnie położona warstwa zachowuje szerokość; trzy perfekcyjne trafienia z rzędu nieco ją poszerzają.', 'Ułóż {target} warstw, aby wygrać. Jeśli całkiem spudłujesz, tort się zawali.'],
    floorLabel: 'Warstwy', perfectLabel: 'Seria perfekcyjnych trafień', perfect: 'Idealnie!', perfectCombo: 'Idealnie ×{count}!',
    won: 'Tort z {count} warstwami godny mistrza cukiernictwa. Brakuje tylko świeczki!',
    lost: 'Ułożone warstwy: {count}. Tort się zawalił.',
    aria: 'Tort z {count} warstwami', place: 'Połóż warstwę',
  },
  ru: {
    rules: ['Слой торта движется из стороны в сторону. Нажми на экран (или пробел либо Enter), чтобы его поставить.', 'Выступающая часть срезается по нижнему слою, поэтому следующий слой станет уже.', 'Почти идеальная установка сохраняет ширину, а три идеальных попадания подряд немного её увеличивают.', 'Уложи {target} слоёв, чтобы победить. При полном промахе торт рухнет.'],
    floorLabel: 'Слои', perfectLabel: 'Серия идеальных ходов', perfect: 'Идеально!', perfectCombo: 'Идеально ×{count}!',
    won: 'Торт из {count} слоёв достоин лучшего кондитера. Осталось поставить свечу!',
    lost: 'Уложено слоёв: {count}. Торт рухнул.',
    aria: 'Торт из {count} слоёв', place: 'Поставить слой',
  },
  uk: {
    rules: ['Шар торта рухається з боку в бік. Торкнися екрана (або натисни пробіл чи Enter), щоб поставити його.', 'Частина, що виступає за нижній шар, відрізається, тому наступний шар буде вужчим.', 'Майже ідеально встановлений шар зберігає ширину, а три ідеальні влучання поспіль трохи її збільшують.', 'Склади {target} шарів, щоб перемогти. Якщо промахнешся повністю, торт завалиться.'],
    floorLabel: 'Шари', perfectLabel: 'Серія ідеальних ходів', perfect: 'Ідеально!', perfectCombo: 'Ідеально ×{count}!',
    won: 'Торт із {count} шарів гідний майстра-кондитера. Бракує лише свічки!',
    lost: 'Складено шарів: {count}. Торт завалився.',
    aria: 'Торт із {count} шарів', place: 'Поставити шар',
  },
  tr: {
    rules: ['Pasta katı bir yandan diğer yana kayar. Yerleştirmek için ekrana dokun (veya Boşluk ya da Enter tuşuna bas).', 'Alttaki katın dışına taşan bölüm kesilir ve sonraki kat daralır.', 'Neredeyse kusursuz yerleştirilen kat genişliğini korur; art arda üç kusursuz hamle katı biraz genişletir.', 'Kazanmak için {target} kata ulaş. Tamamen ıskalarsan pasta çöker.'],
    floorLabel: 'Katlar', perfectLabel: 'Kusursuz seri', perfect: 'Kusursuz!', perfectCombo: 'Kusursuz ×{count}!',
    won: 'Usta bir pastacıya layık {count} katlı pasta. Bir tek mum eksik!',
    lost: 'Üst üste dizilen kat sayısı: {count}. Pasta çöktü.',
    aria: '{count} katlı pasta', place: 'Katı yerleştir',
  },
  ar: {
    rules: ['تتحرك طبقة الكعكة من جانب إلى آخر. المس الشاشة (أو اضغط مفتاح المسافة أو Enter) لوضعها.', 'يُقص الجزء البارز عن الطبقة السفلية، فتكون الطبقة التالية أضيق.', 'الوضع شبه المثالي يحافظ على العرض، وثلاث وضعيات مثالية متتالية توسّع الطبقة قليلاً.', 'صل إلى {target} طبقة للفوز. إذا أخطأت تماماً ستنهار الكعكة.'],
    floorLabel: 'الطبقات', perfectLabel: 'سلسلة مثالية', perfect: 'ممتاز!', perfectCombo: 'ممتاز ×{count}!',
    won: 'كعكة من {count} طبقة تليق بأمهر صانع حلويات. لم يبقَ إلا وضع الشمعة!',
    lost: 'عدد الطبقات المكدسة: {count}. انهارت الكعكة.',
    aria: 'كعكة من {count} طبقة', place: 'ضع الطبقة',
  },
  hi: {
    rules: ['केक की परत एक ओर से दूसरी ओर सरकती है। उसे रखने के लिए स्क्रीन छुएँ (या स्पेस या Enter दबाएँ)।', 'नीचे की परत से बाहर निकला हिस्सा कट जाता है, इसलिए अगली परत संकरी होगी।', 'लगभग सही रखी गई परत अपनी चौड़ाई बनाए रखती है; लगातार तीन सही जमाव उसे थोड़ा चौड़ा करते हैं।', 'जीतने के लिए {target} परतें जमाएँ। पूरी तरह चूकने पर केक गिर जाएगा।'],
    floorLabel: 'परतें', perfectLabel: 'लगातार सही जमाव', perfect: 'एकदम सही!', perfectCombo: 'एकदम सही ×{count}!',
    won: '{count} परतों वाला केक किसी माहिर हलवाई के योग्य है। बस मोमबत्ती लगानी बाकी है!',
    lost: 'जमी हुई परतें: {count}। केक गिर गया।',
    aria: '{count} परतों वाला केक', place: 'परत रखें',
  },
  zh: {
    rules: ['蛋糕层会左右移动。点击屏幕（或按空格键或回车键）将它放下。', '超出下层的部分会被切掉，因此下一层会变窄。', '几乎完美地放置可保留宽度；连续三次完美放置会让蛋糕稍微变宽。', '叠到 {target} 层即可获胜。完全没对齐时，蛋糕会倒塌。'],
    floorLabel: '层数', perfectLabel: '连续完美', perfect: '完美！', perfectCombo: '完美 ×{count}！',
    won: '这块 {count} 层的蛋糕堪称烘焙大师之作，只差一支蜡烛！',
    lost: '已叠层数：{count}。蛋糕倒塌了。',
    aria: '{count} 层蛋糕', place: '放下蛋糕层',
  },
  ja: {
    rules: ['ケーキの段が左右に動きます。画面をタップ（またはスペースキーかEnterキーを押す）して置きましょう。', '下の段からはみ出した部分は切り落とされ、次の段は細くなります。', 'ほぼ完璧に置くと幅を保てます。完璧な配置が3回続くと少し広がります。', '{target}段まで積めば勝ちです。大きく外すとケーキが崩れます。'],
    floorLabel: '段', perfectLabel: '連続パーフェクト', perfect: 'パーフェクト！', perfectCombo: 'パーフェクト ×{count}！',
    won: '{count}段のケーキはパティシエ級の出来です。あとはろうそくだけ！',
    lost: '積み上げた段数：{count}。ケーキが崩れました。',
    aria: '{count}段のケーキ', place: '段を置く',
  },
  ko: {
    rules: ['케이크 층이 좌우로 움직여요. 화면을 누르거나 스페이스바 또는 Enter를 눌러 층을 놓으세요.', '아래층 밖으로 튀어나온 부분은 잘려 나가 다음 층이 더 좁아져요.', '거의 완벽하게 놓으면 너비가 유지되고, 완벽한 배치를 세 번 연속하면 조금 넓어져요.', '{target}층까지 쌓으면 승리해요. 완전히 빗나가면 케이크가 무너져요.'],
    floorLabel: '층', perfectLabel: '연속 완벽 배치', perfect: '완벽해요!', perfectCombo: '완벽해요 ×{count}!',
    won: '{count}층 케이크는 제과 명인의 작품 같아요. 초만 꽂으면 돼요!',
    lost: '케이크는 무너지기 전에 {count}층까지 쌓였어요.',
    aria: '{count}층 케이크', place: '층 놓기',
  },
  sw: {
    rules: ['Ghorofa la keki huteleza kutoka upande mmoja hadi mwingine. Gusa skrini (au bonyeza Space au Enter) ili kuliacha.', 'Sehemu inayozidi ghorofa ya chini hukatwa, na ghorofa inayofuata huwa nyembamba zaidi.', 'Uwekaji unaokaribia kuwa sahihi kabisa hudumisha upana; uwekaji sahihi mara tatu mfululizo huipanua kidogo.', 'Fikisha ghorofa {target} ili ushinde. Ukikosa kabisa, keki itaanguka.'],
    floorLabel: 'Ghorofa', perfectLabel: 'Mfululizo kamili', perfect: 'Kamili!', perfectCombo: 'Kamili ×{count}!',
    won: 'Keki ya ghorofa {count}, inayostahili fundi bora wa keki. Imebaki kuweka mshumaa tu!',
    lost: 'Idadi ya maghorofa yaliyopangwa: {count}. Keki ilianguka.',
    aria: 'Keki ya ghorofa {count}', place: 'Weka ghorofa',
  },
}

type CakeCopyKey = keyof CakeCopy

export function miniCakeCopy(language: string | null | undefined, key: CakeCopyKey, values: Record<string, string | number> = {}): string {
  const copy = CAKE_COPY[normalizeMiniGameLocale(language)][key]
  const text = typeof copy === 'string' ? copy : copy.join('\n')
  return text.replace(/\{([^}]+)\}/g, (match, name: string) => String(values[name] ?? match))
}

export function miniCakeRules(language: string | null | undefined, target: number): string[] {
  return CAKE_COPY[normalizeMiniGameLocale(language)].rules.map(rule =>
    rule.replace('{target}', String(target)),
  )
}

export function miniCakeCopyForLocale(locale: MiniGameLocale): CakeCopy {
  return CAKE_COPY[locale]
}

export function miniSimonColorsForLocale(locale: MiniGameLocale): Record<SimonColor, string> {
  return SIMON_COLORS[locale]
}
