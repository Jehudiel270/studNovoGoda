import type { NewYearSettings } from './new-year'

export const newYearExtraIds = [
  'retro', 'guestbook', 'cities', 'fortune', 'wheel', 'lantern', 'painter', 'music', 'booth', 'boxes', 'toast',
  'globe', 'garland', 'village', 'tree', 'game', 'frost', 'fireworks', 'capsule', 'card', 'share'
] as const

export type NewYearExtraId = typeof newYearExtraIds[number]
export type NewYearExtraCategory = 'memories' | 'games' | 'creations'

export type NewYearCatalogCopy = {
  searchLabel: string
  searchPlaceholder: string
  filtersLabel: string
  timeZoneSearchLabel: string
  timeZoneSearchPlaceholder: string
  noTimeZones: string
  all: string
  resultCount: (count: number) => string
  noResults: string
  clearFilters: string
  midnightNotice: (fireworks: boolean, passed: boolean) => string
  previewFireworks: string
  replayFireworks: string
}

export type NewYearExtrasCopy = {
  title: string
  intro: string
  close: string
  back: string
  memories: string
  memoriesDescription: string
  games: string
  gamesDescription: string
  creations: string
  creationsDescription: string
  empty: string
  play: string
  loading: string
  loadError: string
  author: string
  message: string
  submit: string
  moderation: string
  sendError: string
  photoError: string
  wish: string
  release: string
  draw: string
  photo: string
  note: string
  gift: string
  activities: Record<NewYearExtraId, string>
  catalog: NewYearCatalogCopy
}

type NewYearExtrasBaseCopy = Omit<NewYearExtrasCopy, 'catalog'>

const COPY: Record<string, NewYearExtrasBaseCopy> = {
  fr: {
    title: 'Les activités du Nouvel An',
    intro: 'Des souvenirs, des jeux et des créations à découvrir ensemble.',
    close: 'Fermer les activités',
    back: 'Toutes les activités',
    memories: 'Souvenirs & messages',
    memoriesDescription: 'Relisez les souvenirs, laissez un mot ou gardez une carte à partager.',
    games: 'Jeux & surprises',
    gamesDescription: 'Tentez votre chance, découvrez une surprise et jouez ensemble.',
    creations: 'Créations & lumières',
    creationsDescription: 'Faites briller un prénom, dessinez dans le ciel et écoutez quelques notes.',
    empty: 'Aucun contenu n’est disponible pour le moment.',
    play: 'Commencer',
    loading: 'Chargement…',
    loadError: 'Le livre d’or n’a pas pu être chargé. Réessayez plus tard.',
    author: 'Votre prénom',
    message: 'Votre message',
    submit: 'Envoyer mon message',
    moderation: 'Message envoyé pour modération.',
    sendError: 'Le message n’a pas pu être envoyé. Réessayez plus tard.',
    photoError: 'La photo n’a pas pu être traitée. Choisissez une autre image.',
    wish: 'Écrivez un souhait',
    release: 'Lancer la lanterne',
    draw: 'Créer un feu d’artifice',
    photo: 'Choisir une photo',
    note: 'Note',
    gift: 'Cadeau',
    activities: {
      retro: 'Relire les souvenirs', guestbook: 'Livre d’or', cities: 'Minuit autour du monde',
      fortune: 'Découvrir sa fortune', wheel: 'Roue des résolutions', lantern: 'Lanterne à souhait',
      painter: 'Dessiner dans le ciel', music: 'Carillon musical', booth: 'Créer une photo souvenir',
      boxes: 'Ouvrir un cadeau mystère', toast: 'Porter un toast', globe: 'Explorer le globe de vœux',
      garland: 'Allumer le prénom', village: 'Illuminer le village', tree: 'Sapin des photos',
      game: 'Distribuer les cadeaux', frost: 'Révéler le message dans le givre',
      fireworks: 'Déclencher les feux d’artifice', capsule: 'Écrire à son futur soi',
      card: 'Télécharger une carte de vœux', share: 'Partager cette expérience'
    }
  },
  en: {
    title: 'New Year activities',
    intro: 'Memories, games and creative moments to enjoy together.',
    close: 'Close activities',
    back: 'All activities',
    memories: 'Memories & messages',
    memoriesDescription: 'Revisit memories, leave a note or save a card to share.',
    games: 'Games & surprises',
    gamesDescription: 'Try your luck, discover a surprise and play together.',
    creations: 'Light & creativity',
    creationsDescription: 'Light up a name, paint the sky and play a few notes.',
    empty: 'There is no content here yet.',
    play: 'Get started',
    loading: 'Loading…',
    loadError: 'The guestbook could not be loaded. Please try again later.',
    author: 'Your name',
    message: 'Your message',
    submit: 'Send my message',
    moderation: 'Your message was sent for review.',
    sendError: 'Your message could not be sent. Please try again later.',
    photoError: 'The photo could not be processed. Please choose another image.',
    wish: 'Write a wish',
    release: 'Release the lantern',
    draw: 'Create fireworks',
    photo: 'Choose a photo',
    note: 'Note',
    gift: 'Gift',
    activities: {
      retro: 'Read the memories', guestbook: 'Guestbook', cities: 'Midnight around the world',
      fortune: 'Discover your fortune', wheel: 'Resolution wheel', lantern: 'Wish lantern',
      painter: 'Paint the sky', music: 'Musical chimes', booth: 'Create a keepsake photo',
      boxes: 'Open a mystery gift', toast: 'Raise a toast', globe: 'Explore the wish globe',
      garland: 'Light up the name', village: 'Light up the village', tree: 'Photo tree',
      game: 'Deliver the gifts', frost: 'Reveal the message in frost',
      fireworks: 'Launch the fireworks', capsule: 'Write to your future self',
      card: 'Download a greeting card', share: 'Share this experience'
    }
  },
  es: {
    title: 'Actividades de Año Nuevo', intro: 'Recuerdos, juegos y creaciones para disfrutar juntos.',
    close: 'Cerrar actividades', back: 'Todas las actividades', memories: 'Recuerdos y mensajes',
    memoriesDescription: 'Revive recuerdos, deja un mensaje o guarda una tarjeta para compartir.',
    games: 'Juegos y sorpresas', gamesDescription: 'Prueba tu suerte, descubre una sorpresa y juega.',
    creations: 'Creaciones y luces', creationsDescription: 'Ilumina un nombre, dibuja en el cielo y toca unas notas.',
    empty: 'Todavía no hay contenido disponible.', play: 'Empezar', loading: 'Cargando…',
    loadError: 'No se pudo cargar el libro de visitas. Inténtalo más tarde.', author: 'Tu nombre',
    message: 'Tu mensaje', submit: 'Enviar mi mensaje', moderation: 'Mensaje enviado para moderación.',
    sendError: 'No se pudo enviar el mensaje. Inténtalo de nuevo.',
    photoError: 'No se pudo procesar la foto. Elige otra imagen.', wish: 'Escribe un deseo',
    release: 'Soltar la linterna', draw: 'Crear fuegos artificiales', photo: 'Elegir una foto',
    note: 'Nota', gift: 'Regalo',
    activities: {
      retro: 'Leer los recuerdos', guestbook: 'Libro de visitas', cities: 'Medianoche en el mundo',
      fortune: 'Descubrir la fortuna', wheel: 'Rueda de propósitos', lantern: 'Linterna de deseos',
      painter: 'Dibujar en el cielo', music: 'Campanas musicales', booth: 'Crear una foto recuerdo',
      boxes: 'Abrir un regalo sorpresa', toast: 'Brindar', globe: 'Explorar el globo de deseos',
      garland: 'Iluminar el nombre', village: 'Iluminar el pueblo', tree: 'Árbol de fotos',
      game: 'Repartir los regalos', frost: 'Revelar el mensaje en la escarcha',
      fireworks: 'Lanzar fuegos artificiales', capsule: 'Escribir al yo del futuro',
      card: 'Descargar una felicitación', share: 'Compartir esta experiencia'
    }
  },
  pt: {
    title: 'Atividades de Ano Novo', intro: 'Recordações, jogos e criações para desfrutar em conjunto.',
    close: 'Fechar atividades', back: 'Todas as atividades', memories: 'Recordações e mensagens',
    memoriesDescription: 'Reviva recordações, deixe uma mensagem ou guarde um cartão para partilhar.',
    games: 'Jogos e surpresas', gamesDescription: 'Tente a sua sorte, descubra uma surpresa e divirta-se.',
    creations: 'Criações e luzes', creationsDescription: 'Ilumine um nome, desenhe no céu e toque algumas notas.',
    empty: 'Ainda não há conteúdo disponível.', play: 'Começar', loading: 'A carregar…',
    loadError: 'Não foi possível carregar o livro de visitas. Tente mais tarde.', author: 'O seu nome',
    message: 'A sua mensagem', submit: 'Enviar a minha mensagem', moderation: 'Mensagem enviada para moderação.',
    sendError: 'Não foi possível enviar a mensagem. Tente novamente.',
    photoError: 'Não foi possível processar a fotografia. Escolha outra imagem.', wish: 'Escreva um desejo',
    release: 'Soltar a lanterna', draw: 'Criar fogo de artifício', photo: 'Escolher uma fotografia',
    note: 'Nota', gift: 'Presente',
    activities: {
      retro: 'Ler as recordações', guestbook: 'Livro de visitas', cities: 'Meia-noite pelo mundo',
      fortune: 'Descobrir a fortuna', wheel: 'Roda de objetivos', lantern: 'Lanterna dos desejos',
      painter: 'Desenhar no céu', music: 'Carrilhão musical', booth: 'Criar uma foto-recordação',
      boxes: 'Abrir um presente-surpresa', toast: 'Fazer um brinde', globe: 'Explorar o globo dos desejos',
      garland: 'Iluminar o nome', village: 'Iluminar a aldeia', tree: 'Árvore de fotografias',
      game: 'Distribuir os presentes', frost: 'Revelar a mensagem no gelo',
      fireworks: 'Lançar fogo de artifício', capsule: 'Escrever para o eu do futuro',
      card: 'Descarregar um cartão de votos', share: 'Partilhar esta experiência'
    }
  },
  de: {
    title: 'Aktivitäten zum Jahreswechsel', intro: 'Erinnerungen, Spiele und kreative Momente für alle.',
    close: 'Aktivitäten schließen', back: 'Alle Aktivitäten', memories: 'Erinnerungen & Grüße',
    memoriesDescription: 'Erinnert euch gemeinsam, hinterlasst eine Nachricht oder teilt eine Karte.',
    games: 'Spiele & Überraschungen', gamesDescription: 'Versucht euer Glück, entdeckt Überraschungen und spielt.',
    creations: 'Licht & Kreativität', creationsDescription: 'Bringt einen Namen zum Leuchten, malt den Himmel und spielt Musik.',
    empty: 'Hier gibt es noch keine Inhalte.', play: 'Los geht’s', loading: 'Wird geladen…',
    loadError: 'Das Gästebuch konnte nicht geladen werden. Bitte später erneut versuchen.', author: 'Dein Name',
    message: 'Deine Nachricht', submit: 'Nachricht senden', moderation: 'Nachricht zur Prüfung gesendet.',
    sendError: 'Die Nachricht konnte nicht gesendet werden. Bitte erneut versuchen.',
    photoError: 'Das Foto konnte nicht verarbeitet werden. Bitte wähle ein anderes Bild.', wish: 'Wunsch schreiben',
    release: 'Laterne steigen lassen', draw: 'Feuerwerk gestalten', photo: 'Foto auswählen',
    note: 'Ton', gift: 'Geschenk',
    activities: {
      retro: 'Erinnerungen lesen', guestbook: 'Gästebuch', cities: 'Mitternacht rund um die Welt',
      fortune: 'Das Glück entdecken', wheel: 'Vorsatz-Rad', lantern: 'Wunschlaterne',
      painter: 'Den Himmel gestalten', music: 'Klangspiel', booth: 'Erinnerungsfoto erstellen',
      boxes: 'Überraschung öffnen', toast: 'Anstoßen', globe: 'Wunschglobus erkunden',
      garland: 'Namen erleuchten', village: 'Dorf erleuchten', tree: 'Fotobaum',
      game: 'Geschenke verteilen', frost: 'Nachricht im Frost entdecken',
      fireworks: 'Feuerwerk starten', capsule: 'Brief an dein Zukunfts-Ich',
      card: 'Grußkarte herunterladen', share: 'Erlebnis teilen'
    }
  },
  it: {
    title: 'Attività di Capodanno', intro: 'Ricordi, giochi e creazioni da vivere insieme.',
    close: 'Chiudi le attività', back: 'Tutte le attività', memories: 'Ricordi e messaggi',
    memoriesDescription: 'Rivivi i ricordi, lascia un messaggio o conserva una cartolina da condividere.',
    games: 'Giochi e sorprese', gamesDescription: 'Tenta la fortuna, scopri una sorpresa e gioca insieme.',
    creations: 'Creazioni e luci', creationsDescription: 'Illumina un nome, disegna nel cielo e suona qualche nota.',
    empty: 'Non ci sono ancora contenuti.', play: 'Inizia', loading: 'Caricamento…',
    loadError: 'Impossibile caricare il libro degli ospiti. Riprova più tardi.', author: 'Il tuo nome',
    message: 'Il tuo messaggio', submit: 'Invia il messaggio', moderation: 'Messaggio inviato per la moderazione.',
    sendError: 'Impossibile inviare il messaggio. Riprova.',
    photoError: 'Impossibile elaborare la foto. Scegli un’altra immagine.', wish: 'Scrivi un desiderio',
    release: 'Lancia la lanterna', draw: 'Crea fuochi d’artificio', photo: 'Scegli una foto',
    note: 'Nota', gift: 'Regalo',
    activities: {
      retro: 'Rileggi i ricordi', guestbook: 'Libro degli ospiti', cities: 'Mezzanotte nel mondo',
      fortune: 'Scopri la fortuna', wheel: 'Ruota dei propositi', lantern: 'Lanterna dei desideri',
      painter: 'Disegna nel cielo', music: 'Carillon musicale', booth: 'Crea una foto ricordo',
      boxes: 'Apri un regalo misterioso', toast: 'Fai un brindisi', globe: 'Esplora il globo dei desideri',
      garland: 'Illumina il nome', village: 'Illumina il villaggio', tree: 'Albero delle foto',
      game: 'Distribuisci i regali', frost: 'Rivela il messaggio nel gelo',
      fireworks: 'Lancia i fuochi d’artificio', capsule: 'Scrivi al tuo io futuro',
      card: 'Scarica un biglietto d’auguri', share: 'Condividi questa esperienza'
    }
  },
  nl: {
    title: 'Nieuwjaarsactiviteiten', intro: 'Herinneringen, spelletjes en creatieve momenten om samen te beleven.',
    close: 'Activiteiten sluiten', back: 'Alle activiteiten', memories: 'Herinneringen & berichten',
    memoriesDescription: 'Herbeleef herinneringen, laat een bericht achter of bewaar een kaart om te delen.',
    games: 'Spellen & verrassingen', gamesDescription: 'Waag je kans, ontdek een verrassing en speel samen.',
    creations: 'Licht & creativiteit', creationsDescription: 'Laat een naam stralen, teken aan de hemel en speel muziek.',
    empty: 'Er is nog geen inhoud beschikbaar.', play: 'Beginnen', loading: 'Laden…',
    loadError: 'Het gastenboek kon niet worden geladen. Probeer het later opnieuw.', author: 'Je naam',
    message: 'Je bericht', submit: 'Bericht verzenden', moderation: 'Bericht verzonden voor controle.',
    sendError: 'Het bericht kon niet worden verzonden. Probeer het opnieuw.',
    photoError: 'De foto kon niet worden verwerkt. Kies een andere afbeelding.', wish: 'Schrijf een wens',
    release: 'Laat de lantaarn los', draw: 'Maak vuurwerk', photo: 'Kies een foto',
    note: 'Muzieknoot', gift: 'Cadeau',
    activities: {
      retro: 'Herinneringen teruglezen', guestbook: 'Gastenboek', cities: 'Middernacht wereldwijd',
      fortune: 'Ontdek je geluk', wheel: 'Goede-voornemensrad', lantern: 'Wenslantaarn',
      painter: 'Teken aan de hemel', music: 'Muzikaal klokkenspel', booth: 'Maak een herinneringsfoto',
      boxes: 'Open een verrassingscadeau', toast: 'Breng een toast uit', globe: 'Verken de wensenbol',
      garland: 'Verlicht de naam', village: 'Verlicht het dorp', tree: 'Fotoboom',
      game: 'Deel de cadeaus uit', frost: 'Onthul het bericht in de vorst',
      fireworks: 'Steek vuurwerk af', capsule: 'Schrijf aan je toekomstige zelf',
      card: 'Download een wenskaart', share: 'Deel deze ervaring'
    }
  },
  pl: {
    title: 'Noworoczne aktywności', intro: 'Wspomnienia, gry i pomysły, które możecie odkrywać razem.',
    close: 'Zamknij aktywności', back: 'Wszystkie aktywności', memories: 'Wspomnienia i wiadomości',
    memoriesDescription: 'Wróć do wspomnień, zostaw wiadomość lub zachowaj kartkę do udostępnienia.',
    games: 'Gry i niespodzianki', gamesDescription: 'Spróbuj szczęścia, odkryj niespodziankę i zagraj.',
    creations: 'Światło i twórczość', creationsDescription: 'Rozświetl imię, narysuj coś na niebie i zagraj kilka nut.',
    empty: 'Nie ma tu jeszcze żadnych treści.', play: 'Zaczynamy', loading: 'Ładowanie…',
    loadError: 'Nie udało się wczytać księgi gości. Spróbuj ponownie później.', author: 'Twoje imię',
    message: 'Twoja wiadomość', submit: 'Wyślij wiadomość', moderation: 'Wiadomość wysłana do moderacji.',
    sendError: 'Nie udało się wysłać wiadomości. Spróbuj ponownie.',
    photoError: 'Nie udało się przetworzyć zdjęcia. Wybierz inne.', wish: 'Napisz życzenie',
    release: 'Puść lampion', draw: 'Stwórz fajerwerki', photo: 'Wybierz zdjęcie',
    note: 'Nuta', gift: 'Prezent',
    activities: {
      retro: 'Przeczytaj wspomnienia', guestbook: 'Księga gości', cities: 'Północ na świecie',
      fortune: 'Odkryj swoją wróżbę', wheel: 'Koło postanowień', lantern: 'Lampion życzeń',
      painter: 'Rysuj na niebie', music: 'Muzyczny dzwonek', booth: 'Stwórz pamiątkowe zdjęcie',
      boxes: 'Otwórz tajemniczy prezent', toast: 'Wznieś toast', globe: 'Odkryj glob życzeń',
      garland: 'Rozświetl imię', village: 'Rozświetl wioskę', tree: 'Choinka ze zdjęć',
      game: 'Rozdaj prezenty', frost: 'Odkryj wiadomość na szronie',
      fireworks: 'Odpal fajerwerki', capsule: 'Napisz do siebie z przyszłości',
      card: 'Pobierz kartkę z życzeniami', share: 'Udostępnij tę stronę'
    }
  },
  ru: {
    title: 'Новогодние занятия', intro: 'Воспоминания, игры и творческие идеи для всей компании.',
    close: 'Закрыть занятия', back: 'Все занятия', memories: 'Воспоминания и пожелания',
    memoriesDescription: 'Перечитайте воспоминания, оставьте сообщение или сохраните открытку.',
    games: 'Игры и сюрпризы', gamesDescription: 'Испытайте удачу, найдите сюрприз и сыграйте вместе.',
    creations: 'Свет и творчество', creationsDescription: 'Зажгите имя, нарисуйте в небе и сыграйте несколько нот.',
    empty: 'Пока здесь нет материалов.', play: 'Начать', loading: 'Загрузка…',
    loadError: 'Не удалось загрузить гостевую книгу. Попробуйте позже.', author: 'Ваше имя',
    message: 'Ваше сообщение', submit: 'Отправить сообщение', moderation: 'Сообщение отправлено на модерацию.',
    sendError: 'Не удалось отправить сообщение. Попробуйте ещё раз.',
    photoError: 'Не удалось обработать фото. Выберите другое изображение.', wish: 'Напишите пожелание',
    release: 'Запустить фонарик', draw: 'Создать фейерверк', photo: 'Выбрать фото',
    note: 'Нота', gift: 'Подарок',
    activities: {
      retro: 'Перечитать воспоминания', guestbook: 'Гостевая книга', cities: 'Полночь по всему миру',
      fortune: 'Узнать предсказание', wheel: 'Колесо обещаний', lantern: 'Фонарик желаний',
      painter: 'Нарисовать в небе', music: 'Музыкальный звон', booth: 'Создать памятное фото',
      boxes: 'Открыть загадочный подарок', toast: 'Поднять бокалы', globe: 'Исследовать глобус желаний',
      garland: 'Зажечь имя', village: 'Осветить деревню', tree: 'Ёлка из фотографий',
      game: 'Раздать подарки', frost: 'Открыть послание во льду',
      fireworks: 'Запустить фейерверк', capsule: 'Письмо себе в будущее',
      card: 'Скачать поздравительную открытку', share: 'Поделиться сайтом'
    }
  },
  uk: {
    title: 'Новорічні розваги', intro: 'Спогади, ігри й творчі заняття, які можна відкрити разом.',
    close: 'Закрити розваги', back: 'Усі розваги', memories: 'Спогади й повідомлення',
    memoriesDescription: 'Перегляньте спогади, залиште повідомлення або збережіть листівку.',
    games: 'Ігри й сюрпризи', gamesDescription: 'Випробуйте удачу, знайдіть сюрприз і пограйте разом.',
    creations: 'Світло й творчість', creationsDescription: 'Запаліть ім’я, намалюйте в небі й зіграйте кілька нот.',
    empty: 'Поки що тут немає вмісту.', play: 'Почати', loading: 'Завантаження…',
    loadError: 'Не вдалося завантажити гостьову книгу. Спробуйте пізніше.', author: 'Ваше ім’я',
    message: 'Ваше повідомлення', submit: 'Надіслати повідомлення', moderation: 'Повідомлення надіслано на модерацію.',
    sendError: 'Не вдалося надіслати повідомлення. Спробуйте ще раз.',
    photoError: 'Не вдалося обробити фото. Виберіть інше зображення.', wish: 'Напишіть побажання',
    release: 'Відпустити ліхтарик', draw: 'Створити феєрверк', photo: 'Вибрати фото',
    note: 'Нота', gift: 'Подарунок',
    activities: {
      retro: 'Перечитати спогади', guestbook: 'Гостьова книга', cities: 'Північ у світі',
      fortune: 'Дізнатися передбачення', wheel: 'Колесо обіцянок', lantern: 'Ліхтарик бажань',
      painter: 'Малювати в небі', music: 'Музичний передзвін', booth: 'Створити пам’ятне фото',
      boxes: 'Відкрити таємничий подарунок', toast: 'Підняти келихи', globe: 'Дослідити глобус побажань',
      garland: 'Запалити ім’я', village: 'Освітити селище', tree: 'Ялинка з фотографій',
      game: 'Роздати подарунки', frost: 'Відкрити послання в інеї',
      fireworks: 'Запустити феєрверк', capsule: 'Лист собі в майбутнє',
      card: 'Завантажити вітальну листівку', share: 'Поділитися сайтом'
    }
  },
  tr: {
    title: 'Yeni Yıl etkinlikleri', intro: 'Birlikte keşfedebileceğiniz anılar, oyunlar ve yaratıcı etkinlikler.',
    close: 'Etkinlikleri kapat', back: 'Tüm etkinlikler', memories: 'Anılar ve mesajlar',
    memoriesDescription: 'Anıları yeniden yaşayın, mesaj bırakın veya paylaşmak için bir kart saklayın.',
    games: 'Oyunlar ve sürprizler', gamesDescription: 'Şansınızı deneyin, sürprizleri keşfedin ve birlikte oynayın.',
    creations: 'Işık ve yaratıcılık', creationsDescription: 'Bir ismi aydınlatın, gökyüzüne çizin ve birkaç nota çalın.',
    empty: 'Henüz burada içerik yok.', play: 'Başla', loading: 'Yükleniyor…',
    loadError: 'Ziyaretçi defteri yüklenemedi. Daha sonra tekrar deneyin.', author: 'Adınız',
    message: 'Mesajınız', submit: 'Mesajımı gönder', moderation: 'Mesajınız incelenmek üzere gönderildi.',
    sendError: 'Mesajınız gönderilemedi. Tekrar deneyin.',
    photoError: 'Fotoğraf işlenemedi. Lütfen başka bir görsel seçin.', wish: 'Bir dilek yazın',
    release: 'Dilek fenerini uçur', draw: 'Havai fişek oluştur', photo: 'Fotoğraf seç',
    note: 'Nota', gift: 'Hediye',
    activities: {
      retro: 'Anıları yeniden oku', guestbook: 'Ziyaretçi defteri', cities: 'Dünyada gece yarısı',
      fortune: 'Falını keşfet', wheel: 'Yeni yıl kararları çarkı', lantern: 'Dilek feneri',
      painter: 'Gökyüzüne çiz', music: 'Müzik çanları', booth: 'Hatıra fotoğrafı oluştur',
      boxes: 'Gizemli hediyeyi aç', toast: 'Kadeh kaldır', globe: 'Dilek küresini keşfet',
      garland: 'İsmi ışıklandır', village: 'Köyü ışıklandır', tree: 'Fotoğraf ağacı',
      game: 'Hediyeleri dağıt', frost: 'Kırağıdaki mesajı aç',
      fireworks: 'Havai fişekleri başlat', capsule: 'Gelecekteki kendine yaz',
      card: 'Yeni yıl kartı indir', share: 'Bu deneyimi paylaş'
    }
  },
  ar: {
    title: 'أنشطة العام الجديد', intro: 'ذكريات وألعاب وإبداعات يمكنكم اكتشافها معًا.',
    close: 'إغلاق الأنشطة', back: 'كل الأنشطة', memories: 'ذكريات ورسائل',
    memoriesDescription: 'استرجعوا الذكريات، اتركوا رسالة أو احتفظوا ببطاقة لمشاركتها.',
    games: 'ألعاب ومفاجآت', gamesDescription: 'جرّبوا حظكم واكتشفوا مفاجأة والعبوا معًا.',
    creations: 'إبداع وأضواء', creationsDescription: 'أضيئوا اسمًا وارسموا في السماء واعزفوا بعض النغمات.',
    empty: 'لا يوجد محتوى هنا حتى الآن.', play: 'ابدأ', loading: 'جارٍ التحميل…',
    loadError: 'تعذّر تحميل سجل الزوار. يُرجى المحاولة لاحقًا.', author: 'اسمك',
    message: 'رسالتك', submit: 'إرسال رسالتي', moderation: 'أُرسلت الرسالة للمراجعة.',
    sendError: 'تعذّر إرسال الرسالة. يُرجى المحاولة مرة أخرى.',
    photoError: 'تعذّرت معالجة الصورة. يُرجى اختيار صورة أخرى.', wish: 'اكتب أمنية',
    release: 'أطلق الفانوس', draw: 'أنشئ ألعابًا نارية', photo: 'اختر صورة',
    note: 'نغمة', gift: 'هدية',
    activities: {
      retro: 'قراءة الذكريات', guestbook: 'سجل الزوار', cities: 'منتصف الليل حول العالم',
      fortune: 'اكتشف حظك', wheel: 'عجلة الأمنيات', lantern: 'فانوس الأمنيات',
      painter: 'ارسم في السماء', music: 'أجراس موسيقية', booth: 'أنشئ صورة تذكارية',
      boxes: 'افتح هدية مفاجأة', toast: 'ارفع كأسًا', globe: 'استكشف كرة الأمنيات',
      garland: 'أضئ الاسم', village: 'أضئ القرية', tree: 'شجرة الصور',
      game: 'وزّع الهدايا', frost: 'اكشف الرسالة في الصقيع',
      fireworks: 'أطلق الألعاب النارية', capsule: 'اكتب لنفسك في المستقبل',
      card: 'نزّل بطاقة تهنئة', share: 'شارك هذه التجربة'
    }
  },
  hi: {
    title: 'नए साल की गतिविधियाँ', intro: 'यादें, खेल और रचनात्मक पल जिन्हें साथ में खोजें।',
    close: 'गतिविधियाँ बंद करें', back: 'सभी गतिविधियाँ', memories: 'यादें और संदेश',
    memoriesDescription: 'यादें फिर से देखें, संदेश छोड़ें या साझा करने के लिए कार्ड सहेजें।',
    games: 'खेल और सरप्राइज़', gamesDescription: 'किस्मत आज़माएँ, सरप्राइज़ खोजें और साथ खेलें।',
    creations: 'रौशनी और रचनात्मकता', creationsDescription: 'नाम को चमकाएँ, आसमान में बनाएँ और कुछ सुर बजाएँ।',
    empty: 'अभी यहाँ कोई सामग्री नहीं है।', play: 'शुरू करें', loading: 'लोड हो रहा है…',
    loadError: 'अतिथि-पुस्तिका लोड नहीं हो सकी। बाद में फिर कोशिश करें।', author: 'आपका नाम',
    message: 'आपका संदेश', submit: 'मेरा संदेश भेजें', moderation: 'संदेश समीक्षा के लिए भेजा गया।',
    sendError: 'संदेश नहीं भेजा जा सका। फिर से कोशिश करें।',
    photoError: 'तस्वीर संसाधित नहीं हो सकी। कोई दूसरी तस्वीर चुनें।', wish: 'एक इच्छा लिखें',
    release: 'लालटेन छोड़ें', draw: 'आतिशबाज़ी बनाएँ', photo: 'तस्वीर चुनें',
    note: 'सुर', gift: 'उपहार',
    activities: {
      retro: 'यादें पढ़ें', guestbook: 'अतिथि-पुस्तिका', cities: 'दुनिया भर में आधी रात',
      fortune: 'अपना भविष्य जानें', wheel: 'संकल्प चक्र', lantern: 'इच्छा की लालटेन',
      painter: 'आसमान में चित्र बनाएँ', music: 'संगीत की घंटियाँ', booth: 'यादगार तस्वीर बनाएँ',
      boxes: 'रहस्यमयी उपहार खोलें', toast: 'जाम उठाएँ', globe: 'इच्छाओं का ग्लोब देखें',
      garland: 'नाम को रोशन करें', village: 'गाँव को रोशन करें', tree: 'तस्वीरों का पेड़',
      game: 'उपहार बाँटें', frost: 'पाले में संदेश देखें',
      fireworks: 'आतिशबाज़ी शुरू करें', capsule: 'भविष्य के खुद को लिखें',
      card: 'शुभकामना कार्ड डाउनलोड करें', share: 'इस अनुभव को साझा करें'
    }
  },
  zh: {
    title: '新年活动', intro: '一起回忆、游戏和创作，留下美好时光。',
    close: '关闭活动', back: '所有活动', memories: '回忆与留言',
    memoriesDescription: '重温回忆、留下祝福，或保存贺卡与他人分享。',
    games: '游戏与惊喜', gamesDescription: '试试运气、发现惊喜，一起玩乐。',
    creations: '创意与灯光', creationsDescription: '点亮名字、在夜空作画，再演奏几段旋律。',
    empty: '暂时没有可显示的内容。', play: '开始', loading: '正在加载…',
    loadError: '无法加载留言簿，请稍后重试。', author: '你的名字',
    message: '你的留言', submit: '发送留言', moderation: '留言已提交审核。',
    sendError: '留言发送失败，请重试。', photoError: '照片处理失败，请选择其他图片。', wish: '写下一个愿望',
    release: '放飞祈愿灯', draw: '创作烟花', photo: '选择照片',
    note: '音符', gift: '礼物',
    activities: {
      retro: '重温回忆', guestbook: '留言簿', cities: '世界各地的午夜',
      fortune: '抽取新年运势', wheel: '新年愿望转盘', lantern: '放飞祈愿灯',
      painter: '在夜空作画', music: '演奏音乐铃', booth: '制作纪念照片',
      boxes: '开启神秘礼物', toast: '举杯祝福', globe: '探索愿望地球仪',
      garland: '点亮名字', village: '点亮村庄', tree: '照片圣诞树',
      game: '派送礼物', frost: '揭开霜上的留言',
      fireworks: '点燃烟花', capsule: '写信给未来的自己',
      card: '下载新年贺卡', share: '分享这个体验'
    }
  },
  ja: {
    title: '新年のアクティビティ', intro: '思い出やゲーム、創作をみんなで楽しみましょう。',
    close: 'アクティビティを閉じる', back: 'すべてのアクティビティ', memories: '思い出とメッセージ',
    memoriesDescription: '思い出を読み返し、メッセージを残して、カードを共有しましょう。',
    games: 'ゲームとサプライズ', gamesDescription: '運試しをして、サプライズを見つけ、一緒に遊びましょう。',
    creations: '光と創作', creationsDescription: '名前を輝かせ、夜空に描き、音を奏でましょう。',
    empty: '表示できるコンテンツはまだありません。', play: '始める', loading: '読み込み中…',
    loadError: 'ゲストブックを読み込めませんでした。後でもう一度お試しください。', author: 'お名前',
    message: 'メッセージ', submit: 'メッセージを送信', moderation: 'メッセージを確認に送信しました。',
    sendError: 'メッセージを送信できませんでした。もう一度お試しください。',
    photoError: '写真を処理できませんでした。別の画像を選んでください。', wish: '願いごとを書く',
    release: 'ランタンを飛ばす', draw: '花火を描く', photo: '写真を選ぶ',
    note: '音符', gift: 'プレゼント',
    activities: {
      retro: '思い出を読み返す', guestbook: 'ゲストブック', cities: '世界各地の真夜中',
      fortune: '運勢を占う', wheel: '抱負ルーレット', lantern: '願いのランタン',
      painter: '夜空に描く', music: '音楽ベル', booth: '記念写真を作る',
      boxes: 'サプライズを開ける', toast: '乾杯する', globe: '願いの地球儀を探検',
      garland: '名前をライトアップ', village: '村をライトアップ', tree: '写真ツリー',
      game: 'プレゼントを配る', frost: '霜のメッセージを読む',
      fireworks: '花火を打ち上げる', capsule: '未来の自分に手紙を書く',
      card: '新年カードをダウンロード', share: 'この体験を共有'
    }
  },
  ko: {
    title: '새해 활동', intro: '추억과 게임, 창작 활동을 함께 즐겨 보세요.',
    close: '활동 닫기', back: '모든 활동', memories: '추억과 메시지',
    memoriesDescription: '추억을 다시 보고, 메시지를 남기거나 카드를 저장해 공유하세요.',
    games: '게임과 깜짝 선물', gamesDescription: '행운을 시험하고 깜짝 선물을 찾아 함께 놀아 보세요.',
    creations: '빛과 창작', creationsDescription: '이름을 밝히고 하늘에 그림을 그리며 음악을 연주해 보세요.',
    empty: '아직 표시할 내용이 없습니다.', play: '시작하기', loading: '불러오는 중…',
    loadError: '방명록을 불러오지 못했습니다. 나중에 다시 시도해 주세요.', author: '이름',
    message: '메시지', submit: '메시지 보내기', moderation: '메시지가 검토를 위해 전송되었습니다.',
    sendError: '메시지를 보내지 못했습니다. 다시 시도해 주세요.',
    photoError: '사진을 처리하지 못했습니다. 다른 이미지를 선택해 주세요.', wish: '소원 적기',
    release: '소원 등불 띄우기', draw: '불꽃놀이 만들기', photo: '사진 선택',
    note: '음표', gift: '선물',
    activities: {
      retro: '추억 다시 보기', guestbook: '방명록', cities: '세계 곳곳의 자정',
      fortune: '새해 운세 보기', wheel: '새해 다짐 돌림판', lantern: '소원 등불',
      painter: '하늘에 그림 그리기', music: '뮤직 벨', booth: '기념사진 만들기',
      boxes: '깜짝 선물 열기', toast: '건배하기', globe: '소원 지구본 둘러보기',
      garland: '이름 밝히기', village: '마을 밝히기', tree: '사진 트리',
      game: '선물 배달하기', frost: '서리 속 메시지 찾기',
      fireworks: '불꽃놀이 시작하기', capsule: '미래의 나에게 편지 쓰기',
      card: '새해 카드 다운로드', share: '이 경험 공유하기'
    }
  },
  sw: {
    title: 'Shughuli za Mwaka Mpya', intro: 'Kumbukumbu, michezo na ubunifu wa kufurahia pamoja.',
    close: 'Funga shughuli', back: 'Shughuli zote', memories: 'Kumbukumbu na ujumbe',
    memoriesDescription: 'Soma kumbukumbu tena, acha ujumbe au hifadhi kadi ya kushiriki.',
    games: 'Michezo na mshangao', gamesDescription: 'Jaribu bahati yako, gundua mshangao na cheza pamoja.',
    creations: 'Mwangaza na ubunifu', creationsDescription: 'Angaza jina, chora angani na piga noti chache.',
    empty: 'Bado hakuna maudhui hapa.', play: 'Anza', loading: 'Inapakia…',
    loadError: 'Kitabu cha wageni hakikuweza kupakiwa. Jaribu tena baadaye.', author: 'Jina lako',
    message: 'Ujumbe wako', submit: 'Tuma ujumbe wangu', moderation: 'Ujumbe umetumwa ukaguliwe.',
    sendError: 'Ujumbe haukuweza kutumwa. Jaribu tena.',
    photoError: 'Picha haikuweza kuchakatwa. Tafadhali chagua picha nyingine.', wish: 'Andika tamanio',
    release: 'Achia taa ya tamanio', draw: 'Tengeneza fataki', photo: 'Chagua picha',
    note: 'Noti', gift: 'Zawadi',
    activities: {
      retro: 'Soma kumbukumbu', guestbook: 'Kitabu cha wageni', cities: 'Usiku wa manane duniani',
      fortune: 'Gundua bahati yako', wheel: 'Gurudumu la malengo', lantern: 'Taa ya tamanio',
      painter: 'Chora angani', music: 'Kengele za muziki', booth: 'Tengeneza picha ya kumbukumbu',
      boxes: 'Fungua zawadi ya mshangao', toast: 'Inua glasi', globe: 'Chunguza dunia ya matamanio',
      garland: 'Angaza jina', village: 'Angaza kijiji', tree: 'Mti wa picha',
      game: 'Gawa zawadi', frost: 'Fichua ujumbe kwenye barafu',
      fireworks: 'Washa fataki', capsule: 'Jiandikie kwa ajili ya baadaye',
      card: 'Pakua kadi ya salamu', share: 'Shiriki tukio hili'
    }
  }
}

const CATALOG_COPY: Record<string, NewYearCatalogCopy> = {
  fr: {
    searchLabel: 'Rechercher une activité',
    searchPlaceholder: 'Ex. lanterne, musique…',
    filtersLabel: 'Catégories',
    timeZoneSearchLabel: 'Rechercher un fuseau ou une ville',
    timeZoneSearchPlaceholder: 'Ex. Paris, Europe, UTC…',
    noTimeZones: 'Aucun fuseau horaire ne correspond à cette recherche.',
    all: 'Toutes',
    resultCount: count => `${count} activité${count > 1 ? 's' : ''} trouvée${count > 1 ? 's' : ''}`,
    noResults: 'Aucune activité ne correspond à ces filtres.',
    clearFilters: 'Effacer les filtres',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Le feu d’artifice de minuit est déjà passé ; vous pouvez le relancer ici.' : 'À minuit, un feu d’artifice illuminera le site.'
      : passed ? 'Minuit est passé. Les activités restent disponibles ici.' : 'À minuit, le compte à rebours se terminera et les activités resteront disponibles.',
    previewFireworks: 'Prévisualiser le feu d’artifice',
    replayFireworks: 'Relancer le feu d’artifice'
  },
  en: {
    searchLabel: 'Search activities',
    searchPlaceholder: 'Try lantern, music…',
    filtersLabel: 'Categories',
    timeZoneSearchLabel: 'Search time zones or cities',
    timeZoneSearchPlaceholder: 'E.g. Paris, Europe, UTC…',
    noTimeZones: 'No time zones match this search.',
    all: 'All',
    resultCount: count => `${count} ${count === 1 ? 'activity' : 'activities'} found`,
    noResults: 'No activities match these filters.',
    clearFilters: 'Clear filters',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'The midnight fireworks have passed; you can replay them here.' : 'At midnight, fireworks will light up the site.'
      : passed ? 'Midnight has passed. The activities remain available here.' : 'At midnight, the countdown ends and the activities remain available.',
    previewFireworks: 'Preview the fireworks',
    replayFireworks: 'Replay the fireworks'
  },
  es: {
    searchLabel: 'Buscar actividades',
    searchPlaceholder: 'Prueba linterna, música…',
    filtersLabel: 'Categorías',
    timeZoneSearchLabel: 'Buscar zonas horarias o ciudades',
    timeZoneSearchPlaceholder: 'Ej. París, Europa, UTC…',
    noTimeZones: 'No hay zonas horarias que coincidan.',
    all: 'Todas',
    resultCount: count => `${count} ${count === 1 ? 'actividad encontrada' : 'actividades encontradas'}`,
    noResults: 'Ninguna actividad coincide con estos filtros.',
    clearFilters: 'Borrar filtros',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Los fuegos artificiales de medianoche ya pasaron; puedes volver a verlos aquí.' : 'A medianoche, los fuegos artificiales iluminarán el sitio.'
      : passed ? 'Ya pasó la medianoche. Las actividades siguen disponibles aquí.' : 'A medianoche terminará la cuenta atrás y las actividades seguirán disponibles.',
    previewFireworks: 'Previsualizar los fuegos artificiales',
    replayFireworks: 'Volver a lanzar los fuegos artificiales'
  },
  pt: {
    searchLabel: 'Pesquisar atividades',
    searchPlaceholder: 'Experimente lanterna, música…',
    filtersLabel: 'Categorias',
    timeZoneSearchLabel: 'Pesquisar fusos horários ou cidades',
    timeZoneSearchPlaceholder: 'Ex.: Paris, Europa, UTC…',
    noTimeZones: 'Nenhum fuso horário corresponde à pesquisa.',
    all: 'Todas',
    resultCount: count => `${count} ${count === 1 ? 'atividade encontrada' : 'atividades encontradas'}`,
    noResults: 'Nenhuma atividade corresponde a estes filtros.',
    clearFilters: 'Limpar filtros',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Os fogos da meia-noite já passaram; pode vê-los novamente aqui.' : 'À meia-noite, os fogos de artifício iluminarão o site.'
      : passed ? 'A meia-noite já passou. As atividades continuam disponíveis aqui.' : 'À meia-noite, a contagem termina e as atividades continuam disponíveis.',
    previewFireworks: 'Pré-visualizar os fogos',
    replayFireworks: 'Repetir os fogos de artifício'
  },
  de: {
    searchLabel: 'Aktivitäten suchen',
    searchPlaceholder: 'Zum Beispiel Laterne, Musik …',
    filtersLabel: 'Kategorien',
    timeZoneSearchLabel: 'Zeitzonen oder Städte suchen',
    timeZoneSearchPlaceholder: 'Zum Beispiel Paris, Europa, UTC …',
    noTimeZones: 'Keine Zeitzone passt zu dieser Suche.',
    all: 'Alle',
    resultCount: count => `${count} ${count === 1 ? 'Aktivität gefunden' : 'Aktivitäten gefunden'}`,
    noResults: 'Keine Aktivität entspricht diesen Filtern.',
    clearFilters: 'Filter zurücksetzen',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Das Mitternachtsfeuerwerk ist vorbei und kann hier erneut gestartet werden.' : 'Um Mitternacht erhellt ein Feuerwerk die Website.'
      : passed ? 'Mitternacht ist vorbei. Die Aktivitäten bleiben hier verfügbar.' : 'Um Mitternacht endet der Countdown; die Aktivitäten bleiben verfügbar.',
    previewFireworks: 'Feuerwerk ansehen',
    replayFireworks: 'Feuerwerk erneut starten'
  },
  it: {
    searchLabel: 'Cerca attività',
    searchPlaceholder: 'Prova lanterna, musica…',
    filtersLabel: 'Categorie',
    timeZoneSearchLabel: 'Cerca fusi orari o città',
    timeZoneSearchPlaceholder: 'Es. Parigi, Europa, UTC…',
    noTimeZones: 'Nessun fuso orario corrisponde alla ricerca.',
    all: 'Tutte',
    resultCount: count => `${count} ${count === 1 ? 'attività trovata' : 'attività trovate'}`,
    noResults: 'Nessuna attività corrisponde a questi filtri.',
    clearFilters: 'Rimuovi filtri',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'I fuochi di mezzanotte sono già passati; puoi rivederli qui.' : 'A mezzanotte, i fuochi d’artificio illumineranno il sito.'
      : passed ? 'La mezzanotte è passata. Le attività sono ancora disponibili qui.' : 'A mezzanotte il conto alla rovescia finirà e le attività resteranno disponibili.',
    previewFireworks: 'Guarda i fuochi d’artificio',
    replayFireworks: 'Rilancia i fuochi d’artificio'
  },
  nl: {
    searchLabel: 'Activiteiten zoeken',
    searchPlaceholder: 'Probeer lantaarn, muziek…',
    filtersLabel: 'Categorieën',
    timeZoneSearchLabel: 'Zoek tijdzones of steden',
    timeZoneSearchPlaceholder: 'Bijv. Parijs, Europa, UTC…',
    noTimeZones: 'Geen tijdzone komt overeen met deze zoekopdracht.',
    all: 'Alle',
    resultCount: count => `${count} ${count === 1 ? 'activiteit gevonden' : 'activiteiten gevonden'}`,
    noResults: 'Geen activiteiten voldoen aan deze filters.',
    clearFilters: 'Filters wissen',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Het vuurwerk om middernacht is al geweest; je kunt het hier opnieuw afspelen.' : 'Om middernacht verlichten vuurwerk het cadeau.'
      : passed ? 'Middernacht is voorbij. De activiteiten blijven hier beschikbaar.' : 'Om middernacht eindigt het aftellen; de activiteiten blijven beschikbaar.',
    previewFireworks: 'Bekijk het vuurwerk',
    replayFireworks: 'Speel het vuurwerk opnieuw af'
  },
  pl: {
    searchLabel: 'Szukaj aktywności',
    searchPlaceholder: 'Wpisz: latarnia, muzyka…',
    filtersLabel: 'Kategorie',
    timeZoneSearchLabel: 'Szukaj stref czasowych lub miast',
    timeZoneSearchPlaceholder: 'Np. Paryż, Europa, UTC…',
    noTimeZones: 'Brak pasujących stref czasowych.',
    all: 'Wszystkie',
    resultCount: count => `Znaleziono: ${count}`,
    noResults: 'Żadna aktywność nie pasuje do tych filtrów.',
    clearFilters: 'Wyczyść filtry',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Pokaz fajerwerków już się odbył; możesz go tutaj powtórzyć.' : 'O północy fajerwerki rozświetlą stronę.'
      : passed ? 'Północ już minęła. Aktywności nadal są dostępne.' : 'O północy zakończy się odliczanie, a aktywności pozostaną dostępne.',
    previewFireworks: 'Zobacz fajerwerki',
    replayFireworks: 'Powtórz pokaz fajerwerków'
  },
  ru: {
    searchLabel: 'Поиск занятий',
    searchPlaceholder: 'Например: фонарь, музыка…',
    filtersLabel: 'Категории',
    timeZoneSearchLabel: 'Поиск часовых поясов или городов',
    timeZoneSearchPlaceholder: 'Например: Париж, Европа, UTC…',
    noTimeZones: 'Часовые пояса не найдены.',
    all: 'Все',
    resultCount: count => `Найдено: ${count}`,
    noResults: 'Нет занятий, подходящих под эти фильтры.',
    clearFilters: 'Сбросить фильтры',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Полночный фейерверк уже завершился — его можно запустить снова здесь.' : 'В полночь сайт озарит фейерверк.'
      : passed ? 'Полночь уже прошла. Все занятия по-прежнему доступны.' : 'В полночь обратный отсчёт завершится, а занятия останутся доступны.',
    previewFireworks: 'Посмотреть фейерверк',
    replayFireworks: 'Запустить фейерверк снова'
  },
  uk: {
    searchLabel: 'Пошук занять',
    searchPlaceholder: 'Наприклад: ліхтар, музика…',
    filtersLabel: 'Категорії',
    timeZoneSearchLabel: 'Пошук часових поясів або міст',
    timeZoneSearchPlaceholder: 'Наприклад: Париж, Європа, UTC…',
    noTimeZones: 'Часових поясів за запитом не знайдено.',
    all: 'Усі',
    resultCount: count => `Знайдено: ${count}`,
    noResults: 'Немає занять, що відповідають цим фільтрам.',
    clearFilters: 'Очистити фільтри',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Опівнічний феєрверк уже минув — його можна запустити знову тут.' : 'Опівночі сайт осяє феєрверк.'
      : passed ? 'Опівніч уже минула. Усі заняття залишаються доступними.' : 'Опівночі відлік завершиться, а заняття залишаться доступними.',
    previewFireworks: 'Переглянути феєрверк',
    replayFireworks: 'Запустити феєрверк знову'
  },
  tr: {
    searchLabel: 'Etkinlik ara',
    searchPlaceholder: 'Fener, müzik gibi…',
    filtersLabel: 'Kategoriler',
    timeZoneSearchLabel: 'Saat dilimi veya şehir ara',
    timeZoneSearchPlaceholder: 'Örn. Paris, Avrupa, UTC…',
    noTimeZones: 'Aramanızla eşleşen saat dilimi yok.',
    all: 'Tümü',
    resultCount: count => `${count} etkinlik bulundu`,
    noResults: 'Bu filtrelere uygun etkinlik bulunamadı.',
    clearFilters: 'Filtreleri temizle',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Gece yarısı havai fişekleri sona erdi; burada yeniden başlatabilirsiniz.' : 'Gece yarısı havai fişekler siteyi aydınlatacak.'
      : passed ? 'Gece yarısı geçti. Etkinlikler burada kullanılmaya devam ediyor.' : 'Gece yarısı geri sayım sona erecek ve etkinlikler kullanılabilir kalacak.',
    previewFireworks: 'Havai fişekleri ön izle',
    replayFireworks: 'Havai fişekleri yeniden başlat'
  },
  ar: {
    searchLabel: 'ابحث عن الأنشطة',
    searchPlaceholder: 'جرّب: فانوس، موسيقى…',
    filtersLabel: 'الفئات',
    timeZoneSearchLabel: 'ابحث عن منطقة زمنية أو مدينة',
    timeZoneSearchPlaceholder: 'مثال: باريس، أوروبا، UTC…',
    noTimeZones: 'لا توجد مناطق زمنية مطابقة للبحث.',
    all: 'الكل',
    resultCount: count => `الأنشطة: ${count}`,
    noResults: 'لا توجد أنشطة تطابق عوامل التصفية هذه.',
    clearFilters: 'مسح عوامل التصفية',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'انتهت ألعاب منتصف الليل النارية؛ يمكنك تشغيلها مجددًا من هنا.' : 'ستضيء الألعاب النارية الموقع عند منتصف الليل.'
      : passed ? 'مرّ منتصف الليل. ما زالت الأنشطة متاحة هنا.' : 'سينتهي العد التنازلي عند منتصف الليل وستبقى الأنشطة متاحة.',
    previewFireworks: 'معاينة الألعاب النارية',
    replayFireworks: 'إعادة تشغيل الألعاب النارية'
  },
  hi: {
    searchLabel: 'गतिविधियाँ खोजें',
    searchPlaceholder: 'लालटेन, संगीत… आज़माएँ',
    filtersLabel: 'श्रेणियाँ',
    timeZoneSearchLabel: 'समय क्षेत्र या शहर खोजें',
    timeZoneSearchPlaceholder: 'जैसे पेरिस, यूरोप, UTC…',
    noTimeZones: 'इस खोज से कोई समय क्षेत्र मेल नहीं खाता।',
    all: 'सभी',
    resultCount: count => `${count} गतिविधियाँ मिलीं`,
    noResults: 'इन फ़िल्टर से मेल खाती कोई गतिविधि नहीं।',
    clearFilters: 'फ़िल्टर हटाएँ',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'आधी रात की आतिशबाज़ी हो चुकी है; आप इसे यहाँ फिर चला सकते हैं।' : 'आधी रात को आतिशबाज़ी साइट को रोशन करेगी।'
      : passed ? 'आधी रात बीत चुकी है। गतिविधियाँ यहाँ उपलब्ध रहेंगी।' : 'आधी रात को उलटी गिनती समाप्त होगी और गतिविधियाँ उपलब्ध रहेंगी।',
    previewFireworks: 'आतिशबाज़ी देखें',
    replayFireworks: 'आतिशबाज़ी फिर चलाएँ'
  },
  zh: {
    searchLabel: '搜索活动',
    searchPlaceholder: '试试“灯笼”或“音乐”…',
    filtersLabel: '分类',
    timeZoneSearchLabel: '搜索时区或城市',
    timeZoneSearchPlaceholder: '例如：巴黎、欧洲、UTC…',
    noTimeZones: '没有符合搜索条件的时区。',
    all: '全部',
    resultCount: count => `找到 ${count} 项活动`,
    noResults: '没有符合这些筛选条件的活动。',
    clearFilters: '清除筛选',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? '午夜烟花表演已经结束，可在此重新播放。' : '午夜时，烟花将点亮这个网站。'
      : passed ? '午夜已过，活动仍可在此体验。' : '午夜时倒计时将结束，活动仍可继续体验。',
    previewFireworks: '预览烟花',
    replayFireworks: '重新播放烟花'
  },
  ja: {
    searchLabel: 'アクティビティを検索',
    searchPlaceholder: 'ランタン、音楽など…',
    filtersLabel: 'カテゴリ',
    timeZoneSearchLabel: 'タイムゾーンや都市を検索',
    timeZoneSearchPlaceholder: '例：パリ、ヨーロッパ、UTC…',
    noTimeZones: '一致するタイムゾーンがありません。',
    all: 'すべて',
    resultCount: count => `${count} 件のアクティビティ`,
    noResults: '条件に一致するアクティビティはありません。',
    clearFilters: '絞り込みを解除',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? '年越しの花火は終了しました。ここからもう一度楽しめます。' : '午前0時に花火がサイトを彩ります。'
      : passed ? '午前0時を過ぎました。アクティビティは引き続き楽しめます。' : '午前0時にカウントダウンが終了し、アクティビティは引き続き利用できます。',
    previewFireworks: '花火をプレビュー',
    replayFireworks: '花火をもう一度見る'
  },
  ko: {
    searchLabel: '활동 검색',
    searchPlaceholder: '랜턴, 음악 등을 검색해 보세요…',
    filtersLabel: '카테고리',
    timeZoneSearchLabel: '시간대 또는 도시 검색',
    timeZoneSearchPlaceholder: '예: 파리, 유럽, UTC…',
    noTimeZones: '검색과 일치하는 시간대가 없습니다.',
    all: '전체',
    resultCount: count => `활동 ${count}개`,
    noResults: '필터와 일치하는 활동이 없습니다.',
    clearFilters: '필터 지우기',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? '자정 불꽃놀이가 끝났습니다. 여기서 다시 볼 수 있어요.' : '자정에 불꽃놀이가 사이트를 밝힙니다.'
      : passed ? '자정이 지났습니다. 활동은 여기서 계속 이용할 수 있어요.' : '자정에 카운트다운이 끝나며 활동은 계속 이용할 수 있어요.',
    previewFireworks: '불꽃놀이 미리 보기',
    replayFireworks: '불꽃놀이 다시 보기'
  },
  sw: {
    searchLabel: 'Tafuta shughuli',
    searchPlaceholder: 'Jaribu taa, muziki…',
    filtersLabel: 'Makundi',
    timeZoneSearchLabel: 'Tafuta maeneo ya saa au miji',
    timeZoneSearchPlaceholder: 'Mf. Paris, Ulaya, UTC…',
    noTimeZones: 'Hakuna eneo la saa linalolingana na utafutaji.',
    all: 'Yote',
    resultCount: count => `Shughuli ${count} zimepatikana`,
    noResults: 'Hakuna shughuli zinazolingana na vichujio hivi.',
    clearFilters: 'Futa vichujio',
    midnightNotice: (fireworks, passed) => fireworks
      ? passed ? 'Fataki za usiku wa manane zimeisha; unaweza kuzicheza tena hapa.' : 'Usiku wa manane, fataki zitamulika tovuti.'
      : passed ? 'Usiku wa manane umepita. Shughuli bado zinapatikana hapa.' : 'Usiku wa manane, muda wa kuhesabu utaisha na shughuli zitaendelea kupatikana.',
    previewFireworks: 'Tazama fataki',
    replayFireworks: 'Cheza fataki tena'
  }
}

const CATEGORY_FOR: Record<NewYearExtraId, NewYearExtraCategory> = {
  retro: 'memories', guestbook: 'memories', cities: 'games', fortune: 'games', wheel: 'games',
  lantern: 'creations', painter: 'creations', music: 'creations', booth: 'memories', boxes: 'games',
  toast: 'games', globe: 'creations', garland: 'creations', village: 'games', tree: 'memories',
  game: 'games', frost: 'creations', fireworks: 'creations', capsule: 'memories', card: 'memories',
  share: 'memories'
}

const ICON_FOR: Record<NewYearExtraId, string> = {
  retro: 'i-lucide-book-heart', guestbook: 'i-lucide-message-square-text', cities: 'i-lucide-globe',
  fortune: 'i-lucide-clover', wheel: 'i-lucide-dices', lantern: 'i-lucide-lamp',
  painter: 'i-lucide-sparkles', music: 'i-lucide-music-2', booth: 'i-lucide-camera',
  boxes: 'i-lucide-gift', toast: 'i-lucide-glass-water', globe: 'i-lucide-earth',
  garland: 'i-lucide-lightbulb', village: 'i-lucide-house', tree: 'i-lucide-tree-pine',
  game: 'i-lucide-gamepad-2', frost: 'i-lucide-snowflake', fireworks: 'i-lucide-party-popper',
  capsule: 'i-lucide-mail', card: 'i-lucide-image-down', share: 'i-lucide-share-2'
}

const ENABLED_BY: Record<NewYearExtraId, (settings: NewYearSettings, photoCount: number) => boolean> = {
  retro: settings => Boolean(settings.retro.trim()),
  guestbook: settings => settings.guestbook,
  cities: settings => settings.cities,
  fortune: settings => settings.fortune && Boolean(settings.fortunes.trim()),
  wheel: settings => settings.wheelOn && Boolean(settings.wheel.trim()),
  lantern: settings => settings.lantern,
  painter: settings => settings.painter,
  music: settings => settings.music,
  booth: settings => settings.booth,
  boxes: settings => settings.boxes,
  toast: settings => settings.toast,
  globe: settings => settings.globe,
  garland: settings => settings.garland,
  village: settings => settings.village,
  tree: (settings, photoCount) => settings.tree && photoCount > 0,
  game: settings => settings.game,
  frost: settings => settings.frost,
  fireworks: settings => settings.fireworks,
  capsule: settings => settings.capsule,
  card: settings => settings.card,
  share: settings => settings.share
}

export type NewYearExtraActivity = {
  id: NewYearExtraId
  category: NewYearExtraCategory
  icon: string
  label: string
}

export function getNewYearExtrasCopy(language: string): NewYearExtrasCopy {
  const locale = language.toLowerCase().split('-')[0]!
  return {
    ...(COPY[locale] ?? COPY.fr!),
    catalog: CATALOG_COPY[locale] ?? CATALOG_COPY.fr!
  }
}

export function getNewYearExtraActivities(settings: NewYearSettings, photoCount: number, language: string): NewYearExtraActivity[] {
  const copy = getNewYearExtrasCopy(language)
  return newYearExtraIds
    .filter(id => ENABLED_BY[id](settings, photoCount))
    .map(id => ({ id, category: CATEGORY_FOR[id], icon: ICON_FOR[id], label: copy.activities[id] }))
}
