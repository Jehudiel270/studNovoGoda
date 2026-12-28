export type GiftPublicLanguage = 'fr' | 'en' | 'es' | 'pt' | 'de' | 'it' | 'nl' | 'pl' | 'ru' | 'uk' | 'tr' | 'ar' | 'hi' | 'zh' | 'ja' | 'ko' | 'sw'

export type GiftReplyCopy = {
  suggestion: string
  privacy: string
  sentTitle: string
  sentDescription: string
  error: string
}

export type GiftPublicCopy = {
  loading: string
  unavailableTitle: string
  unavailableText: string
  introTitle: string
  introText: string
  openedText: string
  replyDescription: string
  home: string
  personalSite: string
  password: string
  open: string
  discover: string
  welcome: string
  browse: string
  musicTitle: string
  musicText: string
  listen: string
  pause: string
  replyTitle: string
  firstName: string
  message: string
  send: string
  footer: string
}

export type GiftDockLabels = {
  navigation: string
  controls: string
  volume: string
  reduceEffects: string
  restoreEffects: string
}

const DOCK_LABELS: Record<GiftPublicLanguage, GiftDockLabels> = {
  fr: { navigation: 'Navigation principale', controls: 'Commandes du site', volume: 'Volume de la musique', reduceEffects: 'Réduire les effets animés', restoreEffects: 'Réactiver les effets animés' },
  en: { navigation: 'Main navigation', controls: 'Site controls', volume: 'Music volume', reduceEffects: 'Reduce motion effects', restoreEffects: 'Enable motion effects' },
  es: { navigation: 'Navegación principal', controls: 'Controles del sitio', volume: 'Volumen de la música', reduceEffects: 'Reducir los efectos animados', restoreEffects: 'Activar los efectos animados' },
  pt: { navigation: 'Navegação principal', controls: 'Controlos do site', volume: 'Volume da música', reduceEffects: 'Reduzir os efeitos animados', restoreEffects: 'Ativar os efeitos animados' },
  de: { navigation: 'Hauptnavigation', controls: 'Website-Steuerung', volume: 'Musiklautstärke', reduceEffects: 'Animationen reduzieren', restoreEffects: 'Animationen aktivieren' },
  it: { navigation: 'Navigazione principale', controls: 'Comandi del sito', volume: 'Volume della musica', reduceEffects: 'Riduci gli effetti animati', restoreEffects: 'Riattiva gli effetti animati' },
  nl: { navigation: 'Hoofdnavigatie', controls: 'Sitebediening', volume: 'Muziekvolume', reduceEffects: 'Bewegingseffecten verminderen', restoreEffects: 'Bewegingseffecten inschakelen' },
  pl: { navigation: 'Nawigacja główna', controls: 'Sterowanie stroną', volume: 'Głośność muzyki', reduceEffects: 'Ogranicz animacje', restoreEffects: 'Włącz animacje' },
  ru: { navigation: 'Основная навигация', controls: 'Управление сайтом', volume: 'Громкость музыки', reduceEffects: 'Уменьшить анимацию', restoreEffects: 'Включить анимацию' },
  uk: { navigation: 'Основна навігація', controls: 'Керування сайтом', volume: 'Гучність музики', reduceEffects: 'Зменшити анімацію', restoreEffects: 'Увімкнути анімацію' },
  tr: { navigation: 'Ana gezinme', controls: 'Site kontrolleri', volume: 'Müzik sesi', reduceEffects: 'Hareket efektlerini azalt', restoreEffects: 'Hareket efektlerini aç' },
  ar: { navigation: 'التنقل الرئيسي', controls: 'عناصر التحكم بالموقع', volume: 'مستوى صوت الموسيقى', reduceEffects: 'تقليل الحركة', restoreEffects: 'تفعيل الحركة' },
  hi: { navigation: 'मुख्य नेविगेशन', controls: 'साइट नियंत्रण', volume: 'संगीत की आवाज़', reduceEffects: 'एनिमेशन कम करें', restoreEffects: 'एनिमेशन चालू करें' },
  zh: { navigation: '主导航', controls: '网站控制', volume: '音乐音量', reduceEffects: '减少动态效果', restoreEffects: '启用动态效果' },
  ja: { navigation: 'メインナビゲーション', controls: 'サイトの操作', volume: '音楽の音量', reduceEffects: 'アニメーションを減らす', restoreEffects: 'アニメーションを有効にする' },
  ko: { navigation: '기본 탐색', controls: '사이트 제어', volume: '음악 볼륨', reduceEffects: '애니메이션 줄이기', restoreEffects: '애니메이션 켜기' },
  sw: { navigation: 'Urambazaji mkuu', controls: 'Vidhibiti vya tovuti', volume: 'Kiwango cha sauti', reduceEffects: 'Punguza miondoko', restoreEffects: 'Washa miondoko' }
}

const COPY: Record<GiftPublicLanguage, GiftPublicCopy> = {
  fr: {
    loading: 'Ouverture du cadeau…', unavailableTitle: 'Ce cadeau n’est pas disponible.', unavailableText: 'Le lien est peut-être incorrect, suspendu ou temporairement inaccessible.', introTitle: 'Une surprise rien que pour toi.', introText: 'Vos souvenirs, vos mots et vos moments précieux ont été réunis dans cette surprise.', openedText: 'Chaque chapitre a été choisi pour vous.', replyDescription: 'Votre réponse sera remise à la personne qui a préparé ce cadeau.', home: 'Retour à l’accueil', personalSite: 'UN CADEAU PERSONNEL', password: 'Mot de passe du cadeau', open: 'Découvrir le cadeau', discover: 'Ouvrir la surprise', welcome: 'Bienvenue', browse: 'Voir les chapitres', musicTitle: 'Une mélodie pour ce moment.', musicText: 'La musique démarre uniquement lorsque vous le choisissez.', listen: 'Lancer la musique', pause: 'Mettre la musique en pause', replyTitle: 'Laisser une réponse', firstName: 'Votre prénom', message: 'Votre message', send: 'Envoyer ma réponse', footer: 'PRÉPARÉ AVEC SOIN POUR'
  },
  en: {
    loading: 'Opening your site…', unavailableTitle: 'This site is unavailable.', unavailableText: 'The link may be incorrect, suspended, or temporarily unavailable.', introTitle: 'A little surprise is waiting for you.', introText: 'A few pages were prepared just for you. Take your time and enjoy exploring.', openedText: 'Each chapter holds a thought chosen just for you.', replyDescription: 'Your message will be sent to the person who prepared this site.', home: 'Back to home', personalSite: 'A PERSONAL SITE', password: 'Site password', open: 'Open site', discover: 'Explore your site', welcome: 'Welcome', browse: 'Explore the chapters', musicTitle: 'A melody for this moment.', musicText: 'Music starts only when you choose.', listen: 'Listen', pause: 'Pause', replyTitle: 'Leave a reply', firstName: 'Your first name', message: 'Your message', send: 'Send my reply', footer: 'MADE WITH CARE FOR'
  },
  es: {
    loading: 'Abriendo el sitio…', unavailableTitle: 'Este sitio no está disponible.', unavailableText: 'El enlace puede ser incorrecto, estar suspendido o no estar disponible temporalmente.', introTitle: 'Te espera una pequeña sorpresa.', introText: 'Se han preparado unas páginas especialmente para ti. Descúbrelas sin prisa.', openedText: 'Cada capítulo guarda un pensamiento elegido para ti.', replyDescription: 'Tu mensaje llegará a quien preparó este sitio.', home: 'Volver al inicio', personalSite: 'UN SITIO PERSONAL', password: 'Contraseña del sitio', open: 'Abrir el sitio', discover: 'Descubrir el sitio', welcome: 'Bienvenido/a', browse: 'Explorar los capítulos', musicTitle: 'Una melodía para este momento.', musicText: 'La música solo empieza cuando tú lo decides.', listen: 'Escuchar', pause: 'Pausar', replyTitle: 'Dejar una respuesta', firstName: 'Tu nombre', message: 'Tu mensaje', send: 'Enviar mi respuesta', footer: 'CREADO CON CARIÑO PARA'
  },
  pt: {
    loading: 'A abrir o site…', unavailableTitle: 'Este site não está disponível.', unavailableText: 'O link pode estar incorreto, suspenso ou temporariamente indisponível.', introTitle: 'Há uma pequena surpresa à tua espera.', introText: 'Foram preparadas algumas páginas especialmente para ti. Descobre-as com calma.', openedText: 'Cada capítulo guarda um pensamento escolhido para ti.', replyDescription: 'A tua mensagem será enviada a quem preparou este site.', home: 'Voltar ao início', personalSite: 'UM SITE PESSOAL', password: 'Palavra-passe do site', open: 'Abrir o site', discover: 'Descobrir o site', welcome: 'Boas-vindas', browse: 'Explorar os capítulos', musicTitle: 'Uma melodia para este momento.', musicText: 'A música só começa quando quiseres.', listen: 'Ouvir', pause: 'Pausar', replyTitle: 'Deixar uma resposta', firstName: 'O teu nome', message: 'A tua mensagem', send: 'Enviar resposta', footer: 'CRIADO COM CARINHO PARA'
  },
  de: {
    loading: 'Website wird geöffnet…', unavailableTitle: 'Diese Website ist nicht verfügbar.', unavailableText: 'Der Link ist möglicherweise falsch, gesperrt oder vorübergehend nicht erreichbar.', introTitle: 'Eine kleine Überraschung wartet auf dich.', introText: 'Ein paar Seiten wurden extra für dich vorbereitet. Entdecke sie ganz in Ruhe.', openedText: 'Jedes Kapitel enthält einen Gedanken nur für dich.', replyDescription: 'Deine Nachricht wird an die Person gesendet, die diese Website gestaltet hat.', home: 'Zur Startseite', personalSite: 'EINE PERSÖNLICHE WEBSITE', password: 'Website-Passwort', open: 'Website öffnen', discover: 'Website entdecken', welcome: 'Willkommen', browse: 'Kapitel entdecken', musicTitle: 'Eine Melodie für diesen Moment.', musicText: 'Die Musik startet nur, wenn du es möchtest.', listen: 'Anhören', pause: 'Pausieren', replyTitle: 'Eine Antwort hinterlassen', firstName: 'Dein Vorname', message: 'Deine Nachricht', send: 'Antwort senden', footer: 'MIT LIEBE ERSTELLT FÜR'
  },
  it: {
    loading: 'Apertura del sito…', unavailableTitle: 'Questo sito non è disponibile.', unavailableText: 'Il link potrebbe essere errato, sospeso o temporaneamente non raggiungibile.', introTitle: 'Ti aspetta una piccola sorpresa.', introText: 'Abbiamo preparato alcune pagine apposta per te. Scoprile con calma.', openedText: 'Ogni capitolo custodisce un pensiero scelto per te.', replyDescription: 'Il tuo messaggio sarà inviato a chi ha preparato questo sito.', home: 'Torna alla home', personalSite: 'UN SITO PERSONALE', password: 'Password del sito', open: 'Apri il sito', discover: 'Scopri il sito', welcome: 'Benvenuto/a', browse: 'Esplora i capitoli', musicTitle: 'Una melodia per questo momento.', musicText: 'La musica parte solo quando lo scegli.', listen: 'Ascolta', pause: 'Pausa', replyTitle: 'Lascia una risposta', firstName: 'Il tuo nome', message: 'Il tuo messaggio', send: 'Invia la risposta', footer: 'CREATO CON CURA PER'
  },
  nl: {
    loading: 'De site wordt geopend…', unavailableTitle: 'Deze site is niet beschikbaar.', unavailableText: 'De link is mogelijk onjuist, opgeschort of tijdelijk niet bereikbaar.', introTitle: 'Er wacht een kleine verrassing op je.', introText: 'Er zijn speciaal voor jou een paar pagina’s gemaakt. Ontdek ze op je gemak.', openedText: 'Elk hoofdstuk bevat een gedachte speciaal voor jou.', replyDescription: 'Je bericht wordt bezorgd bij degene die deze site heeft gemaakt.', home: 'Terug naar home', personalSite: 'EEN PERSOONLIJKE SITE', password: 'Wachtwoord van de site', open: 'Site openen', discover: 'Ontdek de site', welcome: 'Welkom', browse: 'Hoofdstukken bekijken', musicTitle: 'Een melodie voor dit moment.', musicText: 'De muziek start alleen wanneer jij dat wilt.', listen: 'Luisteren', pause: 'Pauzeren', replyTitle: 'Een reactie achterlaten', firstName: 'Je voornaam', message: 'Je bericht', send: 'Reactie versturen', footer: 'MET ZORG GEMAAKT VOOR'
  },
  pl: {
    loading: 'Otwieranie strony…', unavailableTitle: 'Ta strona jest niedostępna.', unavailableText: 'Link może być nieprawidłowy, zawieszony lub chwilowo niedostępny.', introTitle: 'Czeka na Ciebie mała niespodzianka.', introText: 'Przygotowano dla Ciebie kilka stron. Odkrywaj je bez pośpiechu.', openedText: 'Każdy rozdział skrywa myśl wybraną specjalnie dla Ciebie.', replyDescription: 'Twoja wiadomość zostanie przekazana osobie, która przygotowała tę stronę.', home: 'Wróć na stronę główną', personalSite: 'OSOBISTA STRONA', password: 'Hasło do strony', open: 'Otwórz stronę', discover: 'Odkryj stronę', welcome: 'Witaj', browse: 'Odkryj rozdziały', musicTitle: 'Melodia na tę chwilę.', musicText: 'Muzyka zacznie grać, gdy o tym zdecydujesz.', listen: 'Odtwórz', pause: 'Wstrzymaj', replyTitle: 'Zostaw odpowiedź', firstName: 'Twoje imię', message: 'Twoja wiadomość', send: 'Wyślij odpowiedź', footer: 'STWORZONE Z TROSKĄ DLA'
  },
  ru: {
    loading: 'Открываем сайт…', unavailableTitle: 'Этот сайт недоступен.', unavailableText: 'Возможно, ссылка неверна, сайт приостановлен или временно недоступен.', introTitle: 'Тебя ждёт небольшой сюрприз.', introText: 'Для тебя подготовили несколько страниц. Не спеши и наслаждайся.', openedText: 'В каждой главе — мысль, выбранная специально для тебя.', replyDescription: 'Твоё сообщение получит человек, который подготовил этот сайт.', home: 'На главную', personalSite: 'ЛИЧНЫЙ САЙТ', password: 'Пароль сайта', open: 'Открыть сайт', discover: 'Открыть сайт', welcome: 'Добро пожаловать', browse: 'Перейти к главам', musicTitle: 'Мелодия для этого момента.', musicText: 'Музыка начнётся, только когда вы решите.', listen: 'Слушать', pause: 'Пауза', replyTitle: 'Оставить ответ', firstName: 'Ваше имя', message: 'Ваше сообщение', send: 'Отправить ответ', footer: 'СОЗДАНО С ЗАБОТОЙ ДЛЯ'
  },
  uk: {
    loading: 'Відкриваємо сайт…', unavailableTitle: 'Цей сайт недоступний.', unavailableText: 'Посилання може бути неправильним, сайт призупинено або він тимчасово недоступний.', introTitle: 'На тебе чекає маленький сюрприз.', introText: 'Для тебе підготували кілька сторінок. Відкривай їх не поспішаючи.', openedText: 'Кожен розділ містить думку, обрану саме для тебе.', replyDescription: 'Твоє повідомлення отримає людина, яка підготувала цей сайт.', home: 'На головну', personalSite: 'ОСОБИСТИЙ САЙТ', password: 'Пароль сайту', open: 'Відкрити сайт', discover: 'Відкрити сайт', welcome: 'Ласкаво просимо', browse: 'Переглянути розділи', musicTitle: 'Мелодія для цієї миті.', musicText: 'Музика почнеться, лише коли ви цього захочете.', listen: 'Слухати', pause: 'Пауза', replyTitle: 'Залишити відповідь', firstName: 'Ваше ім’я', message: 'Ваше повідомлення', send: 'Надіслати відповідь', footer: 'СТВОРЕНО З ТУРБОТОЮ ДЛЯ'
  },
  tr: {
    loading: 'Site açılıyor…', unavailableTitle: 'Bu site kullanılamıyor.', unavailableText: 'Bağlantı yanlış, askıya alınmış veya geçici olarak erişilemiyor olabilir.', introTitle: 'Seni küçük bir sürpriz bekliyor.', introText: 'Senin için özel birkaç sayfa hazırlandı. Acele etmeden keşfet.', openedText: 'Her bölüm senin için seçilmiş bir düşünce taşıyor.', replyDescription: 'Mesajın bu siteyi hazırlayan kişiye iletilecek.', home: 'Ana sayfaya dön', personalSite: 'KİŞİSEL BİR SİTE', password: 'Site şifresi', open: 'Siteyi aç', discover: 'Siteyi keşfet', welcome: 'Hoş geldin', browse: 'Bölümleri keşfet', musicTitle: 'Bu ana özel bir melodi.', musicText: 'Müzik yalnızca sen istediğinde başlar.', listen: 'Dinle', pause: 'Duraklat', replyTitle: 'Yanıt bırak', firstName: 'Adın', message: 'Mesajın', send: 'Yanıtımı gönder', footer: 'ÖZENLE HAZIRLANDI'
  },
  ar: {
    loading: 'جارٍ فتح الموقع…', unavailableTitle: 'هذا الموقع غير متاح.', unavailableText: 'قد يكون الرابط غير صحيح أو الموقع موقوفًا أو غير متاح مؤقتًا.', introTitle: 'هناك مفاجأة صغيرة بانتظارك.', introText: 'أعددنا لك صفحات مميزة. خذ وقتك واكتشفها.', openedText: 'كل فصل يحمل فكرة اخترناها لك.', replyDescription: 'ستصل رسالتك إلى الشخص الذي أعدّ هذا الموقع.', home: 'العودة إلى الرئيسية', personalSite: 'موقع شخصي', password: 'كلمة مرور الموقع', open: 'فتح الموقع', discover: 'اكتشف الموقع', welcome: 'مرحبًا', browse: 'تصفّح الفصول', musicTitle: 'لحن لهذه اللحظة.', musicText: 'لن تبدأ الموسيقى إلا عندما تختار ذلك.', listen: 'استمع', pause: 'إيقاف مؤقت', replyTitle: 'اترك ردًا', firstName: 'اسمك الأول', message: 'رسالتك', send: 'إرسال الرد', footer: 'صُمّم بعناية من أجل'
  },
  hi: {
    loading: 'साइट खुल रही है…', unavailableTitle: 'यह साइट उपलब्ध नहीं है।', unavailableText: 'लिंक गलत, निलंबित या कुछ समय के लिए अनुपलब्ध हो सकता है।', introTitle: 'आपके लिए एक छोटा-सा सरप्राइज़ है।', introText: 'आपके लिए कुछ खास पन्ने तैयार किए गए हैं। आराम से देखें।', openedText: 'हर अध्याय में आपके लिए चुना गया एक विचार है।', replyDescription: 'आपका संदेश इस साइट को तैयार करने वाले व्यक्ति तक पहुँचेगा।', home: 'होम पर लौटें', personalSite: 'एक निजी साइट', password: 'साइट का पासवर्ड', open: 'साइट खोलें', discover: 'साइट देखें', welcome: 'स्वागत है', browse: 'अध्याय देखें', musicTitle: 'इस पल के लिए एक धुन।', musicText: 'संगीत तभी शुरू होगा जब आप चाहेंगे।', listen: 'सुनें', pause: 'रोकें', replyTitle: 'जवाब लिखें', firstName: 'आपका पहला नाम', message: 'आपका संदेश', send: 'जवाब भेजें', footer: 'प्यार से बनाया गया'
  },
  zh: {
    loading: '正在打开网站…', unavailableTitle: '此网站暂时无法访问。', unavailableText: '链接可能有误、已暂停或暂时不可用。', introTitle: '有一份小惊喜正等着你。', introText: '我们为你准备了几页内容，请慢慢欣赏。', openedText: '每个章节都藏着一份为你挑选的心意。', replyDescription: '你的留言会发送给制作这个网站的人。', home: '返回首页', personalSite: '私人网站', password: '网站密码', open: '打开网站', discover: '探索网站', welcome: '欢迎', browse: '浏览章节', musicTitle: '此刻的旋律。', musicText: '只有在你选择后，音乐才会播放。', listen: '播放', pause: '暂停', replyTitle: '留下回复', firstName: '你的名字', message: '你的留言', send: '发送回复', footer: '用心为你制作'
  },
  ja: {
    loading: 'サイトを開いています…', unavailableTitle: 'このサイトは利用できません。', unavailableText: 'リンクが正しくないか、停止中、または一時的に利用できない可能性があります。', introTitle: '小さなサプライズが待っています。', introText: 'あなたのためにページを用意しました。ゆっくりご覧ください。', openedText: 'どの章にも、あなたのために選んだ思いが込められています。', replyDescription: 'メッセージはこのサイトを作った人に届きます。', home: 'ホームに戻る', personalSite: 'あなただけのサイト', password: 'サイトのパスワード', open: 'サイトを開く', discover: 'サイトを見る', welcome: 'ようこそ', browse: '章を見る', musicTitle: 'この瞬間のためのメロディ。', musicText: '音楽は選択したときだけ再生されます。', listen: '聴く', pause: '一時停止', replyTitle: '返信を残す', firstName: 'お名前', message: 'メッセージ', send: '返信を送信', footer: '心を込めて制作'
  },
  ko: {
    loading: '사이트를 여는 중…', unavailableTitle: '이 사이트를 사용할 수 없습니다.', unavailableText: '링크가 잘못되었거나 정지되었거나 일시적으로 사용할 수 없을 수 있습니다.', introTitle: '작은 깜짝 선물이 기다리고 있어요.', introText: '당신을 위해 몇 페이지를 준비했어요. 천천히 둘러보세요.', openedText: '각 챕터에는 당신을 위해 고른 마음이 담겨 있어요.', replyDescription: '메시지는 이 사이트를 준비한 사람에게 전달됩니다.', home: '홈으로 돌아가기', personalSite: '개인 사이트', password: '사이트 비밀번호', open: '사이트 열기', discover: '사이트 둘러보기', welcome: '환영합니다', browse: '챕터 둘러보기', musicTitle: '이 순간을 위한 멜로디.', musicText: '원할 때만 음악이 재생됩니다.', listen: '듣기', pause: '일시정지', replyTitle: '답장 남기기', firstName: '이름', message: '메시지', send: '답장 보내기', footer: '정성을 담아 만들었습니다'
  },
  sw: {
    loading: 'Tovuti inafunguliwa…', unavailableTitle: 'Tovuti hii haipatikani.', unavailableText: 'Kiungo kinaweza kuwa si sahihi, kimesimamishwa au hakipatikani kwa muda.', introTitle: 'Mshangao mdogo unakungoja.', introText: 'Kurasa chache zimeandaliwa kwa ajili yako. Zichunguze polepole.', openedText: 'Kila sura ina wazo lililochaguliwa kwa ajili yako.', replyDescription: 'Ujumbe wako utatumwa kwa mtu aliyeandaa tovuti hii.', home: 'Rudi mwanzo', personalSite: 'TOVUTI BINAFSI', password: 'Nenosiri la tovuti', open: 'Fungua tovuti', discover: 'Gundua tovuti', welcome: 'Karibu', browse: 'Angalia sura', musicTitle: 'Wimbo wa wakati huu.', musicText: 'Muziki utaanza utakapoamua.', listen: 'Sikiliza', pause: 'Sitisha', replyTitle: 'Acha jibu', firstName: 'Jina lako la kwanza', message: 'Ujumbe wako', send: 'Tuma jibu', footer: 'IMETENGENEZWA KWA UPENDO KWA'
  }
}

const REPLY_COPY: Record<GiftPublicLanguage, GiftReplyCopy> = {
  fr: { suggestion: 'Un remerciement, un souvenir ou quelques mots personnels : écrivez ce que vous aimeriez lui dire.', privacy: 'Votre message est transmis à la personne qui a préparé ce cadeau. Il reste privé et n’apparaît pas sur le site public.', sentTitle: 'Votre réponse a bien été envoyée.', sentDescription: 'Merci d’avoir pris le temps de répondre. La personne qui a préparé ce cadeau pourra lire votre message.', error: 'Votre réponse n’a pas pu être envoyée. Vérifiez les champs et réessayez.' },
  en: { suggestion: 'A thank-you, a memory, or a few personal words—write what you would like to tell them.', privacy: 'Your message is sent privately to the person who prepared this gift. It will not appear on the public site.', sentTitle: 'Your reply has been sent.', sentDescription: 'Thank you for taking the time to reply. The person who prepared this gift can now read your message.', error: 'Your reply could not be sent. Check the fields and try again.' },
  es: { suggestion: 'Un agradecimiento, un recuerdo o unas palabras personales: escribe lo que te gustaría decirle.', privacy: 'Tu mensaje se enviará en privado a quien preparó este regalo. No aparecerá en el sitio público.', sentTitle: 'Tu respuesta se ha enviado.', sentDescription: 'Gracias por tomarte el tiempo de responder. Quien preparó este regalo ya puede leer tu mensaje.', error: 'No se pudo enviar tu respuesta. Comprueba los campos e inténtalo de nuevo.' },
  pt: { suggestion: 'Um agradecimento, uma recordação ou algumas palavras pessoais: escreve o que gostarias de lhe dizer.', privacy: 'A tua mensagem será enviada em privado a quem preparou este presente. Não será publicada no site.', sentTitle: 'A tua resposta foi enviada.', sentDescription: 'Obrigado por responderes. A pessoa que preparou este presente já pode ler a tua mensagem.', error: 'Não foi possível enviar a tua resposta. Verifica os campos e tenta novamente.' },
  de: { suggestion: 'Ein Dankeschön, eine Erinnerung oder ein paar persönliche Worte – schreibe, was du sagen möchtest.', privacy: 'Deine Nachricht wird privat an die Person gesendet, die dieses Geschenk vorbereitet hat. Sie erscheint nicht auf der öffentlichen Website.', sentTitle: 'Deine Antwort wurde gesendet.', sentDescription: 'Danke, dass du dir Zeit für eine Antwort genommen hast. Die Person, die dieses Geschenk vorbereitet hat, kann deine Nachricht jetzt lesen.', error: 'Deine Antwort konnte nicht gesendet werden. Prüfe die Felder und versuche es erneut.' },
  it: { suggestion: 'Un ringraziamento, un ricordo o qualche parola personale: scrivi ciò che vorresti dirgli o dirle.', privacy: 'Il tuo messaggio sarà inviato in privato a chi ha preparato questo regalo. Non apparirà sul sito pubblico.', sentTitle: 'La tua risposta è stata inviata.', sentDescription: 'Grazie per aver dedicato del tempo alla risposta. Chi ha preparato questo regalo ora può leggere il tuo messaggio.', error: 'Non è stato possibile inviare la risposta. Controlla i campi e riprova.' },
  nl: { suggestion: 'Een bedankje, een herinnering of een paar persoonlijke woorden: schrijf wat je graag wilt zeggen.', privacy: 'Je bericht wordt privé verstuurd naar degene die dit cadeau heeft gemaakt. Het verschijnt niet op de openbare site.', sentTitle: 'Je antwoord is verstuurd.', sentDescription: 'Bedankt dat je de tijd hebt genomen om te reageren. De maker van dit cadeau kan je bericht nu lezen.', error: 'Je antwoord kon niet worden verstuurd. Controleer de velden en probeer het opnieuw.' },
  pl: { suggestion: 'Podziękowanie, wspomnienie lub kilka osobistych słów — napisz, co chcesz przekazać.', privacy: 'Wiadomość zostanie przekazana prywatnie osobie, która przygotowała ten prezent. Nie pojawi się na publicznej stronie.', sentTitle: 'Twoja odpowiedź została wysłana.', sentDescription: 'Dziękujemy za poświęcony czas. Osoba, która przygotowała ten prezent, może już przeczytać Twoją wiadomość.', error: 'Nie udało się wysłać odpowiedzi. Sprawdź pola i spróbuj ponownie.' },
  ru: { suggestion: 'Поблагодарите, поделитесь воспоминанием или напишите несколько личных слов — всё, что хотите сказать.', privacy: 'Сообщение будет отправлено лично человеку, подготовившему этот подарок. На открытом сайте оно не появится.', sentTitle: 'Ваш ответ отправлен.', sentDescription: 'Спасибо, что нашли время ответить. Человек, подготовивший этот подарок, теперь сможет прочитать ваше сообщение.', error: 'Не удалось отправить ответ. Проверьте поля и попробуйте ещё раз.' },
  uk: { suggestion: 'Подякуйте, поділіться спогадом або напишіть кілька особистих слів — усе, що хочете сказати.', privacy: 'Повідомлення буде надіслано особисто людині, яка підготувала цей подарунок. На публічному сайті воно не з’явиться.', sentTitle: 'Вашу відповідь надіслано.', sentDescription: 'Дякуємо, що знайшли час відповісти. Людина, яка підготувала цей подарунок, тепер зможе прочитати ваше повідомлення.', error: 'Не вдалося надіслати відповідь. Перевірте поля та спробуйте ще раз.' },
  tr: { suggestion: 'Bir teşekkür, bir anı ya da birkaç kişisel söz: söylemek istediklerini yaz.', privacy: 'Mesajın bu hediyeyi hazırlayan kişiye özel olarak iletilir. Herkese açık sitede görünmez.', sentTitle: 'Yanıtın gönderildi.', sentDescription: 'Yanıt vermeye zaman ayırdığın için teşekkürler. Bu hediyeyi hazırlayan kişi artık mesajını okuyabilir.', error: 'Yanıtın gönderilemedi. Alanları kontrol edip tekrar dene.' },
  ar: { suggestion: 'اكتب كلمة شكر أو ذكرى جميلة أو بضع كلمات شخصية تودّ قولها.', privacy: 'ستُرسل رسالتك بشكل خاص إلى من أعدّ هذه الهدية، ولن تظهر على الموقع العام.', sentTitle: 'تم إرسال ردك.', sentDescription: 'شكرًا لوقتك. يمكن الآن لمن أعدّ هذه الهدية قراءة رسالتك.', error: 'تعذّر إرسال ردك. تحقّق من الحقول وحاول مرة أخرى.' },
  hi: { suggestion: 'धन्यवाद कहें, कोई याद साझा करें या कुछ निजी शब्द लिखें—जो आप उनसे कहना चाहते हैं।', privacy: 'आपका संदेश इस उपहार को तैयार करने वाले व्यक्ति को निजी रूप से भेजा जाएगा। यह सार्वजनिक साइट पर दिखाई नहीं देगा।', sentTitle: 'आपका जवाब भेज दिया गया है।', sentDescription: 'जवाब देने के लिए समय निकालने का धन्यवाद। इस उपहार को तैयार करने वाला व्यक्ति अब आपका संदेश पढ़ सकता है।', error: 'आपका जवाब नहीं भेजा जा सका। फ़ील्ड जाँचें और फिर कोशिश करें।' },
  zh: { suggestion: '写下感谢、回忆，或几句想对对方说的心里话。', privacy: '消息会私下发送给准备这份礼物的人，不会显示在公开页面上。', sentTitle: '回复已发送。', sentDescription: '感谢你抽出时间回复。准备这份礼物的人现在可以看到你的留言。', error: '回复发送失败。请检查填写内容后重试。' },
  ja: { suggestion: '感謝の言葉や思い出、伝えたい気持ちを自由に書いてください。', privacy: 'メッセージはこのギフトを用意した人に個別に送られ、公開ページには表示されません。', sentTitle: '返信を送信しました。', sentDescription: '返信してくださりありがとうございます。このギフトを用意した人がメッセージを読めるようになりました。', error: '返信を送信できませんでした。入力内容を確認して、もう一度お試しください。' },
  ko: { suggestion: '고마운 마음이나 추억, 전하고 싶은 말을 자유롭게 적어 주세요.', privacy: '메시지는 이 선물을 준비한 사람에게 비공개로 전달되며 공개 사이트에는 표시되지 않습니다.', sentTitle: '답장을 보냈습니다.', sentDescription: '답장을 남겨 주셔서 감사합니다. 이 선물을 준비한 사람이 이제 메시지를 읽을 수 있습니다.', error: '답장을 보내지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요.' },
  sw: { suggestion: 'Andika shukrani, kumbukumbu au maneno machache ya moyoni unayotaka kumwambia.', privacy: 'Ujumbe wako utatumwa kwa faragha kwa mtu aliyeandaa zawadi hii. Hautaonekana kwenye tovuti ya umma.', sentTitle: 'Jibu lako limetumwa.', sentDescription: 'Asante kwa kuchukua muda kujibu. Mtu aliyeandaa zawadi hii sasa anaweza kusoma ujumbe wako.', error: 'Jibu lako halikuweza kutumwa. Kagua sehemu ulizojaza na ujaribu tena.' }
}

export function giftPublicCopy(language: string): GiftPublicCopy {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return COPY[locale] ?? COPY.fr
}

export function giftReplyCopy(language: string): GiftReplyCopy {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return REPLY_COPY[locale] ?? REPLY_COPY.fr
}

export function giftDockLabels(language: string): GiftDockLabels {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return DOCK_LABELS[locale] ?? DOCK_LABELS.fr
}

export function giftRecipientGreeting(language: string, gender: string): string | undefined {
  if (gender !== 'female' && gender !== 'male') return undefined
  const locale = language.toLowerCase().split('-')[0]
  if (locale === 'fr') return gender === 'female' ? 'Chère' : 'Cher'
  if (locale === 'es') return gender === 'female' ? 'Querida' : 'Querido'
  if (locale === 'pt') return gender === 'female' ? 'Querida' : 'Querido'
  if (locale === 'it') return gender === 'female' ? 'Cara' : 'Caro'
  if (locale === 'de') return gender === 'female' ? 'Liebe' : 'Lieber'
  if (locale === 'ru') return gender === 'female' ? 'Дорогая' : 'Дорогой'
  if (locale === 'uk') return gender === 'female' ? 'Дорога' : 'Дорогий'
  if (locale === 'pl') return gender === 'female' ? 'Droga' : 'Drogi'
  return undefined
}
