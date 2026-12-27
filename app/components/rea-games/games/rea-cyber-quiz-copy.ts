import { normalizeReaGameLocale, type ReaGameLocale } from './rea-game-copy-data.ts'

export type ReaCyberGameId = 'phishing-detective' | 'password-lab' | 'cipher-breaker'

export interface ReaCyberQuestionCopy {
  prompt: string
  options: [string, string, string]
  explanation: string
}

export type ReaCyberQuestion = Omit<ReaCyberQuestionCopy, 'options'> & {
  options: { label: string, correct: boolean }[]
}

type CyberBank = Record<ReaCyberGameId, ReaCyberQuestionCopy[]>

const banks: Record<ReaGameLocale, CyberBank> = {
  fr: {
    'phishing-detective': [
      { prompt: 'Un message annonce que ton compte sera fermé dans 10 minutes et demande ton mot de passe via un lien. Quel est le meilleur réflexe ?', options: ['Cliquer vite pour éviter la fermeture', 'Ne pas cliquer et vérifier depuis le site officiel', 'Répondre au message avec ton mot de passe'], explanation: 'L’urgence et la demande de secret sont des signaux d’alerte. Ouvre toi-même l’application ou le site officiel.' },
      { prompt: 'Une adresse ressemble à support@banque-securite.example.net. Que vérifies-tu en premier ?', options: ['Le domaine réel après le dernier point', 'La couleur du logo', 'Le nombre de lignes du message'], explanation: 'Un sous-domaine peut imiter une marque. Vérifie le domaine réellement contrôlé et ne te fie pas au logo.' },
      { prompt: 'Un collègue t’envoie une pièce jointe inattendue qui demande d’activer les macros. Que fais-tu ?', options: ['L’activer si le nom du collègue est connu', 'Confirmer la demande par un autre canal', 'La transférer à toute l’équipe'], explanation: 'Un compte peut être usurpé ou compromis. Confirme l’envoi par un canal déjà connu, sans ouvrir le fichier.' },
      { prompt: 'Le cadenas HTTPS suffit-il à prouver qu’un site est légitime ?', options: ['Oui, HTTPS certifie que le site est honnête', 'Non, il chiffre la connexion mais pas la confiance', 'Oui, s’il y a aussi une bannière colorée'], explanation: 'HTTPS protège le transport des données, mais un site d’hameçonnage peut aussi l’utiliser.' }
    ],
    'password-lab': [
      { prompt: 'Quelle stratégie protège le mieux tes comptes ?', options: ['Le même mot de passe long partout', 'Un mot de passe unique par compte, stocké dans un gestionnaire', 'Le prénom suivi de l’année en cours'], explanation: 'Des secrets uniques limitent les dégâts en cas de fuite. Un gestionnaire aide à les retenir.' },
      { prompt: 'Un service propose l’authentification à deux facteurs. Quel choix est préférable ?', options: ['L’activer, idéalement avec une clé ou une application dédiée', 'Désactiver les alertes de connexion', 'Partager les codes de secours avec ses contacts'], explanation: 'Un second facteur réduit le risque lié au vol d’un mot de passe. Garde les codes de secours confidentiels.' },
      { prompt: 'Tu reçois un code de connexion que tu n’as pas demandé. Que fais-tu ?', options: ['Le donner au support qui appelle', 'Ne pas le partager et sécuriser le compte depuis l’application officielle', 'Le publier pour demander conseil'], explanation: 'Les codes de connexion sont des secrets. Un support légitime ne devrait pas te demander de les dicter.' },
      { prompt: 'Après avoir utilisé un ordinateur partagé, quel geste est le plus sûr ?', options: ['Enregistrer le mot de passe pour la prochaine personne', 'Se déconnecter et ne pas enregistrer le secret', 'Laisser l’onglet ouvert'], explanation: 'Déconnecte-toi et refuse l’enregistrement des identifiants sur un appareil partagé.' }
    ],
    'cipher-breaker': [
      { prompt: 'Avec un décalage de César de 3 vers l’arrière, que devient KHOOR ?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Chaque lettre recule de trois rangs : K devient H, H devient E, et ainsi de suite.' },
      { prompt: 'La clé de chiffrement est le décalage. Que faut-il pour déchiffrer un message César ?', options: ['Connaître ou retrouver le décalage utilisé', 'Connaître la couleur du clavier', 'Ajouter toujours trois lettres'], explanation: 'La clé indique la transformation. César est pédagogique, mais trop faible pour protéger des données réelles.' },
      { prompt: 'Quel est le principal défaut du chiffrement César ?', options: ['Il est trop facile à casser par essai ou analyse', 'Il ne fonctionne qu’avec des nombres pairs', 'Il efface les fichiers après lecture'], explanation: 'Il n’a que 25 décalages possibles. Les systèmes modernes utilisent des algorithmes robustes et des clés complexes.' },
      { prompt: 'Tu reçois un message chiffré. Quel est un bon principe de sécurité ?', options: ['Utiliser des méthodes reconnues et protéger la clé', 'Inventer un chiffrement maison pour la banque', 'Envoyer la clé dans le même message en clair'], explanation: 'La cryptographie réelle s’appuie sur des méthodes analysées publiquement et une gestion prudente des clés.' }
    ]
  },
  en: {
    'phishing-detective': [
      { prompt: 'A message says your account will close in 10 minutes and asks for your password through a link. What should you do?', options: ['Click quickly to prevent closure', 'Do not click; check through the official site', 'Reply with your password'], explanation: 'Urgency and requests for secrets are warning signs. Open the official app or site yourself.' },
      { prompt: 'An address looks like support@bank-security.example.net. What should you check first?', options: ['The actual registered domain', 'The logo color', 'The number of message lines'], explanation: 'A subdomain can imitate a brand. Check who controls the real domain; do not trust the logo.' },
      { prompt: 'A colleague sends an unexpected attachment asking you to enable macros. What do you do?', options: ['Enable them if you recognize the name', 'Confirm through another known channel', 'Forward it to the whole team'], explanation: 'An account can be spoofed or compromised. Confirm through a known channel without opening the file.' },
      { prompt: 'Does the HTTPS padlock prove that a site is legitimate?', options: ['Yes, HTTPS certifies the site is honest', 'No, it encrypts the connection but does not establish trust', 'Yes, if there is also a colorful banner'], explanation: 'HTTPS protects data in transit, but phishing sites can use it too.' }
    ],
    'password-lab': [
      { prompt: 'Which strategy best protects your accounts?', options: ['Use the same long password everywhere', 'Use a unique password per account in a manager', 'Use a first name followed by this year'], explanation: 'Unique secrets limit damage from a breach. A password manager helps you remember them.' },
      { prompt: 'A service offers two-factor authentication. Which choice is best?', options: ['Enable it, ideally with a key or authenticator app', 'Turn off sign-in alerts', 'Share backup codes with your contacts'], explanation: 'A second factor reduces the risk from stolen passwords. Keep backup codes private.' },
      { prompt: 'You receive a sign-in code you did not request. What should you do?', options: ['Give it to support if they call', 'Do not share it; secure your account in the official app', 'Post it online to ask for advice'], explanation: 'Sign-in codes are secrets. Legitimate support should not ask you to read them aloud.' },
      { prompt: 'What is safest after using a shared computer?', options: ['Save your password for the next person', 'Sign out and do not save the password', 'Leave the tab open'], explanation: 'Sign out and refuse to save credentials on a shared device.' }
    ],
    'cipher-breaker': [
      { prompt: 'With a Caesar shift of 3 backward, what does KHOOR become?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Move each letter back three places: K becomes H, H becomes E, and so on.' },
      { prompt: 'The Caesar key is the shift. What do you need to decrypt a message?', options: ['Know or discover the shift used', 'Know the keyboard color', 'Always add three letters'], explanation: 'The key tells you the transformation. Caesar is educational, but too weak for real data.' },
      { prompt: 'What is the main weakness of the Caesar cipher?', options: ['It is easy to break by trying shifts or analysis', 'It only works with even numbers', 'It deletes files after reading'], explanation: 'It has only 25 possible shifts. Modern systems use robust algorithms and much stronger keys.' },
      { prompt: 'You receive an encrypted message. Which is a good security principle?', options: ['Use recognized methods and protect the key', 'Invent your own encryption for banking', 'Send the key in the same message as plain text'], explanation: 'Real cryptography relies on publicly reviewed methods and careful key handling.' }
    ]
  },
  es: {
    'phishing-detective': [
      { prompt: 'Un mensaje dice que tu cuenta se cerrará en 10 minutos y pide tu contraseña mediante un enlace. ¿Qué haces?', options: ['Hacer clic rápido para evitar el cierre', 'No hacer clic y comprobarlo en el sitio oficial', 'Responder con tu contraseña'], explanation: 'La urgencia y las peticiones de secretos son señales de alerta. Abre tú mismo la aplicación o web oficial.' },
      { prompt: 'Una dirección parece support@bank-security.example.net. ¿Qué compruebas primero?', options: ['El dominio real registrado', 'El color del logotipo', 'El número de líneas del mensaje'], explanation: 'Un subdominio puede imitar una marca. Comprueba quién controla el dominio real, no te fíes del logotipo.' },
      { prompt: 'Un compañero te envía un adjunto inesperado que pide activar macros. ¿Qué haces?', options: ['Activarlas si reconoces el nombre', 'Confirmarlo por otro canal conocido', 'Reenviarlo a todo el equipo'], explanation: 'Una cuenta puede estar suplantada o comprometida. Confírmalo por un canal conocido sin abrir el archivo.' },
      { prompt: '¿El candado HTTPS demuestra que un sitio es legítimo?', options: ['Sí, HTTPS certifica que el sitio es honesto', 'No, cifra la conexión, pero no demuestra confianza', 'Sí, si también hay un banner de colores'], explanation: 'HTTPS protege los datos durante el envío, pero los sitios de phishing también pueden usarlo.' }
    ],
    'password-lab': [
      { prompt: '¿Qué estrategia protege mejor tus cuentas?', options: ['Usar la misma contraseña larga en todas partes', 'Una contraseña única por cuenta, guardada en un gestor', 'Usar un nombre seguido del año actual'], explanation: 'Las claves únicas limitan los daños de una filtración. Un gestor ayuda a recordarlas.' },
      { prompt: 'Un servicio ofrece autenticación de dos factores. ¿Qué opción es mejor?', options: ['Activarla, idealmente con una llave o aplicación', 'Desactivar las alertas de inicio de sesión', 'Compartir los códigos de respaldo'], explanation: 'Un segundo factor reduce el riesgo de robo de contraseña. Mantén privados los códigos de respaldo.' },
      { prompt: 'Recibes un código de acceso que no pediste. ¿Qué haces?', options: ['Dárselo al soporte si te llama', 'No compartirlo y proteger la cuenta desde la app oficial', 'Publicarlo para pedir consejo'], explanation: 'Los códigos de acceso son secretos. El soporte legítimo no debería pedirte que los dictes.' },
      { prompt: '¿Qué es más seguro después de usar un ordenador compartido?', options: ['Guardar la contraseña para la siguiente persona', 'Cerrar sesión y no guardar la contraseña', 'Dejar la pestaña abierta'], explanation: 'Cierra sesión y no guardes tus credenciales en un dispositivo compartido.' }
    ],
    'cipher-breaker': [
      { prompt: 'Con un César de 3 posiciones hacia atrás, ¿qué significa KHOOR?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Retrocede cada letra tres lugares: K pasa a H, H a E, y así sucesivamente.' },
      { prompt: 'La clave César es el desplazamiento. ¿Qué necesitas para descifrar el mensaje?', options: ['Conocer o encontrar el desplazamiento', 'Saber el color del teclado', 'Añadir siempre tres letras'], explanation: 'La clave indica la transformación. César es didáctico, pero demasiado débil para datos reales.' },
      { prompt: '¿Cuál es el principal defecto del cifrado César?', options: ['Es fácil de romper probando o analizando', 'Solo funciona con números pares', 'Borra archivos al leerlos'], explanation: 'Solo tiene 25 desplazamientos posibles. Los sistemas modernos usan algoritmos robustos y claves complejas.' },
      { prompt: 'Recibes un mensaje cifrado. ¿Qué principio de seguridad es bueno?', options: ['Usar métodos reconocidos y proteger la clave', 'Inventar un cifrado propio para el banco', 'Enviar la clave en claro junto al mensaje'], explanation: 'La criptografía real usa métodos revisados públicamente y una gestión cuidadosa de las claves.' }
    ]
  },
  pt: {
    'phishing-detective': [
      { prompt: 'Uma mensagem diz que a tua conta será encerrada em 10 minutos e pede a palavra-passe por um link. O que fazes?', options: ['Clicar depressa para evitar o encerramento', 'Não clicar e confirmar no site oficial', 'Responder com a tua palavra-passe'], explanation: 'A urgência e os pedidos de segredos são sinais de alerta. Abre tu a aplicação ou o site oficial.' },
      { prompt: 'Um endereço parece support@bank-security.example.net. O que verificas primeiro?', options: ['O domínio real registado', 'A cor do logótipo', 'O número de linhas da mensagem'], explanation: 'Um subdomínio pode imitar uma marca. Verifica quem controla o domínio real; não confies no logótipo.' },
      { prompt: 'Um colega envia um anexo inesperado que pede para ativar macros. O que fazes?', options: ['Ativá-las se reconheceres o nome', 'Confirmar por outro canal conhecido', 'Reencaminhar para toda a equipa'], explanation: 'Uma conta pode ter sido usurpada ou comprometida. Confirma por um canal conhecido sem abrir o ficheiro.' },
      { prompt: 'O cadeado HTTPS prova que um site é legítimo?', options: ['Sim, o HTTPS certifica que o site é honesto', 'Não, cifra a ligação, mas não confirma a confiança', 'Sim, se também houver um banner colorido'], explanation: 'O HTTPS protege os dados em trânsito, mas sites de phishing também o podem usar.' }
    ],
    'password-lab': [
      { prompt: 'Que estratégia protege melhor as tuas contas?', options: ['Usar a mesma palavra-passe longa em todo o lado', 'Uma palavra-passe única por conta, guardada num gestor', 'Usar um nome seguido do ano atual'], explanation: 'Segredos únicos limitam os danos de uma fuga. Um gestor ajuda a lembrar-se deles.' },
      { prompt: 'Um serviço oferece autenticação de dois fatores. Qual é a melhor opção?', options: ['Ativá-la, idealmente com uma chave ou aplicação', 'Desativar alertas de início de sessão', 'Partilhar códigos de recuperação'], explanation: 'Um segundo fator reduz o risco de roubo da palavra-passe. Mantém os códigos de recuperação privados.' },
      { prompt: 'Recebes um código de acesso que não pediste. O que fazes?', options: ['Dá-lo ao suporte se te ligar', 'Não o partilhar e proteger a conta na aplicação oficial', 'Publicá-lo para pedir conselho'], explanation: 'Os códigos de acesso são secretos. O suporte legítimo não deve pedir que os reveles.' },
      { prompt: 'Qual é a atitude mais segura após usar um computador partilhado?', options: ['Guardar a palavra-passe para a próxima pessoa', 'Terminar sessão e não guardar a palavra-passe', 'Deixar o separador aberto'], explanation: 'Termina a sessão e não guardes credenciais num dispositivo partilhado.' }
    ],
    'cipher-breaker': [
      { prompt: 'Com uma cifra de César de 3 posições para trás, o que significa KHOOR?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Recua cada letra três posições: K passa a H, H a E, e assim por diante.' },
      { prompt: 'A chave César é o deslocamento. O que precisas para decifrar a mensagem?', options: ['Saber ou descobrir o deslocamento usado', 'Saber a cor do teclado', 'Adicionar sempre três letras'], explanation: 'A chave indica a transformação. César é didático, mas demasiado fraco para dados reais.' },
      { prompt: 'Qual é o principal defeito da cifra de César?', options: ['É fácil de quebrar por tentativa ou análise', 'Só funciona com números pares', 'Apaga ficheiros depois da leitura'], explanation: 'Tem apenas 25 deslocamentos possíveis. Sistemas modernos usam algoritmos robustos e chaves complexas.' },
      { prompt: 'Recebes uma mensagem cifrada. Qual é um bom princípio de segurança?', options: ['Usar métodos reconhecidos e proteger a chave', 'Inventar uma cifra própria para o banco', 'Enviar a chave em texto simples na mesma mensagem'], explanation: 'A criptografia real usa métodos analisados publicamente e uma gestão cuidadosa das chaves.' }
    ]
  },
  de: {
    'phishing-detective': [
      { prompt: 'Eine Nachricht droht, dein Konto in 10 Minuten zu schließen, und fordert dein Passwort per Link. Was tust du?', options: ['Schnell klicken, um die Schließung zu verhindern', 'Nicht klicken und auf der offiziellen Website prüfen', 'Mit deinem Passwort antworten'], explanation: 'Zeitdruck und geheime Daten sind Warnsignale. Öffne die offizielle App oder Website selbst.' },
      { prompt: 'Eine Adresse sieht aus wie support@bank-security.example.net. Was prüfst du zuerst?', options: ['Die tatsächliche registrierte Domain', 'Die Farbe des Logos', 'Die Anzahl der Textzeilen'], explanation: 'Eine Subdomain kann eine Marke nachahmen. Prüfe, wer die echte Domain kontrolliert, nicht das Logo.' },
      { prompt: 'Ein Kollege sendet unerwartet einen Anhang, der Makros aktivieren will. Was tust du?', options: ['Aktivieren, wenn du den Namen kennst', 'Über einen bekannten anderen Kanal nachfragen', 'An das ganze Team weiterleiten'], explanation: 'Ein Konto kann gefälscht oder kompromittiert sein. Bestätige es über einen bekannten Kanal, ohne die Datei zu öffnen.' },
      { prompt: 'Beweist das HTTPS-Schloss, dass eine Website seriös ist?', options: ['Ja, HTTPS bestätigt die Ehrlichkeit der Website', 'Nein, es verschlüsselt die Verbindung, schafft aber kein Vertrauen', 'Ja, wenn es auch ein buntes Banner gibt'], explanation: 'HTTPS schützt Daten während der Übertragung, aber auch Phishing-Seiten können es nutzen.' }
    ],
    'password-lab': [
      { prompt: 'Welche Strategie schützt deine Konten am besten?', options: ['Überall dasselbe lange Passwort verwenden', 'Ein eigenes Passwort pro Konto im Passwortmanager', 'Vorname gefolgt vom aktuellen Jahr'], explanation: 'Einmalige Passwörter begrenzen den Schaden bei Datenlecks. Ein Manager hilft beim Merken.' },
      { prompt: 'Ein Dienst bietet Zwei-Faktor-Authentifizierung. Was ist am besten?', options: ['Aktivieren, am besten mit Schlüssel oder App', 'Anmeldewarnungen deaktivieren', 'Wiederherstellungscodes teilen'], explanation: 'Ein zweiter Faktor schützt vor gestohlenen Passwörtern. Halte Wiederherstellungscodes geheim.' },
      { prompt: 'Du erhältst einen unerwarteten Anmeldecode. Was tust du?', options: ['Ihn dem anrufenden Support geben', 'Nicht teilen und das Konto in der offiziellen App sichern', 'Ihn online veröffentlichen'], explanation: 'Anmeldecodes sind geheim. Seriöser Support sollte dich nicht danach fragen.' },
      { prompt: 'Was ist nach der Nutzung eines gemeinsam verwendeten Computers am sichersten?', options: ['Das Passwort für die nächste Person speichern', 'Abmelden und das Passwort nicht speichern', 'Den Tab geöffnet lassen'], explanation: 'Melde dich ab und speichere Zugangsdaten nicht auf gemeinsam genutzten Geräten.' }
    ],
    'cipher-breaker': [
      { prompt: 'Was wird KHOOR bei einer Caesar-Verschiebung um 3 zurück?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Jeder Buchstabe rückt drei Stellen zurück: K wird H, H wird E und so weiter.' },
      { prompt: 'Der Caesar-Schlüssel ist die Verschiebung. Was brauchst du zum Entschlüsseln?', options: ['Die verwendete Verschiebung kennen oder finden', 'Die Tastaturfarbe kennen', 'Immer drei Buchstaben hinzufügen'], explanation: 'Der Schlüssel gibt die Umwandlung an. Caesar ist lehrreich, aber für echte Daten zu schwach.' },
      { prompt: 'Was ist die größte Schwäche der Caesar-Verschlüsselung?', options: ['Sie lässt sich leicht durch Ausprobieren oder Analyse knacken', 'Sie funktioniert nur mit geraden Zahlen', 'Sie löscht Dateien nach dem Lesen'], explanation: 'Es gibt nur 25 Verschiebungen. Moderne Systeme nutzen starke Algorithmen und komplexere Schlüssel.' },
      { prompt: 'Du erhältst eine verschlüsselte Nachricht. Was ist ein gutes Sicherheitsprinzip?', options: ['Anerkannte Verfahren nutzen und den Schlüssel schützen', 'Eine eigene Verschlüsselung für die Bank erfinden', 'Den Schlüssel im Klartext mitsenden'], explanation: 'Echte Kryptografie nutzt öffentlich geprüfte Verfahren und einen sorgfältigen Umgang mit Schlüsseln.' }
    ]
  },
  it: {
    'phishing-detective': [
      { prompt: 'Un messaggio dice che il tuo account verrà chiuso tra 10 minuti e chiede la password tramite un link. Che fai?', options: ['Cliccare subito per evitare la chiusura', 'Non cliccare e verificare dal sito ufficiale', 'Rispondere con la password'], explanation: 'Urgenza e richieste di segreti sono segnali d’allarme. Apri tu l’app o il sito ufficiale.' },
      { prompt: 'Un indirizzo assomiglia a support@bank-security.example.net. Cosa controlli per primo?', options: ['Il dominio registrato effettivo', 'Il colore del logo', 'Il numero di righe del messaggio'], explanation: 'Un sottodominio può imitare un marchio. Verifica chi controlla il dominio reale, non fidarti del logo.' },
      { prompt: 'Un collega invia un allegato inatteso che chiede di attivare le macro. Che fai?', options: ['Attivarle se riconosci il nome', 'Confermare tramite un altro canale noto', 'Inoltrarlo a tutto il gruppo'], explanation: 'Un account può essere contraffatto o compromesso. Conferma tramite un canale noto senza aprire il file.' },
      { prompt: 'Il lucchetto HTTPS prova che un sito è legittimo?', options: ['Sì, HTTPS certifica che il sito è onesto', 'No, cifra la connessione ma non garantisce fiducia', 'Sì, se c’è anche un banner colorato'], explanation: 'HTTPS protegge i dati durante il trasferimento, ma anche i siti di phishing possono usarlo.' }
    ],
    'password-lab': [
      { prompt: 'Quale strategia protegge meglio i tuoi account?', options: ['Usare la stessa password lunga ovunque', 'Una password unica per account in un gestore', 'Usare un nome seguito dall’anno corrente'], explanation: 'Segreti unici limitano i danni di una fuga. Un gestore aiuta a ricordarli.' },
      { prompt: 'Un servizio offre l’autenticazione a due fattori. Qual è la scelta migliore?', options: ['Attivarla, preferibilmente con chiave o app', 'Disattivare gli avvisi di accesso', 'Condividere i codici di recupero'], explanation: 'Un secondo fattore riduce il rischio di password rubate. Tieni privati i codici di recupero.' },
      { prompt: 'Ricevi un codice di accesso che non hai richiesto. Che fai?', options: ['Comunicarlo al supporto se ti chiama', 'Non condividerlo e proteggere l’account dall’app ufficiale', 'Pubblicarlo per chiedere consiglio'], explanation: 'I codici di accesso sono segreti. Un supporto legittimo non dovrebbe chiederteli.' },
      { prompt: 'Cosa è più sicuro dopo aver usato un computer condiviso?', options: ['Salvare la password per la prossima persona', 'Uscire dall’account e non salvare la password', 'Lasciare la scheda aperta'], explanation: 'Esci e non salvare le credenziali su un dispositivo condiviso.' }
    ],
    'cipher-breaker': [
      { prompt: 'Con uno spostamento di Cesare indietro di 3, cosa diventa KHOOR?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Ogni lettera arretra di tre posizioni: K diventa H, H diventa E e così via.' },
      { prompt: 'La chiave di Cesare è lo spostamento. Cosa serve per decifrare?', options: ['Conoscere o trovare lo spostamento usato', 'Conoscere il colore della tastiera', 'Aggiungere sempre tre lettere'], explanation: 'La chiave indica la trasformazione. Cesare è didattico, ma troppo debole per dati reali.' },
      { prompt: 'Qual è il difetto principale del cifrario di Cesare?', options: ['È facile da violare con tentativi o analisi', 'Funziona solo con numeri pari', 'Cancella i file dopo la lettura'], explanation: 'Ha solo 25 spostamenti possibili. I sistemi moderni usano algoritmi robusti e chiavi complesse.' },
      { prompt: 'Ricevi un messaggio cifrato. Qual è un buon principio di sicurezza?', options: ['Usare metodi riconosciuti e proteggere la chiave', 'Inventare un cifrario casalingo per la banca', 'Inviare la chiave in chiaro nello stesso messaggio'], explanation: 'La crittografia reale usa metodi esaminati pubblicamente e una gestione prudente delle chiavi.' }
    ]
  },
  nl: {
    'phishing-detective': [
      { prompt: 'Een bericht zegt dat je account over 10 minuten sluit en vraagt je wachtwoord via een link. Wat doe je?', options: ['Snel klikken om sluiting te voorkomen', 'Niet klikken en dit via de officiële site controleren', 'Antwoorden met je wachtwoord'], explanation: 'Tijdsdruk en verzoeken om geheimen zijn alarmsignalen. Open zelf de officiële app of site.' },
      { prompt: 'Een adres lijkt op support@bank-security.example.net. Wat controleer je eerst?', options: ['Het echte geregistreerde domein', 'De kleur van het logo', 'Het aantal regels in het bericht'], explanation: 'Een subdomein kan een merk nadoen. Controleer wie het echte domein beheert, niet het logo.' },
      { prompt: 'Een collega stuurt onverwacht een bijlage die vraagt macro’s in te schakelen. Wat doe je?', options: ['Inschakelen als je de naam herkent', 'Via een ander bekend kanaal navragen', 'Doorsturen naar het hele team'], explanation: 'Een account kan zijn vervalst of gehackt. Bevestig via een bekend kanaal zonder het bestand te openen.' },
      { prompt: 'Bewijst het HTTPS-slotje dat een website betrouwbaar is?', options: ['Ja, HTTPS bewijst dat de site eerlijk is', 'Nee, het versleutelt de verbinding maar bewijst geen vertrouwen', 'Ja, als er ook een kleurrijke banner staat'], explanation: 'HTTPS beschermt gegevens onderweg, maar phishingwebsites kunnen het ook gebruiken.' }
    ],
    'password-lab': [
      { prompt: 'Welke strategie beschermt je accounts het best?', options: ['Overal hetzelfde lange wachtwoord gebruiken', 'Een uniek wachtwoord per account in een wachtwoordmanager', 'Een voornaam met het huidige jaar gebruiken'], explanation: 'Unieke geheimen beperken schade bij een lek. Een manager helpt ze te onthouden.' },
      { prompt: 'Een dienst biedt tweestapsverificatie. Wat is de beste keuze?', options: ['Inschakelen, liefst met een sleutel of app', 'Inlogmeldingen uitschakelen', 'Herstelcodes delen'], explanation: 'Een tweede factor beperkt het risico van gestolen wachtwoorden. Houd herstelcodes geheim.' },
      { prompt: 'Je krijgt een inlogcode die je niet hebt aangevraagd. Wat doe je?', options: ['Aan de supportmedewerker geven als die belt', 'Niet delen en je account beveiligen via de officiële app', 'Online plaatsen om advies te vragen'], explanation: 'Inlogcodes zijn geheim. Echte support hoort er niet om te vragen.' },
      { prompt: 'Wat is het veiligst na gebruik van een gedeelde computer?', options: ['Je wachtwoord opslaan voor de volgende persoon', 'Uitloggen en het wachtwoord niet opslaan', 'Het tabblad open laten'], explanation: 'Log uit en sla geen inloggegevens op een gedeeld apparaat op.' }
    ],
    'cipher-breaker': [
      { prompt: 'Wat wordt KHOOR met een Caesarverschuiving van 3 terug?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Schuif elke letter drie plaatsen terug: K wordt H, H wordt E, enzovoort.' },
      { prompt: 'De Caesar-sleutel is de verschuiving. Wat heb je nodig om te ontcijferen?', options: ['De gebruikte verschuiving kennen of vinden', 'De kleur van het toetsenbord kennen', 'Altijd drie letters toevoegen'], explanation: 'De sleutel bepaalt de omzetting. Caesar is leerzaam, maar te zwak voor echte gegevens.' },
      { prompt: 'Wat is het grootste nadeel van de Caesarversleuteling?', options: ['Ze is makkelijk te kraken door te proberen of te analyseren', 'Ze werkt alleen met even getallen', 'Ze wist bestanden na het lezen'], explanation: 'Er zijn maar 25 verschuivingen. Moderne systemen gebruiken sterke algoritmen en complexere sleutels.' },
      { prompt: 'Je ontvangt een versleuteld bericht. Wat is een goed beveiligingsprincipe?', options: ['Bekende methoden gebruiken en de sleutel beschermen', 'Zelf een versleuteling voor de bank verzinnen', 'De sleutel leesbaar meesturen'], explanation: 'Echte cryptografie gebruikt openbaar getoetste methoden en zorgvuldig sleutelbeheer.' }
    ]
  },
  pl: {
    'phishing-detective': [
      { prompt: 'Wiadomość grozi zamknięciem konta za 10 minut i prosi o hasło przez link. Co robisz?', options: ['Szybko klikasz, by uniknąć zamknięcia', 'Nie klikasz i sprawdzasz na oficjalnej stronie', 'Odpisujesz swoim hasłem'], explanation: 'Pośpiech i prośba o sekret to sygnały ostrzegawcze. Samodzielnie otwórz oficjalną aplikację lub stronę.' },
      { prompt: 'Adres przypomina support@bank-security.example.net. Co sprawdzasz najpierw?', options: ['Rzeczywistą zarejestrowaną domenę', 'Kolor logo', 'Liczbę wierszy wiadomości'], explanation: 'Subdomena może podszywać się pod markę. Sprawdź, kto kontroluje właściwą domenę, a nie logo.' },
      { prompt: 'Współpracownik wysyła nieoczekiwany załącznik proszący o włączenie makr. Co robisz?', options: ['Włączasz je, jeśli rozpoznajesz nazwę', 'Potwierdzasz innym znanym kanałem', 'Przekazujesz całemu zespołowi'], explanation: 'Konto może być przejęte lub podszyte. Potwierdź znanym kanałem i nie otwieraj pliku.' },
      { prompt: 'Czy kłódka HTTPS dowodzi, że witryna jest wiarygodna?', options: ['Tak, HTTPS potwierdza uczciwość strony', 'Nie, szyfruje połączenie, ale nie gwarantuje zaufania', 'Tak, jeśli jest też kolorowy baner'], explanation: 'HTTPS chroni przesyłane dane, ale strony phishingowe również mogą go używać.' }
    ],
    'password-lab': [
      { prompt: 'Która strategia najlepiej chroni twoje konta?', options: ['To samo długie hasło wszędzie', 'Unikalne hasło do każdego konta w menedżerze', 'Imię i bieżący rok'], explanation: 'Unikalne hasła ograniczają skutki wycieku. Menedżer pomaga je zapamiętać.' },
      { prompt: 'Usługa oferuje uwierzytelnianie dwuskładnikowe. Co wybrać?', options: ['Włączyć, najlepiej z kluczem lub aplikacją', 'Wyłączyć alerty logowania', 'Udostępnić kody zapasowe'], explanation: 'Drugi składnik ogranicza ryzyko kradzieży hasła. Zachowaj kody zapasowe w tajemnicy.' },
      { prompt: 'Otrzymujesz kod logowania, o który nie proszono. Co robisz?', options: ['Podajesz go dzwoniącemu wsparciu', 'Nie udostępniasz go i zabezpieczasz konto w oficjalnej aplikacji', 'Publikujesz go, by zapytać o radę'], explanation: 'Kody logowania są tajne. Prawdziwe wsparcie nie powinno prosić o ich podanie.' },
      { prompt: 'Co jest najbezpieczniejsze po użyciu współdzielonego komputera?', options: ['Zapisać hasło dla następnej osoby', 'Wylogować się i nie zapisywać hasła', 'Pozostawić otwartą kartę'], explanation: 'Wyloguj się i nie zapisuj danych logowania na współdzielonym urządzeniu.' }
    ],
    'cipher-breaker': [
      { prompt: 'Co oznacza KHOOR przy szyfrze Cezara z przesunięciem o 3 wstecz?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Przesuń każdą literę o trzy miejsca wstecz: K zmienia się w H, H w E itd.' },
      { prompt: 'Kluczem Cezara jest przesunięcie. Co jest potrzebne do odszyfrowania?', options: ['Znać lub ustalić użyte przesunięcie', 'Znać kolor klawiatury', 'Zawsze dodać trzy litery'], explanation: 'Klucz określa przekształcenie. Cezar uczy podstaw, ale nie chroni prawdziwych danych.' },
      { prompt: 'Jaka jest główna wada szyfru Cezara?', options: ['Łatwo go złamać próbami lub analizą', 'Działa tylko z liczbami parzystymi', 'Usuwa pliki po odczytaniu'], explanation: 'Ma tylko 25 przesunięć. Nowoczesne systemy używają silnych algorytmów i złożonych kluczy.' },
      { prompt: 'Otrzymujesz zaszyfrowaną wiadomość. Jaka zasada jest dobra?', options: ['Używać uznanych metod i chronić klucz', 'Wymyślić własny szyfr dla banku', 'Wysłać klucz jawnym tekstem w tej samej wiadomości'], explanation: 'Kryptografia opiera się na publicznie sprawdzonych metodach i ostrożnym zarządzaniu kluczami.' }
    ]
  },
  ru: {
    'phishing-detective': [
      { prompt: 'В сообщении говорится, что аккаунт закроют через 10 минут, и просят пароль по ссылке. Что делать?', options: ['Быстро нажать, чтобы избежать блокировки', 'Не переходить по ссылке и проверить на официальном сайте', 'Ответить своим паролем'], explanation: 'Спешка и просьба о секрете — тревожные признаки. Самостоятельно открой официальный сайт или приложение.' },
      { prompt: 'Адрес похож на support@bank-security.example.net. Что проверить сначала?', options: ['Настоящий зарегистрированный домен', 'Цвет логотипа', 'Число строк в сообщении'], explanation: 'Поддомен может имитировать бренд. Проверь, кто владеет настоящим доменом, а не логотип.' },
      { prompt: 'Коллега прислал неожиданное вложение с просьбой включить макросы. Что делать?', options: ['Включить, если имя знакомо', 'Подтвердить запрос по другому известному каналу', 'Переслать всей команде'], explanation: 'Аккаунт могли подделать или взломать. Подтверди отправку известным способом, не открывая файл.' },
      { prompt: 'Доказывает ли значок HTTPS, что сайт настоящий?', options: ['Да, HTTPS подтверждает честность сайта', 'Нет, он шифрует соединение, но не подтверждает доверие', 'Да, если есть ещё цветной баннер'], explanation: 'HTTPS защищает данные при передаче, но его могут использовать и фишинговые сайты.' }
    ],
    'password-lab': [
      { prompt: 'Какая стратегия лучше всего защищает аккаунты?', options: ['Один длинный пароль для всех сайтов', 'Уникальный пароль для каждого аккаунта в менеджере', 'Имя и текущий год'], explanation: 'Уникальные пароли уменьшают ущерб от утечки. Менеджер помогает их запоминать.' },
      { prompt: 'Сервис предлагает двухфакторную аутентификацию. Что выбрать?', options: ['Включить, лучше с ключом или приложением', 'Отключить уведомления о входе', 'Передать резервные коды знакомым'], explanation: 'Второй фактор снижает риск кражи пароля. Храни резервные коды в секрете.' },
      { prompt: 'Ты получил код входа, который не запрашивал. Что делать?', options: ['Назвать его позвонившей поддержке', 'Не сообщать его и защитить аккаунт в официальном приложении', 'Опубликовать его, чтобы спросить совет'], explanation: 'Коды входа — секрет. Настоящая поддержка не должна просить продиктовать их.' },
      { prompt: 'Как безопаснее поступить после работы на общем компьютере?', options: ['Сохранить пароль для следующего пользователя', 'Выйти и не сохранять пароль', 'Оставить вкладку открытой'], explanation: 'Выйди из аккаунта и не сохраняй данные на общем устройстве.' }
    ],
    'cipher-breaker': [
      { prompt: 'Что получится из KHOOR при сдвиге Цезаря на 3 буквы назад?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Сдвинь каждую букву на три позиции назад: K станет H, H станет E и так далее.' },
      { prompt: 'Ключ Цезаря — это сдвиг. Что нужно для расшифровки?', options: ['Знать или определить использованный сдвиг', 'Знать цвет клавиатуры', 'Всегда прибавлять три буквы'], explanation: 'Ключ задаёт преобразование. Шифр Цезаря учебный, но слишком слаб для защиты данных.' },
      { prompt: 'В чём главный недостаток шифра Цезаря?', options: ['Его легко взломать перебором или анализом', 'Он работает только с чётными числами', 'Он удаляет файлы после чтения'], explanation: 'Возможны всего 25 сдвигов. Современные системы используют стойкие алгоритмы и сложные ключи.' },
      { prompt: 'Ты получил зашифрованное сообщение. Какой принцип безопасности верен?', options: ['Использовать проверенные методы и защищать ключ', 'Придумать свой шифр для банка', 'Отправить ключ открытым текстом в том же сообщении'], explanation: 'Криптография использует публично проверенные методы и бережное управление ключами.' }
    ]
  },
  uk: {
    'phishing-detective': [
      { prompt: 'У повідомленні кажуть, що акаунт закриють за 10 хвилин, і просять пароль за посиланням. Що робити?', options: ['Швидко натиснути, щоб уникнути закриття', 'Не переходити й перевірити на офіційному сайті', 'Відповісти своїм паролем'], explanation: 'Поспіх і запит секретів — тривожні ознаки. Самостійно відкрий офіційний сайт або застосунок.' },
      { prompt: 'Адреса схожа на support@bank-security.example.net. Що перевірити спочатку?', options: ['Справжній зареєстрований домен', 'Колір логотипа', 'Кількість рядків у повідомленні'], explanation: 'Піддомен може імітувати бренд. Перевір, кому належить справжній домен, а не логотип.' },
      { prompt: 'Колега надіслав неочікуване вкладення з проханням увімкнути макроси. Що робити?', options: ['Увімкнути, якщо ім’я знайоме', 'Підтвердити запит іншим відомим каналом', 'Переслати всій команді'], explanation: 'Акаунт могли підробити або зламати. Підтверди відправлення відомим способом, не відкриваючи файл.' },
      { prompt: 'Чи доводить значок HTTPS, що сайт справжній?', options: ['Так, HTTPS підтверджує чесність сайту', 'Ні, він шифрує з’єднання, але не гарантує довіру', 'Так, якщо є ще кольоровий банер'], explanation: 'HTTPS захищає дані під час передавання, але його можуть використовувати й фішингові сайти.' }
    ],
    'password-lab': [
      { prompt: 'Яка стратегія найкраще захищає облікові записи?', options: ['Один довгий пароль для всіх сайтів', 'Унікальний пароль для кожного акаунта в менеджері', 'Ім’я та поточний рік'], explanation: 'Унікальні паролі зменшують шкоду від витоку. Менеджер допомагає їх пам’ятати.' },
      { prompt: 'Сервіс пропонує двофакторну автентифікацію. Що краще?', options: ['Увімкнути, бажано з ключем або застосунком', 'Вимкнути сповіщення про вхід', 'Поділитися резервними кодами'], explanation: 'Другий фактор знижує ризик викрадення пароля. Зберігай резервні коди в таємниці.' },
      { prompt: 'Ти отримав код входу, який не запитував. Що робити?', options: ['Назвати його підтримці, якщо вона телефонує', 'Не повідомляти його й захистити акаунт в офіційному застосунку', 'Опублікувати його, щоб попросити поради'], explanation: 'Коди входу — секрет. Справжня підтримка не повинна просити їх продиктувати.' },
      { prompt: 'Як безпечніше вчинити після роботи на спільному комп’ютері?', options: ['Зберегти пароль для наступної людини', 'Вийти й не зберігати пароль', 'Залишити вкладку відкритою'], explanation: 'Вийди з акаунта й не зберігай дані на спільному пристрої.' }
    ],
    'cipher-breaker': [
      { prompt: 'Що означає KHOOR зі зсувом Цезаря на 3 літери назад?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Пересунь кожну літеру на три позиції назад: K стане H, H стане E тощо.' },
      { prompt: 'Ключ Цезаря — це зсув. Що потрібно для розшифрування?', options: ['Знати або визначити використаний зсув', 'Знати колір клавіатури', 'Завжди додавати три літери'], explanation: 'Ключ задає перетворення. Шифр Цезаря навчальний, але надто слабкий для захисту даних.' },
      { prompt: 'Який головний недолік шифру Цезаря?', options: ['Його легко зламати перебором або аналізом', 'Він працює лише з парними числами', 'Він видаляє файли після читання'], explanation: 'Є лише 25 можливих зсувів. Сучасні системи використовують стійкі алгоритми й складні ключі.' },
      { prompt: 'Ти отримав зашифроване повідомлення. Який принцип безпеки правильний?', options: ['Використовувати перевірені методи й захищати ключ', 'Вигадати власний шифр для банку', 'Надіслати ключ відкритим текстом у тому самому повідомленні'], explanation: 'Криптографія спирається на відкрито перевірені методи й обережне керування ключами.' }
    ]
  },
  tr: {
    'phishing-detective': [
      { prompt: 'Bir mesaj hesabının 10 dakika içinde kapanacağını söylüyor ve bağlantıdan parolanı istiyor. Ne yapmalısın?', options: ['Kapanmayı önlemek için hemen tıkla', 'Tıklama; resmî siteden kontrol et', 'Parolanla yanıt ver'], explanation: 'Acele baskısı ve sır istemek uyarı işaretidir. Resmî uygulamayı veya siteyi kendin aç.' },
      { prompt: 'Bir adres support@bank-security.example.net gibi görünüyor. Önce neyi kontrol edersin?', options: ['Gerçek kayıtlı alan adını', 'Logonun rengini', 'Mesajdaki satır sayısını'], explanation: 'Bir alt alan adı markayı taklit edebilir. Logoya değil, gerçek alan adını kimin yönettiğine bak.' },
      { prompt: 'Bir iş arkadaşın makroları açmanı isteyen beklenmedik bir ek gönderiyor. Ne yaparsın?', options: ['Adı tanıdıksa makroları aç', 'Başka, bilinen bir kanaldan doğrula', 'Tüm ekibe ilet'], explanation: 'Hesap taklit edilmiş veya ele geçirilmiş olabilir. Dosyayı açmadan bilinen bir kanaldan doğrula.' },
      { prompt: 'HTTPS kilidi bir sitenin güvenilir olduğunu kanıtlar mı?', options: ['Evet, HTTPS sitenin dürüst olduğunu doğrular', 'Hayır, bağlantıyı şifreler ama güveni kanıtlamaz', 'Evet, renkli bir banner da varsa'], explanation: 'HTTPS aktarım sırasında verileri korur; oltalama siteleri de HTTPS kullanabilir.' }
    ],
    'password-lab': [
      { prompt: 'Hesaplarını en iyi hangi strateji korur?', options: ['Her yerde aynı uzun parolayı kullanmak', 'Her hesap için parola yöneticisinde benzersiz parola', 'İsim ve geçerli yılı kullanmak'], explanation: 'Benzersiz sırlar, veri sızıntısının zararını sınırlar. Yönetici parolaları hatırlamaya yardım eder.' },
      { prompt: 'Bir hizmet iki aşamalı doğrulama sunuyor. En iyisi hangisi?', options: ['Mümkünse anahtar veya uygulamayla etkinleştirmek', 'Giriş uyarılarını kapatmak', 'Kurtarma kodlarını paylaşmak'], explanation: 'İkinci faktör çalınan parolanın riskini azaltır. Kurtarma kodlarını gizli tut.' },
      { prompt: 'İstemediğin bir giriş kodu aldın. Ne yapmalısın?', options: ['Arayan destek görevlisine vermek', 'Paylaşmamak ve hesabı resmî uygulamadan güvene almak', 'Tavsiye istemek için yayımlamak'], explanation: 'Giriş kodları gizlidir. Gerçek destek senden kodu söylemeni istememelidir.' },
      { prompt: 'Ortak kullanılan bir bilgisayardan sonra en güvenlisi nedir?', options: ['Parolayı sonraki kişi için kaydetmek', 'Oturumu kapatıp parolayı kaydetmemek', 'Sekmeyi açık bırakmak'], explanation: 'Oturumu kapat ve ortak cihazda kimlik bilgilerini kaydetme.' }
    ],
    'cipher-breaker': [
      { prompt: 'Sezar şifresinde 3 harf geriye kaydırınca KHOOR ne olur?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Her harfi üç sıra geri al: K, H olur; H, E olur ve böyle devam eder.' },
      { prompt: 'Sezar anahtarı kaydırma miktarıdır. Mesajı çözmek için ne gerekir?', options: ['Kullanılan kaydırmayı bilmek veya bulmak', 'Klavyenin rengini bilmek', 'Her zaman üç harf eklemek'], explanation: 'Anahtar dönüşümü belirtir. Sezar eğiticidir ama gerçek verileri korumak için zayıftır.' },
      { prompt: 'Sezar şifresinin temel kusuru nedir?', options: ['Deneme veya analizle kolayca kırılması', 'Yalnızca çift sayılarla çalışması', 'Okunduktan sonra dosyaları silmesi'], explanation: 'Yalnızca 25 olası kaydırma vardır. Modern sistemler güçlü algoritmalar ve karmaşık anahtarlar kullanır.' },
      { prompt: 'Şifreli bir mesaj aldın. İyi bir güvenlik ilkesi hangisi?', options: ['Tanınmış yöntemler kullanıp anahtarı korumak', 'Banka için kendi şifreni icat etmek', 'Anahtarı aynı mesajda açıkça göndermek'], explanation: 'Gerçek kriptografi, kamuya açıkça incelenmiş yöntemler ve dikkatli anahtar yönetimi kullanır.' }
    ]
  },
  ar: {
    'phishing-detective': [
      { prompt: 'تقول رسالة إن حسابك سيُغلق خلال 10 دقائق وتطلب كلمة المرور عبر رابط. ماذا تفعل؟', options: ['انقر بسرعة لتجنب الإغلاق', 'لا تنقر وتحقق من الموقع الرسمي', 'أرسل كلمة مرورك ردًا على الرسالة'], explanation: 'الاستعجال وطلب الأسرار علامتا تحذير. افتح التطبيق أو الموقع الرسمي بنفسك.' },
      { prompt: 'يبدو العنوان support@bank-security.example.net. ما أول ما تتحقق منه؟', options: ['النطاق المسجّل الحقيقي', 'لون الشعار', 'عدد أسطر الرسالة'], explanation: 'قد يقلّد النطاق الفرعي علامة تجارية. تحقق ممن يتحكم بالنطاق الحقيقي ولا تثق بالشعار.' },
      { prompt: 'أرسل زميل مرفقًا غير متوقع يطلب تفعيل وحدات الماكرو. ماذا تفعل؟', options: ['تفعيلها إذا عرفت الاسم', 'التأكد عبر قناة أخرى معروفة', 'إعادة توجيهه إلى الفريق كله'], explanation: 'قد يكون الحساب منتحلًا أو مخترقًا. تأكد عبر قناة معروفة من دون فتح الملف.' },
      { prompt: 'هل يثبت قفل HTTPS أن الموقع شرعي؟', options: ['نعم، HTTPS يؤكد أن الموقع صادق', 'لا، فهو يشفّر الاتصال لكنه لا يثبت الثقة', 'نعم، إذا ظهر شريط ملوّن أيضًا'], explanation: 'يحمي HTTPS البيانات أثناء النقل، لكن مواقع التصيد قد تستخدمه أيضًا.' }
    ],
    'password-lab': [
      { prompt: 'أي استراتيجية تحمي حساباتك على أفضل وجه؟', options: ['استخدام كلمة مرور طويلة واحدة في كل مكان', 'كلمة مرور فريدة لكل حساب في مدير كلمات مرور', 'استخدام الاسم وسنة اليوم'], explanation: 'تحد كلمات المرور الفريدة من ضرر التسريب، ويساعد المدير على تذكرها.' },
      { prompt: 'توفّر خدمة المصادقة الثنائية. ما الخيار الأفضل؟', options: ['تفعيلها، ويفضل بمفتاح أو تطبيق', 'تعطيل تنبيهات تسجيل الدخول', 'مشاركة رموز الاسترداد'], explanation: 'يقلل العامل الثاني خطر سرقة كلمة المرور. احتفظ برموز الاسترداد سرية.' },
      { prompt: 'تلقيت رمز دخول لم تطلبه. ماذا تفعل؟', options: ['إعطاؤه للدعم إذا اتصل بك', 'عدم مشاركته وتأمين الحساب من التطبيق الرسمي', 'نشره لطلب النصيحة'], explanation: 'رموز الدخول أسرار. لا ينبغي للدعم الحقيقي أن يطلب منك إملاءها.' },
      { prompt: 'ما التصرف الأكثر أمانًا بعد استخدام حاسوب مشترك؟', options: ['حفظ كلمة المرور للمستخدم التالي', 'تسجيل الخروج وعدم حفظ كلمة المرور', 'ترك علامة التبويب مفتوحة'], explanation: 'سجّل الخروج ولا تحفظ بيانات الدخول على جهاز مشترك.' }
    ],
    'cipher-breaker': [
      { prompt: 'ماذا تصبح KHOOR عند إرجاع كل حرف 3 خانات في شفرة قيصر؟', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'أرجع كل حرف ثلاث خانات: تصبح K حرف H، وH حرف E، وهكذا.' },
      { prompt: 'مفتاح قيصر هو مقدار الإزاحة. ماذا تحتاج لفك الرسالة؟', options: ['معرفة الإزاحة المستخدمة أو اكتشافها', 'معرفة لون لوحة المفاتيح', 'إضافة ثلاثة أحرف دائمًا'], explanation: 'يحدد المفتاح التحويل. شفرة قيصر تعليمية لكنها ضعيفة جدًا لحماية البيانات الحقيقية.' },
      { prompt: 'ما العيب الأساسي في شفرة قيصر؟', options: ['سهولة كسرها بالتجربة أو التحليل', 'أنها تعمل مع الأعداد الزوجية فقط', 'أنها تحذف الملفات بعد قراءتها'], explanation: 'لها 25 إزاحة ممكنة فقط. تستخدم الأنظمة الحديثة خوارزميات قوية ومفاتيح معقدة.' },
      { prompt: 'وصلتك رسالة مشفرة. ما مبدأ الأمان الجيد؟', options: ['استخدام أساليب موثوقة وحماية المفتاح', 'ابتكار تشفير خاص للبنك', 'إرسال المفتاح نصًا واضحًا مع الرسالة'], explanation: 'تعتمد التشفيرات الحقيقية على أساليب خضعت لمراجعة عامة وإدارة حذرة للمفاتيح.' }
    ]
  },
  hi: {
    'phishing-detective': [
      { prompt: 'संदेश कहता है कि 10 मिनट में खाता बंद होगा और लिंक से पासवर्ड माँगता है। क्या करें?', options: ['बंद होने से बचाने के लिए तुरंत क्लिक करें', 'क्लिक न करें; आधिकारिक साइट पर जाँचें', 'पासवर्ड के साथ जवाब दें'], explanation: 'जल्दबाज़ी और गोपनीय जानकारी माँगना चेतावनी है। आधिकारिक ऐप या साइट स्वयं खोलें।' },
      { prompt: 'पता support@bank-security.example.net जैसा दिखता है। पहले क्या जाँचेंगे?', options: ['वास्तविक पंजीकृत डोमेन', 'लोगो का रंग', 'संदेश की पंक्तियों की संख्या'], explanation: 'सबडोमेन ब्रांड की नकल कर सकता है। असली डोमेन किसके नियंत्रण में है, यह जाँचें।' },
      { prompt: 'सहकर्मी का अनपेक्षित अटैचमेंट मैक्रो चालू करने को कहता है। क्या करें?', options: ['नाम पहचानते हों तो चालू करें', 'दूसरे जाने-पहचाने माध्यम से पुष्टि करें', 'पूरी टीम को भेजें'], explanation: 'खाता नकली या हैक हो सकता है। फ़ाइल खोले बिना जाने-पहचाने माध्यम से पुष्टि करें।' },
      { prompt: 'क्या HTTPS का ताला साबित करता है कि साइट असली है?', options: ['हाँ, HTTPS साइट की ईमानदारी प्रमाणित करता है', 'नहीं, यह कनेक्शन एन्क्रिप्ट करता है, भरोसा नहीं', 'हाँ, अगर रंगीन बैनर भी हो'], explanation: 'HTTPS भेजे जा रहे डेटा की रक्षा करता है, पर फ़िशिंग साइट भी इसका उपयोग कर सकती है।' }
    ],
    'password-lab': [
      { prompt: 'कौन-सी रणनीति खातों की सबसे अच्छी रक्षा करती है?', options: ['हर जगह एक ही लंबा पासवर्ड', 'हर खाते के लिए पासवर्ड मैनेजर में अलग पासवर्ड', 'नाम के साथ चालू साल'], explanation: 'अलग पासवर्ड से डेटा लीक का नुकसान सीमित रहता है। मैनेजर उन्हें याद रखने में मदद करता है।' },
      { prompt: 'सेवा दो-कारक प्रमाणीकरण देती है। बेहतर विकल्प क्या है?', options: ['इसे कुंजी या ऐप से चालू करना', 'लॉगिन अलर्ट बंद करना', 'रिकवरी कोड साझा करना'], explanation: 'दूसरा कारक चोरी हुए पासवर्ड का जोखिम घटाता है। रिकवरी कोड गोपनीय रखें।' },
      { prompt: 'आपको ऐसा लॉगिन कोड मिला जो आपने नहीं माँगा। क्या करें?', options: ['कॉल करने वाले सपोर्ट को दे दें', 'साझा न करें; आधिकारिक ऐप से खाता सुरक्षित करें', 'सलाह माँगने के लिए ऑनलाइन डालें'], explanation: 'लॉगिन कोड गोपनीय होते हैं। असली सपोर्ट को आपसे इन्हें बताने के लिए नहीं कहना चाहिए।' },
      { prompt: 'साझा कंप्यूटर के उपयोग के बाद सबसे सुरक्षित कदम क्या है?', options: ['अगले व्यक्ति के लिए पासवर्ड सहेजना', 'साइन आउट करें और पासवर्ड न सहेजें', 'टैब खुला छोड़ दें'], explanation: 'साइन आउट करें और साझा डिवाइस पर लॉगिन विवरण न सहेजें।' }
    ],
    'cipher-breaker': [
      { prompt: 'सीज़र में 3 अक्षर पीछे करने पर KHOOR क्या बनेगा?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'हर अक्षर को तीन स्थान पीछे करें: K से H, H से E बनेगा, और आगे भी ऐसा ही।' },
      { prompt: 'सीज़र कुंजी अक्षरों का खिसकाव है। संदेश खोलने के लिए क्या चाहिए?', options: ['खिसकाव जानना या पता लगाना', 'कीबोर्ड का रंग जानना', 'हमेशा तीन अक्षर जोड़ना'], explanation: 'कुंजी बदलाव बताती है। सीज़र सीखने के लिए है, असली डेटा की रक्षा के लिए बहुत कमज़ोर है।' },
      { prompt: 'सीज़र कूट की मुख्य कमी क्या है?', options: ['इसे कोशिश या विश्लेषण से आसानी से तोड़ा जा सकता है', 'यह केवल सम संख्याओं पर चलता है', 'पढ़ने के बाद फ़ाइलें मिटा देता है'], explanation: 'इसके केवल 25 खिसकाव हैं। आधुनिक प्रणालियाँ मज़बूत एल्गोरिदम और जटिल कुंजियाँ इस्तेमाल करती हैं।' },
      { prompt: 'आपको कूटबद्ध संदेश मिला। अच्छा सुरक्षा सिद्धांत कौन-सा है?', options: ['प्रमाणित तरीके अपनाएँ और कुंजी सुरक्षित रखें', 'बैंक के लिए अपना कूट बनाएँ', 'कुंजी उसी संदेश में साफ़ भेजें'], explanation: 'वास्तविक क्रिप्टोग्राफ़ी सार्वजनिक रूप से जाँचे तरीकों और सावधानी से कुंजी रखने पर निर्भर करती है।' }
    ]
  },
  zh: {
    'phishing-detective': [
      { prompt: '消息称你的账户将在 10 分钟后关闭，并通过链接索要密码。你该怎么做？', options: ['赶快点击以免账户关闭', '不要点击，前往官方网站核实', '回复并提供密码'], explanation: '催促和索要秘密都是警示信号。请自行打开官方应用或网站。' },
      { prompt: '地址看起来像 support@bank-security.example.net。你首先检查什么？', options: ['实际注册的域名', '标志的颜色', '消息的行数'], explanation: '子域名可能冒充品牌。应检查真实域名由谁控制，而不是相信标志。' },
      { prompt: '同事发来意外附件，要求启用宏。你该怎么办？', options: ['如果认识发件人就启用', '通过另一个已知渠道确认', '转发给整个团队'], explanation: '账户可能被冒用或入侵。不要打开文件，先通过已知渠道确认。' },
      { prompt: 'HTTPS 锁标志能证明网站可信吗？', options: ['能，HTTPS 证明网站诚信', '不能，它加密连接但不能证明可信', '能，只要还有彩色横幅'], explanation: 'HTTPS 保护传输中的数据，但钓鱼网站也能使用它。' }
    ],
    'password-lab': [
      { prompt: '哪种策略最能保护你的账户？', options: ['所有地方使用同一个长密码', '每个账户使用密码管理器保存的独立密码', '姓名加上今年年份'], explanation: '独立密码能限制泄露造成的损失。密码管理器可帮助记忆。' },
      { prompt: '服务提供双重验证。哪种做法更好？', options: ['启用，最好使用安全密钥或专用应用', '关闭登录提醒', '与他人分享备用代码'], explanation: '第二种验证因素可降低密码被盗的风险。请保密备用代码。' },
      { prompt: '你收到一个未请求的登录验证码。该怎么办？', options: ['如果客服来电就告诉对方', '不要分享，并用官方应用保护账户', '发布到网上征求意见'], explanation: '登录代码是秘密。正规客服不应要求你报出验证码。' },
      { prompt: '使用公共电脑后，哪种做法最安全？', options: ['为下一位用户保存密码', '退出登录且不保存密码', '让标签页保持打开'], explanation: '请退出登录，不要在共用设备上保存凭据。' }
    ],
    'cipher-breaker': [
      { prompt: '凯撒密码向后移 3 位时，KHOOR 会变成什么？', options: ['HELLO', 'WORLD', 'SECURE'], explanation: '每个字母向前移三位：K 变成 H，H 变成 E，以此类推。' },
      { prompt: '凯撒密码的密钥是位移量。解密需要什么？', options: ['知道或找出使用的位移量', '知道键盘的颜色', '始终添加三个字母'], explanation: '密钥决定转换方式。凯撒密码适合教学，但不足以保护真实数据。' },
      { prompt: '凯撒密码的主要弱点是什么？', options: ['很容易通过尝试或分析破解', '只能处理偶数', '读取后会删除文件'], explanation: '它只有 25 种位移。现代系统使用强算法和复杂密钥。' },
      { prompt: '收到加密消息时，哪项是良好的安全原则？', options: ['使用公认方法并保护密钥', '为银行自创加密方法', '把密钥明文放在同一条消息里'], explanation: '真正的密码学依赖公开审查过的方法和谨慎的密钥管理。' }
    ]
  },
  ja: {
    'phishing-detective': [
      { prompt: '10分後にアカウントを閉鎖すると告げ、リンクからパスワードを求めるメッセージ。どうする？', options: ['閉鎖を防ぐため急いでクリック', 'クリックせず公式サイトで確認', 'パスワードを返信する'], explanation: '急がせることや秘密情報の要求は警告サインです。公式アプリやサイトを自分で開きましょう。' },
      { prompt: 'support@bank-security.example.net のようなアドレス。最初に何を確認する？', options: ['実際に登録されたドメイン', 'ロゴの色', 'メッセージの行数'], explanation: 'サブドメインはブランドを装えます。ロゴではなく、本当のドメインの管理者を確認します。' },
      { prompt: '同僚からマクロを有効にするよう求める予期しない添付ファイルが届いた。どうする？', options: ['名前を知っていれば有効にする', '別の既知の方法で確認する', 'チーム全員に転送する'], explanation: 'アカウントは偽装または侵害されているかもしれません。ファイルを開かず既知の方法で確認します。' },
      { prompt: 'HTTPS の鍵マークはサイトが正規だと証明する？', options: ['はい、HTTPS はサイトの誠実さを保証する', 'いいえ、通信を暗号化するだけで信頼性は証明しない', 'はい、色付きバナーもあれば'], explanation: 'HTTPS は通信中のデータを保護しますが、フィッシングサイトも利用できます。' }
    ],
    'password-lab': [
      { prompt: 'アカウントを最もよく守る方法は？', options: ['どこでも同じ長いパスワードを使う', '管理アプリに保存したアカウントごとの固有パスワード', '名前と今年の年号を使う'], explanation: '固有の秘密情報なら漏えいの被害を抑えられます。管理アプリは記憶を助けます。' },
      { prompt: 'サービスが二要素認証に対応している。おすすめは？', options: ['できれば鍵や専用アプリで有効にする', 'ログイン通知を無効にする', '予備コードを人と共有する'], explanation: '追加の要素はパスワード盗難のリスクを減らします。予備コードは秘密にします。' },
      { prompt: '頼んでいないログインコードが届いた。どうする？', options: ['電話してきたサポートに伝える', '共有せず公式アプリでアカウントを保護する', '相談のためネットに投稿する'], explanation: 'ログインコードは秘密です。正規のサポートが読み上げを求めることはありません。' },
      { prompt: '共有パソコンを使った後、最も安全な操作は？', options: ['次の人のためにパスワードを保存する', 'ログアウトしてパスワードを保存しない', 'タブを開いたままにする'], explanation: 'ログアウトし、共有端末に認証情報を保存しないでください。' }
    ],
    'cipher-breaker': [
      { prompt: 'シーザー暗号で3文字後ろへずらすと、KHOOR は何になる？', options: ['HELLO', 'WORLD', 'SECURE'], explanation: '各文字を3つ戻します。K は H、H は E になり、同様に続きます。' },
      { prompt: 'シーザー暗号の鍵はずらす数。解読に必要なのは？', options: ['使われたずらす数を知るか見つける', 'キーボードの色を知る', 'いつも3文字を足す'], explanation: '鍵は変換方法を示します。学習には使えますが、実データを守るには弱すぎます。' },
      { prompt: 'シーザー暗号の主な弱点は？', options: ['総当たりや分析で簡単に破られる', '偶数でしか使えない', '読んだ後にファイルを消す'], explanation: 'ずらし方は25通りだけです。現代の方式は強いアルゴリズムと複雑な鍵を使います。' },
      { prompt: '暗号化されたメッセージを受け取った。適切な原則は？', options: ['広く認められた方式を使い鍵を守る', '銀行用に独自の暗号を作る', '鍵を同じメッセージで平文送信する'], explanation: '実際の暗号技術は公開検証された方式と慎重な鍵管理に基づきます。' }
    ]
  },
  ko: {
    'phishing-detective': [
      { prompt: '10분 안에 계정이 닫힌다며 링크로 비밀번호를 요구하는 메시지입니다. 어떻게 해야 할까요?', options: ['닫히지 않도록 서둘러 클릭한다', '클릭하지 말고 공식 사이트에서 확인한다', '비밀번호를 답장으로 보낸다'], explanation: '긴급함을 강조하거나 비밀을 요구하는 것은 경고 신호예요. 공식 앱이나 사이트를 직접 여세요.' },
      { prompt: 'support@bank-security.example.net 같은 주소입니다. 먼저 무엇을 확인할까요?', options: ['실제 등록된 도메인', '로고 색상', '메시지 줄 수'], explanation: '하위 도메인은 브랜드를 흉내 낼 수 있어요. 로고가 아니라 실제 도메인의 관리자를 확인하세요.' },
      { prompt: '동료가 매크로를 켜라는 예상치 못한 첨부 파일을 보냈어요. 어떻게 할까요?', options: ['이름을 알아보면 켠다', '알려진 다른 경로로 확인한다', '팀 전체에 전달한다'], explanation: '계정이 도용되거나 침해되었을 수 있어요. 파일을 열지 말고 아는 경로로 확인하세요.' },
      { prompt: 'HTTPS 자물쇠 표시가 사이트의 정당성을 증명하나요?', options: ['네, HTTPS는 사이트가 정직함을 인증해요', '아니요, 연결을 암호화할 뿐 신뢰를 증명하지 않아요', '네, 알록달록한 배너도 있으면요'], explanation: 'HTTPS는 전송 중인 데이터를 보호하지만 피싱 사이트도 사용할 수 있어요.' }
    ],
    'password-lab': [
      { prompt: '계정을 가장 잘 보호하는 방법은 무엇인가요?', options: ['모든 곳에서 같은 긴 비밀번호 사용', '관리 앱에 저장한 계정별 고유 비밀번호', '이름 뒤에 올해 연도 붙이기'], explanation: '고유한 비밀번호는 유출 피해를 줄여요. 관리 앱은 기억을 도와줘요.' },
      { prompt: '서비스에서 2단계 인증을 제공해요. 무엇이 좋을까요?', options: ['가능하면 보안 키나 앱으로 켜기', '로그인 알림 끄기', '복구 코드를 다른 사람과 공유하기'], explanation: '두 번째 인증 요소는 비밀번호 도용 위험을 줄여요. 복구 코드는 비밀로 보관하세요.' },
      { prompt: '요청하지 않은 로그인 코드를 받았어요. 어떻게 할까요?', options: ['전화한 지원 담당자에게 알려준다', '공유하지 않고 공식 앱에서 계정을 보호한다', '조언을 구하려고 온라인에 올린다'], explanation: '로그인 코드는 비밀이에요. 정식 지원팀은 코드를 말해 달라고 하지 않아요.' },
      { prompt: '공용 컴퓨터를 사용한 뒤 가장 안전한 행동은?', options: ['다음 사람을 위해 비밀번호 저장', '로그아웃하고 비밀번호 저장 안 하기', '탭을 열어 둔다'], explanation: '로그아웃하고 공용 기기에 로그인 정보를 저장하지 마세요.' }
    ],
    'cipher-breaker': [
      { prompt: '카이사르 암호에서 3칸 뒤로 옮기면 KHOOR는 무엇이 되나요?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: '각 글자를 세 칸 뒤로 옮기면 K는 H, H는 E가 돼요.' },
      { prompt: '카이사르 암호의 키는 이동량이에요. 해독하려면 무엇이 필요할까요?', options: ['사용한 이동량을 알거나 찾아내기', '키보드 색상 알기', '항상 세 글자 더하기'], explanation: '키는 변환 방식을 알려줘요. 카이사르 암호는 학습용이며 실제 데이터를 지키기엔 약해요.' },
      { prompt: '카이사르 암호의 가장 큰 약점은 무엇인가요?', options: ['대입이나 분석으로 쉽게 풀린다', '짝수에만 작동한다', '읽은 뒤 파일을 삭제한다'], explanation: '이동 방법은 25개뿐이에요. 현대 암호는 강력한 알고리즘과 복잡한 키를 사용해요.' },
      { prompt: '암호화된 메시지를 받았어요. 좋은 보안 원칙은 무엇인가요?', options: ['검증된 방식을 쓰고 키를 보호한다', '은행용 암호를 직접 만든다', '키를 같은 메시지에 평문으로 보낸다'], explanation: '실제 암호 기술은 공개 검증된 방식과 신중한 키 관리에 의존해요.' }
    ]
  },
  sw: {
    'phishing-detective': [
      { prompt: 'Ujumbe unasema akaunti itafungwa baada ya dakika 10 na unaomba nenosiri kupitia kiungo. Ufanye nini?', options: ['Bofya haraka ili kuzuia kufungwa', 'Usibofye; hakiki kwenye tovuti rasmi', 'Jibu kwa kutuma nenosiri lako'], explanation: 'Haraka na maombi ya siri ni ishara za hatari. Fungua programu au tovuti rasmi mwenyewe.' },
      { prompt: 'Anwani inaonekana kama support@bank-security.example.net. Ukague nini kwanza?', options: ['Kikoa halisi kilichosajiliwa', 'Rangi ya nembo', 'Idadi ya mistari ya ujumbe'], explanation: 'Kikoa kidogo kinaweza kuiga chapa. Hakiki anayemiliki kikoa halisi, si nembo.' },
      { prompt: 'Mfanyakazi mwenzako ametuma kiambatisho kisichotarajiwa kinachoomba kuwasha macros. Ufanye nini?', options: ['Washa ikiwa unaitambua jina', 'Thibitisha kupitia njia nyingine unayoijua', 'Tuma kwa timu nzima'], explanation: 'Akaunti inaweza kuigwa au kuvamiwa. Thibitisha kupitia njia unayoijua bila kufungua faili.' },
      { prompt: 'Alama ya kufuli ya HTTPS inathibitisha kuwa tovuti ni halali?', options: ['Ndiyo, HTTPS huthibitisha tovuti ni ya uaminifu', 'Hapana, husimba muunganisho lakini haithibitishi uaminifu', 'Ndiyo, ikiwa pia kuna bango la rangi'], explanation: 'HTTPS hulinda data inapotumwa, lakini tovuti za hadaa pia zinaweza kuitumia.' }
    ],
    'password-lab': [
      { prompt: 'Ni mkakati gani unaolinda akaunti zako vizuri zaidi?', options: ['Nenosiri moja refu kila mahali', 'Nenosiri la kipekee kwa kila akaunti kwenye kidhibiti', 'Jina pamoja na mwaka huu'], explanation: 'Siri za kipekee hupunguza madhara ya uvujaji. Kidhibiti husaidia kuzikumbuka.' },
      { prompt: 'Huduma inatoa uthibitishaji wa hatua mbili. Chaguo bora ni lipi?', options: ['Uwashe, ikiwezekana kwa ufunguo au programu', 'Zima arifa za kuingia', 'Shiriki misimbo ya urejeshaji'], explanation: 'Kipengele cha pili hupunguza hatari ya nenosiri kuibwa. Weka misimbo ya urejeshaji siri.' },
      { prompt: 'Umepokea msimbo wa kuingia ambao hukuomba. Ufanye nini?', options: ['Mpe mhudumu wa usaidizi akipiga simu', 'Usiushiriki; linda akaunti kwenye programu rasmi', 'Uchapishe mtandaoni kuomba ushauri'], explanation: 'Misimbo ya kuingia ni siri. Usaidizi halali haupaswi kukuomba uitaje.' },
      { prompt: 'Ni hatua gani salama baada ya kutumia kompyuta ya pamoja?', options: ['Hifadhi nenosiri kwa mtu anayefuata', 'Toka kwenye akaunti na usihifadhi nenosiri', 'Acha kichupo wazi'], explanation: 'Toka kwenye akaunti na usihifadhi taarifa za kuingia kwenye kifaa cha pamoja.' }
    ],
    'cipher-breaker': [
      { prompt: 'Kwa msimbo wa Kaisari wa kurudisha herufi nyuma 3, KHOOR huwa nini?', options: ['HELLO', 'WORLD', 'SECURE'], explanation: 'Rudisha kila herufi nafasi tatu: K huwa H, H huwa E, na kuendelea.' },
      { prompt: 'Ufunguo wa Kaisari ni nafasi ya kusogeza. Unahitaji nini kufumbua ujumbe?', options: ['Kujua au kupata nafasi iliyotumika', 'Kujua rangi ya kibodi', 'Kuongeza herufi tatu kila mara'], explanation: 'Ufunguo huonyesha mabadiliko. Kaisari ni wa kujifunzia lakini ni dhaifu kulinda data halisi.' },
      { prompt: 'Kasoro kuu ya msimbo wa Kaisari ni ipi?', options: ['Ni rahisi kuvunjwa kwa kujaribu au kuchanganua', 'Hufanya kazi na nambari shufwa tu', 'Hufuta faili baada ya kusoma'], explanation: 'Una nafasi 25 tu. Mifumo ya kisasa hutumia algoriti imara na funguo changamano.' },
      { prompt: 'Umepokea ujumbe uliosimbwa. Kanuni nzuri ya usalama ni ipi?', options: ['Tumia njia zinazotambulika na linda ufunguo', 'Buni msimbo wako kwa benki', 'Tuma ufunguo wazi kwenye ujumbe huohuo'], explanation: 'Usimbaji halisi hutumia njia zilizokaguliwa hadharani na utunzaji makini wa funguo.' }
    ]
  }
}

const fallback: CyberBank = banks.fr

export function getReaCyberQuestions(locale: string | null | undefined, gameId: ReaCyberGameId): ReaCyberQuestionCopy[] {
  const bank = banks[normalizeReaGameLocale(locale)] ?? fallback
  return bank[gameId] ?? fallback[gameId]
}

const correctAnswerIndexes: Record<ReaCyberGameId, readonly number[]> = {
  'phishing-detective': [1, 0, 1, 1],
  'password-lab': [1, 0, 1, 1],
  'cipher-breaker': [0, 0, 0, 0]
}

export function getReaCyberQuiz(locale: string | null | undefined, gameId: ReaCyberGameId): ReaCyberQuestion[] {
  return getReaCyberQuestions(locale, gameId).map((question, questionIndex) => ({
    ...question,
    options: question.options.map((label, optionIndex) => ({
      label,
      correct: optionIndex === correctAnswerIndexes[gameId][questionIndex]
    }))
  }))
}
