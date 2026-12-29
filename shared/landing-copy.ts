export type LandingCopy = {
  title: string
  description: string
  signIn: string
  createAccount: string
  openRegistration: string
  memoriesTitle: string
  memoriesDescription: string
  experiencesTitle: string
  experiencesDescription: string
  sharingTitle: string
  sharingDescription: string
}

const COPY: Record<string, LandingCopy> = {
  fr: {
    title: 'Des vœux qui méritent leur propre site.',
    description: 'Créez gratuitement un site de vœux avec vos photos, vos mots, de la musique et des surprises, puis partagez-le par un simple lien.',
    signIn: 'Se connecter',
    createAccount: 'Créer mon compte gratuitement',
    openRegistration: 'Inscription ouverte à toutes et à tous : créez votre compte, puis autant de sites-cadeaux que vous le souhaitez.',
    memoriesTitle: 'Vos souvenirs',
    memoriesDescription: 'Rassemblez photos, vidéos, musique et petits moments qui comptent.',
    experiencesTitle: 'À votre façon',
    experiencesDescription: 'Composez des lettres, des jeux et des animations adaptés à la personne.',
    sharingTitle: 'Un lien à partager',
    sharingDescription: 'Créez votre site, choisissez ce que vous y mettez, puis partagez-le simplement.'
  },
  en: {
    title: 'Give your wishes a site of their own.',
    description: 'Create a free wishes website with your photos, words, music and surprises, then share it with one simple link.',
    signIn: 'Sign in',
    createAccount: 'Create a free account',
    openRegistration: 'Sign-up is open to everyone. Create an account, then make as many gift sites as you like.',
    memoriesTitle: 'Your memories',
    memoriesDescription: 'Bring together the photos, videos, music and little moments that matter.',
    experiencesTitle: 'Make it yours',
    experiencesDescription: 'Create letters, games and animations for someone special.',
    sharingTitle: 'One link to share',
    sharingDescription: 'Build your site, choose what goes in it, and share it with a simple link.'
  },
  es: {
    title: 'Tus buenos deseos merecen su propio sitio.',
    description: 'Crea gratis un sitio de felicitaciones con tus fotos, palabras, música y sorpresas, y compártelo con un solo enlace.',
    signIn: 'Iniciar sesión',
    createAccount: 'Crear mi cuenta gratis',
    openRegistration: 'El registro está abierto a todo el mundo. Crea una cuenta y tantos sitios de regalo como quieras.',
    memoriesTitle: 'Tus recuerdos',
    memoriesDescription: 'Reúne fotos, vídeos, música y esos pequeños momentos que importan.',
    experiencesTitle: 'A tu manera',
    experiencesDescription: 'Crea cartas, juegos y animaciones para alguien especial.',
    sharingTitle: 'Un enlace para compartir',
    sharingDescription: 'Crea tu sitio, elige su contenido y compártelo fácilmente.'
  },
  pt: {
    title: 'Os seus votos merecem um site só deles.',
    description: 'Crie gratuitamente um site de votos com fotografias, mensagens, música e surpresas, e partilhe-o através de um único link.',
    signIn: 'Iniciar sessão',
    createAccount: 'Criar a minha conta gratuita',
    openRegistration: 'As inscrições estão abertas a todos. Crie uma conta e quantos sites-presente quiser.',
    memoriesTitle: 'As suas memórias',
    memoriesDescription: 'Reúna fotografias, vídeos, música e os pequenos momentos importantes.',
    experiencesTitle: 'À sua maneira',
    experiencesDescription: 'Crie cartas, jogos e animações para alguém especial.',
    sharingTitle: 'Um link para partilhar',
    sharingDescription: 'Crie o seu site, escolha o conteúdo e partilhe-o facilmente.'
  },
  de: {
    title: 'Deine Wünsche verdienen eine eigene Website.',
    description: 'Erstelle kostenlos eine Wunsch-Website mit Fotos, persönlichen Worten, Musik und Überraschungen und teile sie mit einem Link.',
    signIn: 'Anmelden',
    createAccount: 'Kostenloses Konto erstellen',
    openRegistration: 'Die Registrierung ist für alle offen. Erstelle ein Konto und beliebig viele Geschenk-Websites.',
    memoriesTitle: 'Deine Erinnerungen',
    memoriesDescription: 'Sammle Fotos, Videos, Musik und die kleinen Momente, die zählen.',
    experiencesTitle: 'Ganz persönlich',
    experiencesDescription: 'Gestalte Briefe, Spiele und Animationen für einen besonderen Menschen.',
    sharingTitle: 'Ein Link zum Teilen',
    sharingDescription: 'Erstelle deine Website, wähle die Inhalte und teile sie ganz einfach.'
  },
  it: {
    title: 'I tuoi auguri meritano un sito tutto loro.',
    description: 'Crea gratis un sito di auguri con foto, parole, musica e sorprese, poi condividilo con un semplice link.',
    signIn: 'Accedi',
    createAccount: 'Crea il mio account gratuito',
    openRegistration: 'La registrazione è aperta a tutti. Crea un account e tutti i siti-regalo che vuoi.',
    memoriesTitle: 'I tuoi ricordi',
    memoriesDescription: 'Raccogli foto, video, musica e quei piccoli momenti che contano.',
    experiencesTitle: 'A modo tuo',
    experiencesDescription: 'Crea lettere, giochi e animazioni per una persona speciale.',
    sharingTitle: 'Un link da condividere',
    sharingDescription: 'Crea il tuo sito, scegli cosa includere e condividilo facilmente.'
  },
  nl: {
    title: 'Jouw wensen verdienen een eigen website.',
    description: 'Maak gratis een wensenwebsite met je foto’s, woorden, muziek en verrassingen en deel die met één eenvoudige link.',
    signIn: 'Inloggen',
    createAccount: 'Gratis account aanmaken',
    openRegistration: 'Iedereen kan zich aanmelden. Maak een account en zoveel cadeausites als je wilt.',
    memoriesTitle: 'Jouw herinneringen',
    memoriesDescription: 'Verzamel foto’s, video’s, muziek en de kleine momenten die ertoe doen.',
    experiencesTitle: 'Helemaal van jou',
    experiencesDescription: 'Maak brieven, spellen en animaties voor een bijzonder iemand.',
    sharingTitle: 'Eén link om te delen',
    sharingDescription: 'Maak je site, kies de inhoud en deel die eenvoudig.'
  },
  pl: {
    title: 'Twoje życzenia zasługują na własną stronę.',
    description: 'Utwórz bezpłatną stronę z życzeniami, zdjęciami, wiadomościami, muzyką i niespodziankami, a potem udostępnij ją jednym linkiem.',
    signIn: 'Zaloguj się',
    createAccount: 'Utwórz bezpłatne konto',
    openRegistration: 'Rejestracja jest otwarta dla wszystkich. Utwórz konto i dowolną liczbę stron-prezentów.',
    memoriesTitle: 'Twoje wspomnienia',
    memoriesDescription: 'Zbierz zdjęcia, filmy, muzykę i małe chwile, które mają znaczenie.',
    experiencesTitle: 'Po Twojemu',
    experiencesDescription: 'Przygotuj listy, gry i animacje dla wyjątkowej osoby.',
    sharingTitle: 'Jeden link do udostępnienia',
    sharingDescription: 'Utwórz stronę, wybierz jej zawartość i łatwo ją udostępnij.'
  },
  ru: {
    title: 'Ваши пожелания заслуживают собственного сайта.',
    description: 'Бесплатно создайте сайт с пожеланиями, фотографиями, письмами, музыкой и сюрпризами, а затем поделитесь одной ссылкой.',
    signIn: 'Войти',
    createAccount: 'Создать бесплатный аккаунт',
    openRegistration: 'Регистрация открыта для всех. Создайте аккаунт и столько сайтов-подарков, сколько захотите.',
    memoriesTitle: 'Ваши воспоминания',
    memoriesDescription: 'Соберите фотографии, видео, музыку и важные мелочи.',
    experiencesTitle: 'По-вашему',
    experiencesDescription: 'Создайте письма, игры и анимации для особенного человека.',
    sharingTitle: 'Одна ссылка для друзей',
    sharingDescription: 'Создайте сайт, выберите содержимое и поделитесь им.'
  },
  uk: {
    title: 'Ваші побажання заслуговують на власний сайт.',
    description: 'Безкоштовно створіть сайт із побажаннями, фото, листами, музикою та сюрпризами й поділіться ним за одним посиланням.',
    signIn: 'Увійти',
    createAccount: 'Створити безкоштовний обліковий запис',
    openRegistration: 'Реєстрація відкрита для всіх. Створіть обліковий запис і скільки завгодно сайтів-подарунків.',
    memoriesTitle: 'Ваші спогади',
    memoriesDescription: 'Зберіть фото, відео, музику й маленькі важливі миті.',
    experiencesTitle: 'На ваш смак',
    experiencesDescription: 'Створіть листи, ігри й анімації для особливої людини.',
    sharingTitle: 'Одне посилання для друзів',
    sharingDescription: 'Створіть сайт, оберіть вміст і легко поділіться ним.'
  },
  tr: {
    title: 'Dilekleriniz kendine ait bir siteyi hak ediyor.',
    description: 'Fotoğraflarınız, mesajlarınız, müzik ve sürprizlerle ücretsiz bir dilek sitesi oluşturun, tek bir bağlantıyla paylaşın.',
    signIn: 'Giriş yap',
    createAccount: 'Ücretsiz hesap oluştur',
    openRegistration: 'Kayıt herkese açık. Bir hesap ve istediğiniz kadar hediye sitesi oluşturun.',
    memoriesTitle: 'Anılarınız',
    memoriesDescription: 'Fotoğrafları, videoları, müziği ve değerli küçük anları bir araya getirin.',
    experiencesTitle: 'Tamamen size özel',
    experiencesDescription: 'Özel biri için mektuplar, oyunlar ve animasyonlar hazırlayın.',
    sharingTitle: 'Paylaşmak için tek bağlantı',
    sharingDescription: 'Sitenizi oluşturun, içeriğini seçin ve kolayca paylaşın.'
  },
  ar: {
    title: 'أمنياتكم تستحق موقعًا خاصًا بها.',
    description: 'أنشئوا مجانًا موقعًا للأمنيات يضم الصور والرسائل والموسيقى والمفاجآت، ثم شاركوه برابط واحد.',
    signIn: 'تسجيل الدخول',
    createAccount: 'إنشاء حساب مجاني',
    openRegistration: 'التسجيل متاح للجميع. أنشئوا حسابًا ومواقع هدايا كما تشاؤون.',
    memoriesTitle: 'ذكرياتكم',
    memoriesDescription: 'اجمعوا الصور ومقاطع الفيديو والموسيقى واللحظات الصغيرة المهمة.',
    experiencesTitle: 'على طريقتكم',
    experiencesDescription: 'أنشئوا رسائل وألعابًا ورسومًا متحركة لشخص مميز.',
    sharingTitle: 'رابط واحد للمشاركة',
    sharingDescription: 'أنشئوا موقعكم واختاروا محتواه ثم شاركوه بسهولة.'
  },
  hi: {
    title: 'आपकी शुभकामनाएँ अपनी वेबसाइट की हक़दार हैं।',
    description: 'तस्वीरों, संदेशों, संगीत और सरप्राइज़ के साथ मुफ़्त शुभकामना वेबसाइट बनाएँ और एक लिंक से साझा करें।',
    signIn: 'साइन इन करें',
    createAccount: 'मुफ़्त खाता बनाएँ',
    openRegistration: 'पंजीकरण सभी के लिए खुला है। खाता बनाएँ और जितनी चाहें उपहार वेबसाइटें बनाएँ।',
    memoriesTitle: 'आपकी यादें',
    memoriesDescription: 'तस्वीरें, वीडियो, संगीत और मायने रखने वाले छोटे पल जोड़ें।',
    experiencesTitle: 'आपके अंदाज़ में',
    experiencesDescription: 'किसी ख़ास के लिए पत्र, खेल और एनिमेशन बनाएँ।',
    sharingTitle: 'साझा करने के लिए एक लिंक',
    sharingDescription: 'अपनी वेबसाइट बनाएँ, सामग्री चुनें और आसानी से साझा करें।'
  },
  zh: {
    title: '让心意拥有专属网站。',
    description: '免费创建新年祝福网站，加入照片、文字、音乐和惊喜，再用一个链接分享给对方。',
    signIn: '登录',
    createAccount: '免费创建账户',
    openRegistration: '所有人都可以注册。创建账户后，可自由创建礼物网站。',
    memoriesTitle: '珍藏回忆',
    memoriesDescription: '汇集照片、视频、音乐和那些值得珍藏的小瞬间。',
    experiencesTitle: '专属体验',
    experiencesDescription: '为特别的人创作信件、游戏和动画。',
    sharingTitle: '一个链接，轻松分享',
    sharingDescription: '创建网站、挑选内容，再轻松分享给对方。'
  },
  ja: {
    title: '想いを届ける、自分だけのサイトを。',
    description: '写真やメッセージ、音楽、サプライズを添えた新年のサイトを無料で作成し、ひとつのリンクで共有できます。',
    signIn: 'ログイン',
    createAccount: '無料アカウントを作成',
    openRegistration: '登録はどなたでも可能です。アカウントを作成して、贈り物のサイトを自由に作れます。',
    memoriesTitle: '大切な思い出',
    memoriesDescription: '写真、動画、音楽と心に残る小さな瞬間をまとめましょう。',
    experiencesTitle: 'あなたらしく',
    experiencesDescription: '大切な人へ手紙やゲーム、アニメーションを贈りましょう。',
    sharingTitle: 'リンクひとつで共有',
    sharingDescription: 'サイトを作り、内容を選んで、簡単に共有できます。'
  },
  ko: {
    title: '소중한 마음을 위한 나만의 사이트.',
    description: '사진, 메시지, 음악과 깜짝 선물을 담은 새해 사이트를 무료로 만들고 링크 하나로 공유하세요.',
    signIn: '로그인',
    createAccount: '무료 계정 만들기',
    openRegistration: '누구나 가입할 수 있습니다. 계정을 만들고 원하는 만큼 선물 사이트를 만들어 보세요.',
    memoriesTitle: '소중한 추억',
    memoriesDescription: '사진, 동영상, 음악과 마음에 남는 작은 순간을 모아 보세요.',
    experiencesTitle: '나만의 방식으로',
    experiencesDescription: '특별한 사람을 위한 편지와 게임, 애니메이션을 만드세요.',
    sharingTitle: '링크 하나로 공유',
    sharingDescription: '사이트를 만들고 내용을 골라 간편하게 공유하세요.'
  },
  sw: {
    title: 'Matakwa yako yanastahili tovuti yake yenyewe.',
    description: 'Tengeneza tovuti ya heri bila malipo yenye picha, ujumbe, muziki na mshangao, kisha ishiriki kwa kiungo kimoja.',
    signIn: 'Ingia',
    createAccount: 'Fungua akaunti bila malipo',
    openRegistration: 'Usajili uko wazi kwa kila mtu. Fungua akaunti na utengeneze tovuti za zawadi unazotaka.',
    memoriesTitle: 'Kumbukumbu zako',
    memoriesDescription: 'Kusanya picha, video, muziki na nyakati ndogo zenye maana.',
    experiencesTitle: 'Kwa mtindo wako',
    experiencesDescription: 'Tengeneza barua, michezo na animishaji kwa mtu maalum.',
    sharingTitle: 'Kiungo kimoja cha kushiriki',
    sharingDescription: 'Tengeneza tovuti yako, chagua maudhui na ushiriki kwa urahisi.'
  }
}

export function getLandingCopy(language: string): LandingCopy {
  const locale = language.toLowerCase().split('-')[0]!
  return COPY[locale] ?? COPY.fr!
}

export const landingCopyLocales = Object.keys(COPY)
