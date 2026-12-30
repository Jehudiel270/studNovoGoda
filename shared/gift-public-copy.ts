export type GiftPublicLanguage = 'fr' | 'en' | 'es' | 'pt' | 'de' | 'it' | 'nl' | 'pl' | 'ru' | 'uk' | 'tr' | 'ar' | 'hi' | 'zh' | 'ja' | 'ko' | 'sw'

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
  createOwnSite: string
  footer: string
}

export type GiftDockLabels = {
  navigation: string
  controls: string
  openControls: string
  closeControls: string
  volume: string
  switchToLight: string
  switchToDark: string
  reduceEffects: string
  restoreEffects: string
}

const DOCK_LABELS: Record<GiftPublicLanguage, GiftDockLabels> = {
  fr: { navigation: 'Navigation principale', controls: 'Commandes du site', openControls: 'Ouvrir les commandes du site', closeControls: 'Fermer les commandes du site', volume: 'Volume de la musique', switchToLight: 'Passer au mode clair', switchToDark: 'Passer au mode sombre', reduceEffects: 'Réduire les effets animés', restoreEffects: 'Réactiver les effets animés' },
  en: { navigation: 'Main navigation', controls: 'Site controls', openControls: 'Open site controls', closeControls: 'Close site controls', volume: 'Music volume', switchToLight: 'Switch to light mode', switchToDark: 'Switch to dark mode', reduceEffects: 'Reduce motion effects', restoreEffects: 'Enable motion effects' },
  es: { navigation: 'Navegación principal', controls: 'Controles del sitio', openControls: 'Abrir controles del sitio', closeControls: 'Cerrar controles del sitio', volume: 'Volumen de la música', switchToLight: 'Cambiar al modo claro', switchToDark: 'Cambiar al modo oscuro', reduceEffects: 'Reducir los efectos animados', restoreEffects: 'Activar los efectos animados' },
  pt: { navigation: 'Navegação principal', controls: 'Controlos do site', openControls: 'Abrir controlos do site', closeControls: 'Fechar controlos do site', volume: 'Volume da música', switchToLight: 'Mudar para o modo claro', switchToDark: 'Mudar para o modo escuro', reduceEffects: 'Reduzir os efeitos animados', restoreEffects: 'Ativar os efeitos animados' },
  de: { navigation: 'Hauptnavigation', controls: 'Website-Steuerung', openControls: 'Website-Steuerung öffnen', closeControls: 'Website-Steuerung schließen', volume: 'Musiklautstärke', switchToLight: 'Zum hellen Design wechseln', switchToDark: 'Zum dunklen Design wechseln', reduceEffects: 'Animationen reduzieren', restoreEffects: 'Animationen aktivieren' },
  it: { navigation: 'Navigazione principale', controls: 'Comandi del sito', openControls: 'Apri i comandi del sito', closeControls: 'Chiudi i comandi del sito', volume: 'Volume della musica', switchToLight: 'Passa al tema chiaro', switchToDark: 'Passa al tema scuro', reduceEffects: 'Riduci gli effetti animati', restoreEffects: 'Riattiva gli effetti animati' },
  nl: { navigation: 'Hoofdnavigatie', controls: 'Sitebediening', openControls: 'Sitebediening openen', closeControls: 'Sitebediening sluiten', volume: 'Muziekvolume', switchToLight: 'Naar lichte modus schakelen', switchToDark: 'Naar donkere modus schakelen', reduceEffects: 'Bewegingseffecten verminderen', restoreEffects: 'Bewegingseffecten inschakelen' },
  pl: { navigation: 'Nawigacja główna', controls: 'Sterowanie stroną', openControls: 'Otwórz sterowanie stroną', closeControls: 'Zamknij sterowanie stroną', volume: 'Głośność muzyki', switchToLight: 'Przełącz na jasny motyw', switchToDark: 'Przełącz na ciemny motyw', reduceEffects: 'Ogranicz animacje', restoreEffects: 'Włącz animacje' },
  ru: { navigation: 'Основная навигация', controls: 'Управление сайтом', openControls: 'Открыть управление сайтом', closeControls: 'Закрыть управление сайтом', volume: 'Громкость музыки', switchToLight: 'Включить светлую тему', switchToDark: 'Включить тёмную тему', reduceEffects: 'Уменьшить анимацию', restoreEffects: 'Включить анимацию' },
  uk: { navigation: 'Основна навігація', controls: 'Керування сайтом', openControls: 'Відкрити керування сайтом', closeControls: 'Закрити керування сайтом', volume: 'Гучність музики', switchToLight: 'Увімкнути світлу тему', switchToDark: 'Увімкнути темну тему', reduceEffects: 'Зменшити анімацію', restoreEffects: 'Увімкнути анімацію' },
  tr: { navigation: 'Ana gezinme', controls: 'Site kontrolleri', openControls: 'Site kontrollerini aç', closeControls: 'Site kontrollerini kapat', volume: 'Müzik sesi', switchToLight: 'Açık temaya geç', switchToDark: 'Koyu temaya geç', reduceEffects: 'Hareket efektlerini azalt', restoreEffects: 'Hareket efektlerini aç' },
  ar: { navigation: 'التنقل الرئيسي', controls: 'عناصر التحكم بالموقع', openControls: 'فتح عناصر التحكم بالموقع', closeControls: 'إغلاق عناصر التحكم بالموقع', volume: 'مستوى صوت الموسيقى', switchToLight: 'التبديل إلى الوضع الفاتح', switchToDark: 'التبديل إلى الوضع الداكن', reduceEffects: 'تقليل الحركة', restoreEffects: 'تفعيل الحركة' },
  hi: { navigation: 'मुख्य नेविगेशन', controls: 'साइट नियंत्रण', openControls: 'साइट नियंत्रण खोलें', closeControls: 'साइट नियंत्रण बंद करें', volume: 'संगीत की आवाज़', switchToLight: 'लाइट मोड पर जाएँ', switchToDark: 'डार्क मोड पर जाएँ', reduceEffects: 'एनिमेशन कम करें', restoreEffects: 'एनिमेशन चालू करें' },
  zh: { navigation: '主导航', controls: '网站控制', openControls: '打开网站控制', closeControls: '关闭网站控制', volume: '音乐音量', switchToLight: '切换到浅色模式', switchToDark: '切换到深色模式', reduceEffects: '减少动态效果', restoreEffects: '启用动态效果' },
  ja: { navigation: 'メインナビゲーション', controls: 'サイトの操作', openControls: 'サイトの操作を開く', closeControls: 'サイトの操作を閉じる', volume: '音楽の音量', switchToLight: 'ライトモードに切り替え', switchToDark: 'ダークモードに切り替え', reduceEffects: 'アニメーションを減らす', restoreEffects: 'アニメーションを有効にする' },
  ko: { navigation: '기본 탐색', controls: '사이트 제어', openControls: '사이트 제어 열기', closeControls: '사이트 제어 닫기', volume: '음악 볼륨', switchToLight: '라이트 모드로 전환', switchToDark: '다크 모드로 전환', reduceEffects: '애니메이션 줄이기', restoreEffects: '애니메이션 켜기' },
  sw: { navigation: 'Urambazaji mkuu', controls: 'Vidhibiti vya tovuti', openControls: 'Fungua vidhibiti vya tovuti', closeControls: 'Funga vidhibiti vya tovuti', volume: 'Sauti ya muziki', switchToLight: 'Badili kwenda hali ya mwanga', switchToDark: 'Badili kwenda hali ya giza', reduceEffects: 'Punguza miondoko', restoreEffects: 'Washa miondoko' }
}

const COPY: Record<GiftPublicLanguage, GiftPublicCopy> = {
  fr: {
    loading: 'Ouverture du site…', unavailableTitle: 'Ce site n’est pas disponible.', unavailableText: 'Le lien est peut-être incorrect, suspendu ou temporairement inaccessible.', introTitle: 'Une petite surprise t’attend.', introText: 'Quelques pages ont été préparées spécialement pour toi. Prends ton temps pour les découvrir.', openedText: 'Chaque chapitre est une pensée choisie pour toi.', replyDescription: 'Ce formulaire sert à envoyer un message privé à la personne qui a préparé ce site. Votre réponse ne sera pas affichée sur le site.', home: 'Retour à l’accueil', personalSite: 'UN SITE PERSONNEL', password: 'Mot de passe du site', open: 'Ouvrir le site', discover: 'Découvrir le site', welcome: 'Bienvenue', browse: 'Parcourir les chapitres', musicTitle: 'Une mélodie pour ce moment.', musicText: 'La musique ne démarre que lorsque tu le demandes.', listen: 'Écouter', pause: 'Mettre en pause', replyTitle: 'Laisser une réponse', firstName: 'Votre prénom', message: 'Votre message', send: 'Envoyer ma réponse', createOwnSite: 'Créer votre propre site', footer: 'CRÉÉ AVEC SOIN POUR'
  },
  en: {
    loading: 'Opening your site…', unavailableTitle: 'This site is unavailable.', unavailableText: 'The link may be incorrect, suspended, or temporarily unavailable.', introTitle: 'A little surprise is waiting for you.', introText: 'A few pages were prepared just for you. Take your time and enjoy exploring.', openedText: 'Each chapter holds a thought chosen just for you.', replyDescription: 'Use this form to send a private message to the person who prepared this site. Your reply will not be shown on the site.', home: 'Back to home', personalSite: 'A PERSONAL SITE', password: 'Site password', open: 'Open site', discover: 'Explore your site', welcome: 'Welcome', browse: 'Explore the chapters', musicTitle: 'A melody for this moment.', musicText: 'Music starts only when you choose.', listen: 'Listen', pause: 'Pause', replyTitle: 'Leave a reply', firstName: 'Your first name', message: 'Your message', send: 'Send my reply', createOwnSite: 'Create your own site', footer: 'MADE WITH CARE FOR'
  },
  es: {
    loading: 'Abriendo el sitio…', unavailableTitle: 'Este sitio no está disponible.', unavailableText: 'El enlace puede ser incorrecto, estar suspendido o no estar disponible temporalmente.', introTitle: 'Te espera una pequeña sorpresa.', introText: 'Se han preparado unas páginas especialmente para ti. Descúbrelas sin prisa.', openedText: 'Cada capítulo guarda un pensamiento elegido para ti.', replyDescription: 'Este formulario sirve para enviar un mensaje privado a la persona que preparó este sitio. Tu respuesta no se mostrará en el sitio.', home: 'Volver al inicio', personalSite: 'UN SITIO PERSONAL', password: 'Contraseña del sitio', open: 'Abrir el sitio', discover: 'Descubrir el sitio', welcome: 'Bienvenido/a', browse: 'Explorar los capítulos', musicTitle: 'Una melodía para este momento.', musicText: 'La música solo empieza cuando tú lo decides.', listen: 'Escuchar', pause: 'Pausar', replyTitle: 'Dejar una respuesta', firstName: 'Tu nombre', message: 'Tu mensaje', send: 'Enviar mi respuesta', createOwnSite: 'Crea tu propio sitio', footer: 'CREADO CON CARIÑO PARA'
  },
  pt: {
    loading: 'A abrir o site…', unavailableTitle: 'Este site não está disponível.', unavailableText: 'O link pode estar incorreto, suspenso ou temporariamente indisponível.', introTitle: 'Há uma pequena surpresa à tua espera.', introText: 'Foram preparadas algumas páginas especialmente para ti. Descobre-as com calma.', openedText: 'Cada capítulo guarda um pensamento escolhido para ti.', replyDescription: 'Este formulário serve para enviar uma mensagem privada a quem preparou este site. A tua resposta não será mostrada no site.', home: 'Voltar ao início', personalSite: 'UM SITE PESSOAL', password: 'Palavra-passe do site', open: 'Abrir o site', discover: 'Descobrir o site', welcome: 'Boas-vindas', browse: 'Explorar os capítulos', musicTitle: 'Uma melodia para este momento.', musicText: 'A música só começa quando quiseres.', listen: 'Ouvir', pause: 'Pausar', replyTitle: 'Deixar uma resposta', firstName: 'O teu nome', message: 'A tua mensagem', send: 'Enviar resposta', createOwnSite: 'Crie o seu próprio site', footer: 'CRIADO COM CARINHO PARA'
  },
  de: {
    loading: 'Website wird geöffnet…', unavailableTitle: 'Diese Website ist nicht verfügbar.', unavailableText: 'Der Link ist möglicherweise falsch, gesperrt oder vorübergehend nicht erreichbar.', introTitle: 'Eine kleine Überraschung wartet auf dich.', introText: 'Ein paar Seiten wurden extra für dich vorbereitet. Entdecke sie ganz in Ruhe.', openedText: 'Jedes Kapitel enthält einen Gedanken nur für dich.', replyDescription: 'Mit diesem Formular sendest du eine private Nachricht an die Person, die diese Website erstellt hat. Deine Antwort wird nicht auf der Website angezeigt.', home: 'Zur Startseite', personalSite: 'EINE PERSÖNLICHE WEBSITE', password: 'Website-Passwort', open: 'Website öffnen', discover: 'Website entdecken', welcome: 'Willkommen', browse: 'Kapitel entdecken', musicTitle: 'Eine Melodie für diesen Moment.', musicText: 'Die Musik startet nur, wenn du es möchtest.', listen: 'Anhören', pause: 'Pausieren', replyTitle: 'Eine Antwort hinterlassen', firstName: 'Dein Vorname', message: 'Deine Nachricht', send: 'Antwort senden', createOwnSite: 'Erstelle deine eigene Website', footer: 'MIT LIEBE ERSTELLT FÜR'
  },
  it: {
    loading: 'Apertura del sito…', unavailableTitle: 'Questo sito non è disponibile.', unavailableText: 'Il link potrebbe essere errato, sospeso o temporaneamente non raggiungibile.', introTitle: 'Ti aspetta una piccola sorpresa.', introText: 'Abbiamo preparato alcune pagine apposta per te. Scoprile con calma.', openedText: 'Ogni capitolo custodisce un pensiero scelto per te.', replyDescription: 'Questo modulo serve a inviare un messaggio privato a chi ha preparato questo sito. La tua risposta non sarà mostrata sul sito.', home: 'Torna alla home', personalSite: 'UN SITO PERSONALE', password: 'Password del sito', open: 'Apri il sito', discover: 'Scopri il sito', welcome: 'Benvenuto/a', browse: 'Esplora i capitoli', musicTitle: 'Una melodia per questo momento.', musicText: 'La musica parte solo quando lo scegli.', listen: 'Ascolta', pause: 'Pausa', replyTitle: 'Lascia una risposta', firstName: 'Il tuo nome', message: 'Il tuo messaggio', send: 'Invia la risposta', createOwnSite: 'Crea il tuo sito', footer: 'CREATO CON CURA PER'
  },
  nl: {
    loading: 'De site wordt geopend…', unavailableTitle: 'Deze site is niet beschikbaar.', unavailableText: 'De link is mogelijk onjuist, opgeschort of tijdelijk niet bereikbaar.', introTitle: 'Er wacht een kleine verrassing op je.', introText: 'Er zijn speciaal voor jou een paar pagina’s gemaakt. Ontdek ze op je gemak.', openedText: 'Elk hoofdstuk bevat een gedachte speciaal voor jou.', replyDescription: 'Gebruik dit formulier om een privébericht te sturen naar de persoon die deze site heeft gemaakt. Je antwoord wordt niet op de site getoond.', home: 'Terug naar home', personalSite: 'EEN PERSOONLIJKE SITE', password: 'Wachtwoord van de site', open: 'Site openen', discover: 'Ontdek de site', welcome: 'Welkom', browse: 'Hoofdstukken bekijken', musicTitle: 'Een melodie voor dit moment.', musicText: 'De muziek start alleen wanneer jij dat wilt.', listen: 'Luisteren', pause: 'Pauzeren', replyTitle: 'Een reactie achterlaten', firstName: 'Je voornaam', message: 'Je bericht', send: 'Reactie versturen', createOwnSite: 'Maak je eigen site', footer: 'MET ZORG GEMAAKT VOOR'
  },
  pl: {
    loading: 'Otwieranie strony…', unavailableTitle: 'Ta strona jest niedostępna.', unavailableText: 'Link może być nieprawidłowy, zawieszony lub chwilowo niedostępny.', introTitle: 'Czeka na Ciebie mała niespodzianka.', introText: 'Przygotowano dla Ciebie kilka stron. Odkrywaj je bez pośpiechu.', openedText: 'Każdy rozdział skrywa myśl wybraną specjalnie dla Ciebie.', replyDescription: 'Ten formularz służy do wysłania prywatnej wiadomości do osoby, która przygotowała tę stronę. Twoja odpowiedź nie zostanie pokazana na stronie.', home: 'Wróć na stronę główną', personalSite: 'OSOBISTA STRONA', password: 'Hasło do strony', open: 'Otwórz stronę', discover: 'Odkryj stronę', welcome: 'Witaj', browse: 'Odkryj rozdziały', musicTitle: 'Melodia na tę chwilę.', musicText: 'Muzyka zacznie grać, gdy o tym zdecydujesz.', listen: 'Odtwórz', pause: 'Wstrzymaj', replyTitle: 'Zostaw odpowiedź', firstName: 'Twoje imię', message: 'Twoja wiadomość', send: 'Wyślij odpowiedź', createOwnSite: 'Stwórz własną stronę', footer: 'STWORZONE Z TROSKĄ DLA'
  },
  ru: {
    loading: 'Открываем сайт…', unavailableTitle: 'Этот сайт недоступен.', unavailableText: 'Возможно, ссылка неверна, сайт приостановлен или временно недоступен.', introTitle: 'Тебя ждёт небольшой сюрприз.', introText: 'Для тебя подготовили несколько страниц. Не спеши и наслаждайся.', openedText: 'В каждой главе — мысль, выбранная специально для тебя.', replyDescription: 'Эта форма служит для отправки личного сообщения человеку, который подготовил этот сайт. Ваш ответ не будет показан на сайте.', home: 'На главную', personalSite: 'ЛИЧНЫЙ САЙТ', password: 'Пароль сайта', open: 'Открыть сайт', discover: 'Открыть сайт', welcome: 'Добро пожаловать', browse: 'Перейти к главам', musicTitle: 'Мелодия для этого момента.', musicText: 'Музыка начнётся, только когда вы решите.', listen: 'Слушать', pause: 'Пауза', replyTitle: 'Оставить ответ', firstName: 'Ваше имя', message: 'Ваше сообщение', send: 'Отправить ответ', createOwnSite: 'Создайте свой сайт', footer: 'СОЗДАНО С ЗАБОТОЙ ДЛЯ'
  },
  uk: {
    loading: 'Відкриваємо сайт…', unavailableTitle: 'Цей сайт недоступний.', unavailableText: 'Посилання може бути неправильним, сайт призупинено або він тимчасово недоступний.', introTitle: 'На тебе чекає маленький сюрприз.', introText: 'Для тебе підготували кілька сторінок. Відкривай їх не поспішаючи.', openedText: 'Кожен розділ містить думку, обрану саме для тебе.', replyDescription: 'Ця форма слугує для надсилання приватного повідомлення людині, яка підготувала цей сайт. Твою відповідь не показуватимуть на сайті.', home: 'На головну', personalSite: 'ОСОБИСТИЙ САЙТ', password: 'Пароль сайту', open: 'Відкрити сайт', discover: 'Відкрити сайт', welcome: 'Ласкаво просимо', browse: 'Переглянути розділи', musicTitle: 'Мелодія для цієї миті.', musicText: 'Музика почнеться, лише коли ви цього захочете.', listen: 'Слухати', pause: 'Пауза', replyTitle: 'Залишити відповідь', firstName: 'Ваше ім’я', message: 'Ваше повідомлення', send: 'Надіслати відповідь', createOwnSite: 'Створіть власний сайт', footer: 'СТВОРЕНО З ТУРБОТОЮ ДЛЯ'
  },
  tr: {
    loading: 'Site açılıyor…', unavailableTitle: 'Bu site kullanılamıyor.', unavailableText: 'Bağlantı yanlış, askıya alınmış veya geçici olarak erişilemiyor olabilir.', introTitle: 'Seni küçük bir sürpriz bekliyor.', introText: 'Senin için özel birkaç sayfa hazırlandı. Acele etmeden keşfet.', openedText: 'Her bölüm senin için seçilmiş bir düşünce taşıyor.', replyDescription: 'Bu form, bu siteyi hazırlayan kişiye özel bir mesaj göndermenizi sağlar. Yanıtınız sitede gösterilmez.', home: 'Ana sayfaya dön', personalSite: 'KİŞİSEL BİR SİTE', password: 'Site şifresi', open: 'Siteyi aç', discover: 'Siteyi keşfet', welcome: 'Hoş geldin', browse: 'Bölümleri keşfet', musicTitle: 'Bu ana özel bir melodi.', musicText: 'Müzik yalnızca sen istediğinde başlar.', listen: 'Dinle', pause: 'Duraklat', replyTitle: 'Yanıt bırak', firstName: 'Adın', message: 'Mesajın', send: 'Yanıtımı gönder', createOwnSite: 'Kendi siteni oluştur', footer: 'ÖZENLE HAZIRLANDI'
  },
  ar: {
    loading: 'جارٍ فتح الموقع…', unavailableTitle: 'هذا الموقع غير متاح.', unavailableText: 'قد يكون الرابط غير صحيح أو الموقع موقوفًا أو غير متاح مؤقتًا.', introTitle: 'هناك مفاجأة صغيرة بانتظارك.', introText: 'أعددنا لك صفحات مميزة. خذ وقتك واكتشفها.', openedText: 'كل فصل يحمل فكرة اخترناها لك.', replyDescription: 'يستخدم هذا النموذج لإرسال رسالة خاصة إلى الشخص الذي أعدّ هذا الموقع. لن تُعرض ردك على الموقع.', home: 'العودة إلى الرئيسية', personalSite: 'موقع شخصي', password: 'كلمة مرور الموقع', open: 'فتح الموقع', discover: 'اكتشف الموقع', welcome: 'مرحبًا', browse: 'تصفّح الفصول', musicTitle: 'لحن لهذه اللحظة.', musicText: 'لن تبدأ الموسيقى إلا عندما تختار ذلك.', listen: 'استمع', pause: 'إيقاف مؤقت', replyTitle: 'اترك ردًا', firstName: 'اسمك الأول', message: 'رسالتك', send: 'إرسال الرد', createOwnSite: 'أنشئ موقعك الخاص', footer: 'صُمّم بعناية من أجل'
  },
  hi: {
    loading: 'साइट खुल रही है…', unavailableTitle: 'यह साइट उपलब्ध नहीं है।', unavailableText: 'लिंक गलत, निलंबित या कुछ समय के लिए अनुपलब्ध हो सकता है।', introTitle: 'आपके लिए एक छोटा-सा सरप्राइज़ है।', introText: 'आपके लिए कुछ खास पन्ने तैयार किए गए हैं। आराम से देखें।', openedText: 'हर अध्याय में आपके लिए चुना गया एक विचार है।', replyDescription: 'यह फ़ॉर्म इस साइट को बनाने वाले व्यक्ति को निजी संदेश भेजने के लिए है। आपका जवाब साइट पर नहीं दिखाया जाएगा।', home: 'होम पर लौटें', personalSite: 'एक निजी साइट', password: 'साइट का पासवर्ड', open: 'साइट खोलें', discover: 'साइट देखें', welcome: 'स्वागत है', browse: 'अध्याय देखें', musicTitle: 'इस पल के लिए एक धुन।', musicText: 'संगीत तभी शुरू होगा जब आप चाहेंगे।', listen: 'सुनें', pause: 'रोकें', replyTitle: 'जवाब लिखें', firstName: 'आपका पहला नाम', message: 'आपका संदेश', send: 'जवाब भेजें', createOwnSite: 'अपनी खुद की साइट बनाएं', footer: 'प्यार से बनाया गया'
  },
  zh: {
    loading: '正在打开网站…', unavailableTitle: '此网站暂时无法访问。', unavailableText: '链接可能有误、已暂停或暂时不可用。', introTitle: '有一份小惊喜正等着你。', introText: '我们为你准备了几页内容，请慢慢欣赏。', openedText: '每个章节都藏着一份为你挑选的心意。', replyDescription: '此表单用于向制作本站的人发送私人消息。你的回复不会显示在网站上。', home: '返回首页', personalSite: '私人网站', password: '网站密码', open: '打开网站', discover: '探索网站', welcome: '欢迎', browse: '浏览章节', musicTitle: '此刻的旋律。', musicText: '只有在你选择后，音乐才会播放。', listen: '播放', pause: '暂停', replyTitle: '留下回复', firstName: '你的名字', message: '你的留言', send: '发送回复', createOwnSite: '创建你自己的网站', footer: '用心为你制作'
  },
  ja: {
    loading: 'サイトを開いています…', unavailableTitle: 'このサイトは利用できません。', unavailableText: 'リンクが正しくないか、停止中、または一時的に利用できない可能性があります。', introTitle: '小さなサプライズが待っています。', introText: 'あなたのためにページを用意しました。ゆっくりご覧ください。', openedText: 'どの章にも、あなたのために選んだ思いが込められています。', replyDescription: 'このフォームは、このサイトを作った人へ非公開のメッセージを送るためのものです。返信はサイトに表示されません。', home: 'ホームに戻る', personalSite: 'あなただけのサイト', password: 'サイトのパスワード', open: 'サイトを開く', discover: 'サイトを見る', welcome: 'ようこそ', browse: '章を見る', musicTitle: 'この瞬間のためのメロディ。', musicText: '音楽は選択したときだけ再生されます。', listen: '聴く', pause: '一時停止', replyTitle: '返信を残す', firstName: 'お名前', message: 'メッセージ', send: '返信を送信', createOwnSite: '自分のサイトを作る', footer: '心を込めて制作'
  },
  ko: {
    loading: '사이트를 여는 중…', unavailableTitle: '이 사이트를 사용할 수 없습니다.', unavailableText: '링크가 잘못되었거나 정지되었거나 일시적으로 사용할 수 없을 수 있습니다.', introTitle: '작은 깜짝 선물이 기다리고 있어요.', introText: '당신을 위해 몇 페이지를 준비했어요. 천천히 둘러보세요.', openedText: '각 챕터에는 당신을 위해 고른 마음이 담겨 있어요.', replyDescription: '이 양식은 이 사이트를 만든 사람에게 비공개 메시지를 보내기 위한 것입니다. 답장은 사이트에 표시되지 않습니다.', home: '홈으로 돌아가기', personalSite: '개인 사이트', password: '사이트 비밀번호', open: '사이트 열기', discover: '사이트 둘러보기', welcome: '환영합니다', browse: '챕터 둘러보기', musicTitle: '이 순간을 위한 멜로디.', musicText: '원할 때만 음악이 재생됩니다.', listen: '듣기', pause: '일시정지', replyTitle: '답장 남기기', firstName: '이름', message: '메시지', send: '답장 보내기', createOwnSite: '나만의 사이트 만들기', footer: '정성을 담아 만들었습니다'
  },
  sw: {
    loading: 'Tovuti inafunguliwa…', unavailableTitle: 'Tovuti hii haipatikani.', unavailableText: 'Kiungo kinaweza kuwa si sahihi, kimesimamishwa au hakipatikani kwa muda.', introTitle: 'Mshangao mdogo unakungoja.', introText: 'Kurasa chache zimeandaliwa kwa ajili yako. Zichunguze polepole.', openedText: 'Kila sura ina wazo lililochaguliwa kwa ajili yako.', replyDescription: 'Fomu hii hutumiwa kutuma ujumbe wa faragha kwa mtu aliyeandaa tovuti hii. Jibu lako halitaonyeshwa kwenye tovuti.', home: 'Rudi mwanzo', personalSite: 'TOVUTI BINAFSI', password: 'Nenosiri la tovuti', open: 'Fungua tovuti', discover: 'Gundua tovuti', welcome: 'Karibu', browse: 'Angalia sura', musicTitle: 'Wimbo wa wakati huu.', musicText: 'Muziki utaanza utakapoamua.', listen: 'Sikiliza', pause: 'Sitisha', replyTitle: 'Acha jibu', firstName: 'Jina lako la kwanza', message: 'Ujumbe wako', send: 'Tuma jibu', createOwnSite: 'Unda tovuti yako', footer: 'IMETENGENEZWA KWA UPENDO KWA'
  }
}

const META_DESCRIPTIONS: Record<GiftPublicLanguage, string> = {
  fr: 'Découvrez le site de vœux créé pour {name} sur STUDNOVOGODA.',
  en: 'Explore the wishes website created for {name} on STUDNOVOGODA.',
  es: 'Descubre el sitio de felicitaciones creado para {name} en STUDNOVOGODA.',
  pt: 'Descubra o site de votos criado para {name} no STUDNOVOGODA.',
  de: 'Entdecke die Wunsch-Website, die für {name} auf STUDNOVOGODA erstellt wurde.',
  it: 'Scopri il sito di auguri creato per {name} su STUDNOVOGODA.',
  nl: 'Ontdek de wensenwebsite die voor {name} is gemaakt op STUDNOVOGODA.',
  pl: 'Odkryj stronę z życzeniami przygotowaną dla {name} w STUDNOVOGODA.',
  ru: 'Откройте сайт с пожеланиями, созданный для {name} на STUDNOVOGODA.',
  uk: 'Відкрийте сайт із побажаннями, створений для {name} на STUDNOVOGODA.',
  tr: 'STUDNOVOGODA’da {name} için hazırlanan dilek sitesini keşfedin.',
  ar: 'اكتشفوا موقع الأمنيات المُعدّ لـ{name} على STUDNOVOGODA.',
  hi: 'STUDNOVOGODA पर {name} के लिए बनाई गई शुभकामना वेबसाइट देखें।',
  zh: '来看看在 STUDNOVOGODA 上为{name}制作的祝福网站。',
  ja: 'STUDNOVOGODAで{name}のために作られたお祝いサイトをご覧ください。',
  ko: 'STUDNOVOGODA에서 {name}을(를) 위해 만든 새해 사이트를 만나 보세요.',
  sw: 'Gundua tovuti ya heri iliyotengenezwa kwa ajili ya {name} kwenye STUDNOVOGODA.'
}

export function giftPublicCopy(language: string): GiftPublicCopy {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return COPY[locale] ?? COPY.fr
}

export function giftPublicMetaDescription(language: string, recipientName: string): string {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return (META_DESCRIPTIONS[locale] ?? META_DESCRIPTIONS.fr).replace('{name}', recipientName)
}

export function giftDockLabels(language: string): GiftDockLabels {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return DOCK_LABELS[locale] ?? DOCK_LABELS.fr
}

export function giftRecipientGreeting(language: string, gender: string): string | undefined {
  if (gender !== 'female' && gender !== 'male') return undefined
  const locale = language.toLowerCase().split('-')[0]
  if (locale === 'fr') return gender === 'female' ? 'Chère' : 'Cher'
  if (locale === 'es') return gender === 'female' ? 'Bienvenida' : 'Bienvenido'
  if (locale === 'pt') return gender === 'female' ? 'Bem-vinda' : 'Bem-vindo'
  if (locale === 'it') return gender === 'female' ? 'Benvenuta' : 'Benvenuto'
  if (locale === 'de') return gender === 'female' ? 'Liebe' : 'Lieber'
  if (locale === 'ru') return gender === 'female' ? 'Дорогая' : 'Дорогой'
  if (locale === 'uk') return gender === 'female' ? 'Дорога' : 'Дорогий'
  if (locale === 'pl') return gender === 'female' ? 'Droga' : 'Drogi'
  return undefined
}
