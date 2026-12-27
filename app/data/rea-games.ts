export type GameDefinition = {
  id: string
  title: string
  description: string
  icon: string
  accent: string
}

type Locale = 'fr' | 'en' | 'es' | 'pt' | 'de' | 'it' | 'nl' | 'pl' | 'ru' | 'uk' | 'tr' | 'ar' | 'hi' | 'zh' | 'ja' | 'ko' | 'sw'
type LocalizedMetadata = readonly (readonly [title: string, description: string, accent: string])[]

const definitions = [
  ['memory-game', 'i-lucide-sparkles'],
  ['terminal-puzzle', 'i-lucide-terminal-square'],
  ['love-quiz', 'i-lucide-brain-circuit'],
  ['heart-tap', 'i-lucide-heart'],
  ['constellation-studio', 'i-lucide-orbit'],
  ['orbit-landing', 'i-lucide-target'],
  ['phishing-detective', 'i-lucide-shield-alert'],
  ['password-lab', 'i-lucide-key-round'],
  ['cipher-breaker', 'i-lucide-scan-search']
] as const

const metadata: Record<Locale, LocalizedMetadata> = {
  fr: [
    ['Mémoire d’amour', 'Retrouve les paires de souvenirs et gagne le cœur.', 'Mémoire'],
    ['Énigme du terminal', 'Tape les bonnes commandes pour déverrouiller le message secret.', 'Réflexion'],
    ['Quiz amoureux', 'Réponds à quelques questions pour prouver que tu connais bien le cœur.', 'Tendresse'],
    ['Clic cœur', 'Clique le plus vite possible pour remplir le cœur de gestes tendres.', 'Rapidité'],
    ['Atelier des constellations', 'Relie les étoiles et invente ton propre dessin dans le ciel.', 'Création libre'],
    ['Vise l’orbite', 'Lance ton étoile au bon moment pour l’envoyer sur la bonne orbite.', 'Précision'],
    ['Détective anti-hameçonnage', 'Repère les indices d’un message frauduleux avant qu’il ne te piège.', 'Cybersécurité'],
    ['Laboratoire des mots de passe', 'Choisis des habitudes qui rendent les comptes plus difficiles à compromettre.', 'Identité numérique'],
    ['Déchiffreur de codes', 'Déchiffre de petits codes et découvre les bases de la cryptographie.', 'Cryptographie']
  ],
  en: [
    ['Memory of Love', 'Match memory pairs and win a heart.', 'Memory'],
    ['Terminal Puzzle', 'Enter the right commands to unlock the secret message.', 'Puzzle'],
    ['Love Quiz', 'Answer a few questions to show how well you know the heart.', 'Tenderness'],
    ['Heart Tap', 'Tap as fast as you can to fill the heart with affection.', 'Speed'],
    ['Constellation Studio', 'Connect the stars and draw your own picture in the sky.', 'Creative'],
    ['Aim for Orbit', 'Launch your star at the right moment to send it into orbit.', 'Precision'],
    ['Phishing Detective', 'Spot clues in a fraudulent message before it tricks you.', 'Cybersecurity'],
    ['Password Lab', 'Choose habits that make accounts harder to compromise.', 'Digital identity'],
    ['Cipher Breaker', 'Crack simple codes and discover the basics of cryptography.', 'Cryptography']
  ],
  es: [
    ['Memoria de amor', 'Encuentra las parejas de recuerdos y gana un corazón.', 'Memoria'],
    ['Enigma del terminal', 'Escribe los comandos correctos para revelar el mensaje secreto.', 'Ingenio'],
    ['Cuestionario de amor', 'Responde unas preguntas y demuestra cuánto conoces el corazón.', 'Ternura'],
    ['Pulsa el corazón', 'Pulsa lo más rápido posible para llenar el corazón de cariño.', 'Rapidez'],
    ['Taller de constelaciones', 'Une las estrellas e inventa tu propio dibujo en el cielo.', 'Creatividad'],
    ['Apunta a la órbita', 'Lanza tu estrella en el momento justo para ponerla en órbita.', 'Precisión'],
    ['Detective de phishing', 'Detecta las pistas de un mensaje fraudulento antes de que te engañe.', 'Ciberseguridad'],
    ['Laboratorio de contraseñas', 'Elige hábitos que dificulten el acceso no autorizado a tus cuentas.', 'Identidad digital'],
    ['Descifrador de códigos', 'Descifra códigos sencillos y descubre los fundamentos de la criptografía.', 'Criptografía']
  ],
  pt: [
    ['Memória de amor', 'Encontra os pares de recordações e ganha um coração.', 'Memória'],
    ['Enigma do terminal', 'Escreve os comandos certos para revelar a mensagem secreta.', 'Raciocínio'],
    ['Questionário de amor', 'Responde a algumas perguntas e mostra que conheces bem o coração.', 'Carinho'],
    ['Toca no coração', 'Toca o mais depressa possível para encher o coração de carinho.', 'Rapidez'],
    ['Oficina de constelações', 'Liga as estrelas e inventa o teu próprio desenho no céu.', 'Criatividade'],
    ['Aponta para a órbita', 'Lança a tua estrela no momento certo para a colocar em órbita.', 'Precisão'],
    ['Detetive de phishing', 'Deteta as pistas de uma mensagem fraudulenta antes que te engane.', 'Cibersegurança'],
    ['Laboratório de palavras-passe', 'Escolhe hábitos que dificultem o acesso às tuas contas.', 'Identidade digital'],
    ['Decifrador de códigos', 'Decifra códigos simples e descobre as bases da criptografia.', 'Criptografia']
  ],
  de: [
    ['Liebes-Memory', 'Finde die passenden Erinnerungspaare und gewinne ein Herz.', 'Memory'],
    ['Terminal-Rätsel', 'Gib die richtigen Befehle ein und entschlüssle die geheime Nachricht.', 'Rätsel'],
    ['Liebesquiz', 'Beantworte ein paar Fragen und zeig, wie gut du das Herz kennst.', 'Zärtlichkeit'],
    ['Herz-Tippen', 'Tippe so schnell wie möglich, um das Herz mit Zuneigung zu füllen.', 'Tempo'],
    ['Sternbild-Atelier', 'Verbinde die Sterne und zeichne dein eigenes Bild am Himmel.', 'Kreativ'],
    ['Auf zur Umlaufbahn', 'Starte deinen Stern im richtigen Moment in die Umlaufbahn.', 'Präzision'],
    ['Phishing-Detektiv', 'Erkenne Hinweise auf eine Betrugsnachricht, bevor sie dich täuscht.', 'Cybersicherheit'],
    ['Passwort-Labor', 'Wähle Gewohnheiten, die deine Konten besser schützen.', 'Digitale Identität'],
    ['Codeknacker', 'Entschlüssle einfache Codes und lerne die Grundlagen der Kryptografie kennen.', 'Kryptografie']
  ],
  it: [
    ['Memory d’amore', 'Trova le coppie di ricordi e conquista un cuore.', 'Memoria'],
    ['Enigma del terminale', 'Inserisci i comandi giusti per svelare il messaggio segreto.', 'Logica'],
    ['Quiz d’amore', 'Rispondi a qualche domanda e dimostra quanto conosci il cuore.', 'Tenerezza'],
    ['Tocca il cuore', 'Tocca il più velocemente possibile per riempire il cuore di affetto.', 'Rapidità'],
    ['Laboratorio delle costellazioni', 'Collega le stelle e inventa il tuo disegno nel cielo.', 'Creatività'],
    ['Punta all’orbita', 'Lancia la tua stella al momento giusto per metterla in orbita.', 'Precisione'],
    ['Detective del phishing', 'Individua i segnali di un messaggio fraudolento prima che ti inganni.', 'Sicurezza informatica'],
    ['Laboratorio delle password', 'Scegli abitudini che rendono più difficile violare i tuoi account.', 'Identità digitale'],
    ['Decifra-codici', 'Decifra codici semplici e scopri le basi della crittografia.', 'Crittografia']
  ],
  nl: [
    ['Liefdesmemory', 'Vind de herinneringsparen en win een hart.', 'Geheugen'],
    ['Terminalraadsel', 'Typ de juiste opdrachten om het geheime bericht te ontgrendelen.', 'Puzzel'],
    ['Liefdesquiz', 'Beantwoord een paar vragen en laat zien hoe goed je het hart kent.', 'Tederheid'],
    ['Hart tikken', 'Tik zo snel mogelijk om het hart met genegenheid te vullen.', 'Snelheid'],
    ['Sterrenbeeldatelier', 'Verbind de sterren en teken je eigen afbeelding aan de hemel.', 'Creatief'],
    ['Richt op de baan', 'Lanceer je ster op het juiste moment in de baan.', 'Precisie'],
    ['Phishingdetective', 'Herken aanwijzingen voor een frauduleus bericht voordat het je misleidt.', 'Cybersecurity'],
    ['Wachtwoordlab', 'Kies gewoonten die het moeilijker maken om je accounts te kraken.', 'Digitale identiteit'],
    ['Codekraker', 'Kraak eenvoudige codes en ontdek de basis van cryptografie.', 'Cryptografie']
  ],
  pl: [
    ['Miłosna pamięć', 'Odszukaj pary wspomnień i zdobądź serce.', 'Pamięć'],
    ['Zagadka terminala', 'Wpisz właściwe polecenia, aby odblokować tajną wiadomość.', 'Zagadka'],
    ['Miłosny quiz', 'Odpowiedz na kilka pytań i pokaż, jak dobrze znasz serce.', 'Czułość'],
    ['Kliknij serce', 'Klikaj jak najszybciej, by wypełnić serce czułymi gestami.', 'Szybkość'],
    ['Pracownia gwiazdozbiorów', 'Połącz gwiazdy i stwórz własny rysunek na niebie.', 'Kreatywność'],
    ['Celuj na orbitę', 'Wystrzel gwiazdę w odpowiedniej chwili, by umieścić ją na orbicie.', 'Precyzja'],
    ['Detektyw phishingu', 'Rozpoznaj oznaki fałszywej wiadomości, zanim cię oszuka.', 'Cyberbezpieczeństwo'],
    ['Laboratorium haseł', 'Wybieraj nawyki, które utrudniają przejęcie kont.', 'Tożsamość cyfrowa'],
    ['Łamacz szyfrów', 'Złam proste szyfry i poznaj podstawy kryptografii.', 'Kryptografia']
  ],
  ru: [
    ['Память о любви', 'Найди пары воспоминаний и получи сердце.', 'Память'],
    ['Загадка терминала', 'Введи нужные команды, чтобы открыть секретное сообщение.', 'Загадка'],
    ['Викторина о любви', 'Ответь на несколько вопросов и покажи, как хорошо знаешь сердце.', 'Нежность'],
    ['Нажми на сердце', 'Нажимай как можно быстрее, наполняя сердце теплом.', 'Скорость'],
    ['Мастерская созвездий', 'Соедини звёзды и создай свой рисунок на небе.', 'Творчество'],
    ['Целься на орбиту', 'Запусти звезду в нужный момент, чтобы вывести её на орбиту.', 'Точность'],
    ['Детектив фишинга', 'Найди признаки поддельного сообщения, прежде чем оно тебя обманет.', 'Кибербезопасность'],
    ['Лаборатория паролей', 'Выбирай привычки, которые усложняют взлом аккаунтов.', 'Цифровая личность'],
    ['Взломщик шифров', 'Расшифруй простые коды и узнай основы криптографии.', 'Криптография']
  ],
  uk: [
    ['Пам’ять кохання', 'Знайди пари спогадів і здобудь сердечко.', 'Пам’ять'],
    ['Загадка термінала', 'Введи правильні команди, щоб відкрити таємне повідомлення.', 'Загадка'],
    ['Вікторина про кохання', 'Дай відповіді на кілька запитань і покажи, як добре знаєш серце.', 'Ніжність'],
    ['Натисни на серце', 'Натискай якомога швидше, наповнюючи серце ніжністю.', 'Швидкість'],
    ['Майстерня сузір’їв', 'З’єднай зорі й створи власний малюнок на небі.', 'Творчість'],
    ['Цілься на орбіту', 'Запусти зорю в потрібний момент, щоб вивести її на орбіту.', 'Влучність'],
    ['Детектив фішингу', 'Знайди ознаки шахрайського повідомлення, перш ніж воно тебе ошукає.', 'Кібербезпека'],
    ['Лабораторія паролів', 'Обирай звички, що ускладнюють злам облікових записів.', 'Цифрова особистість'],
    ['Зламник шифрів', 'Розшифруй прості коди та дізнайся основи криптографії.', 'Криптографія']
  ],
  tr: [
    ['Aşk hafızası', 'Anı çiftlerini bul ve bir kalp kazan.', 'Hafıza'],
    ['Terminal bulmacası', 'Gizli mesajı açmak için doğru komutları yaz.', 'Bulmaca'],
    ['Aşk testi', 'Birkaç soruyu yanıtla ve kalbi ne kadar iyi tanıdığını göster.', 'Şefkat'],
    ['Kalbe dokun', 'Kalbi sevgiyle doldurmak için olabildiğince hızlı dokun.', 'Hız'],
    ['Takımyıldızı atölyesi', 'Yıldızları birleştir ve gökyüzünde kendi çizimini yap.', 'Yaratıcılık'],
    ['Yörüngeyi hedefle', 'Yıldızını doğru zamanda fırlatıp yörüngeye gönder.', 'Hassasiyet'],
    ['Oltalama dedektifi', 'Seni kandırmadan önce sahte mesajın ipuçlarını bul.', 'Siber güvenlik'],
    ['Parola laboratuvarı', 'Hesaplarının ele geçirilmesini zorlaştıran alışkanlıkları seç.', 'Dijital kimlik'],
    ['Şifre çözücü', 'Basit kodları çöz ve kriptografinin temellerini keşfet.', 'Kriptografi']
  ],
  ar: [
    ['ذاكرة الحب', 'اعثر على أزواج الذكريات واربح قلبًا.', 'ذاكرة'],
    ['لغز الطرفية', 'اكتب الأوامر الصحيحة لفتح الرسالة السرية.', 'ألغاز'],
    ['اختبار الحب', 'أجب عن بعض الأسئلة وأثبت مدى معرفتك بالقلب.', 'حنان'],
    ['انقر على القلب', 'انقر بأسرع ما يمكن لملء القلب بالمودة.', 'سرعة'],
    ['مرسم الكوكبات', 'صِل النجوم وارسم شكلًا من ابتكارك في السماء.', 'إبداع'],
    ['استهدف المدار', 'أطلق نجمتك في الوقت المناسب لتصل إلى المدار.', 'دقة'],
    ['محقق التصيد', 'اكتشف علامات الرسالة الاحتيالية قبل أن تخدعك.', 'أمن سيبراني'],
    ['مختبر كلمات المرور', 'اختر عادات تجعل اختراق حساباتك أكثر صعوبة.', 'هوية رقمية'],
    ['فك الشيفرات', 'فك رموزًا بسيطة واكتشف أساسيات التشفير.', 'تشفير']
  ],
  hi: [
    ['प्यार की याददाश्त', 'यादों के जोड़े मिलाएँ और दिल जीतें।', 'याददाश्त'],
    ['टर्मिनल पहेली', 'गुप्त संदेश खोलने के लिए सही कमांड लिखें।', 'पहेली'],
    ['प्यार की क्विज़', 'कुछ सवालों के जवाब देकर दिखाएँ कि आप दिल को कितना जानते हैं।', 'कोमलता'],
    ['दिल पर टैप करें', 'दिल को प्यार से भरने के लिए जितनी जल्दी हो सके टैप करें।', 'तेज़ी'],
    ['तारामंडल कार्यशाला', 'तारों को जोड़ें और आकाश में अपना चित्र बनाएँ।', 'रचनात्मकता'],
    ['कक्षा का निशाना लगाएँ', 'तारे को सही समय पर छोड़कर कक्षा में पहुँचाएँ।', 'सटीकता'],
    ['फ़िशिंग जासूस', 'धोखा देने से पहले फ़र्ज़ी संदेश के संकेत पहचानें।', 'साइबर सुरक्षा'],
    ['पासवर्ड प्रयोगशाला', 'ऐसी आदतें चुनें जो खातों में सेंध लगाना कठिन करें।', 'डिजिटल पहचान'],
    ['कोड तोड़ें', 'सरल कूट सुलझाएँ और क्रिप्टोग्राफ़ी की बुनियाद जानें।', 'कूटलेखन']
  ],
  zh: [
    ['爱的记忆配对', '找出回忆配对，赢得一颗爱心。', '记忆'],
    ['终端谜题', '输入正确命令，解锁秘密消息。', '谜题'],
    ['爱情测验', '回答几个问题，证明你有多了解这颗心。', '温柔'],
    ['点击爱心', '尽可能快速点击，用温柔填满爱心。', '速度'],
    ['星座工作室', '连接星星，在天空中创作自己的图案。', '创意'],
    ['瞄准轨道', '在合适的时机发射星星，让它进入轨道。', '精准'],
    ['钓鱼邮件侦探', '在被骗之前找出欺诈消息中的线索。', '网络安全'],
    ['密码实验室', '选择能让账户更难被攻破的习惯。', '数字身份'],
    ['密码破译', '破解简单代码，了解密码学基础。', '密码学']
  ],
  ja: [
    ['愛の記憶ゲーム', '思い出のペアを見つけて、ハートを手に入れよう。', '記憶'],
    ['ターミナルパズル', '正しいコマンドを入力して秘密のメッセージを開こう。', 'パズル'],
    ['愛のクイズ', 'いくつかの質問に答えて、心をどれだけ知っているか見せよう。', '優しさ'],
    ['ハートをタップ', 'できるだけ速くタップして、ハートを優しさで満たそう。', 'スピード'],
    ['星座スタジオ', '星をつないで、空に自分だけの絵を描こう。', '創作'],
    ['軌道を狙おう', '星をタイミングよく発射して軌道に乗せよう。', '精度'],
    ['フィッシング探偵', 'だまされる前に、偽メッセージの手がかりを見つけよう。', 'サイバーセキュリティ'],
    ['パスワード研究所', 'アカウントを破られにくくする習慣を選ぼう。', 'デジタルID'],
    ['暗号解読', '簡単な暗号を解いて、暗号学の基礎を知ろう。', '暗号学']
  ],
  ko: [
    ['사랑의 기억 게임', '추억의 짝을 찾아 하트를 얻으세요.', '기억력'],
    ['터미널 퍼즐', '올바른 명령어를 입력해 비밀 메시지를 여세요.', '퍼즐'],
    ['사랑 퀴즈', '몇 가지 질문에 답하고 마음을 얼마나 잘 아는지 보여 주세요.', '다정함'],
    ['하트 누르기', '최대한 빠르게 눌러 하트를 다정함으로 채우세요.', '속도'],
    ['별자리 스튜디오', '별을 연결해 하늘에 나만의 그림을 그려 보세요.', '창작'],
    ['궤도를 겨냥하세요', '별을 알맞은 순간에 발사해 궤도에 올리세요.', '정밀도'],
    ['피싱 탐정', '속기 전에 사기 메시지의 단서를 찾아내세요.', '사이버 보안'],
    ['비밀번호 연구실', '계정을 침해하기 어렵게 만드는 습관을 선택하세요.', '디지털 신원'],
    ['암호 해독기', '간단한 암호를 풀고 암호학의 기초를 알아보세요.', '암호학']
  ],
  sw: [
    ['Kumbukumbu ya upendo', 'Tafuta jozi za kumbukumbu na ushinde moyo.', 'Kumbukumbu'],
    ['Kitendawili cha terminali', 'Andika amri sahihi ili kufungua ujumbe wa siri.', 'Kitendawili'],
    ['Jaribio la upendo', 'Jibu maswali machache na uonyeshe jinsi unavyoijua moyo.', 'Upole'],
    ['Gusa moyo', 'Gusa haraka uwezavyo ili kuujaza moyo kwa upendo.', 'Kasi'],
    ['Warsha ya kundinyota', 'Unganisha nyota na uchore picha yako angani.', 'Ubunifu'],
    ['Lenga obiti', 'Rusha nyota yako kwa wakati unaofaa ili iingie kwenye obiti.', 'Usahihi'],
    ['Mpelelezi wa hadaa', 'Tambua ishara za ujumbe wa ulaghai kabla haujakudanganya.', 'Usalama wa mtandao'],
    ['Maabara ya nywila', 'Chagua desturi zinazofanya akaunti zako kuwa ngumu kuvamiwa.', 'Utambulisho wa kidijitali'],
    ['Mvunjaji wa misimbo', 'Fumbua misimbo rahisi na ujifunze misingi ya kriptografia.', 'Kriptografia']
  ]
}

const localePattern = /^([a-z]{2})(?:[-_].*)?$/i

export function gamesForLocale(locale: string | null | undefined): GameDefinition[] {
  const normalized = locale?.trim().match(localePattern)?.[1]?.toLowerCase() as Locale | undefined
  const entries = metadata[normalized && normalized in metadata ? normalized : 'fr']
  return definitions.map(([id, icon], index) => {
    const [title, description, accent] = entries[index] ?? metadata.fr[index]!
    return { id, title, description, icon, accent }
  })
}

export const games: GameDefinition[] = gamesForLocale('fr')
