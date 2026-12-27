import type { Rng } from './rng.ts'
import { shuffle } from './rng.ts'
import { normalizePublicExperienceLanguage } from '../../../shared/public-experience-copy.ts'
import type { GiftPublicLanguage } from '../../../shared/gift-public-copy.ts'

export interface Fact {
  text: string
  answer: boolean
  why: string
  tag: 'nature' | 'science' | 'geek' | 'cyber'
}

type FactCopy = Pick<Fact, 'text' | 'why'>
type FactLocale = GiftPublicLanguage

export const FACTS: Fact[] = [
  { text: 'Une pieuvre a trois cœurs.', answer: true, tag: 'nature', why: 'Deux cœurs envoient le sang vers les branchies, le troisième vers le reste du corps.' },
  { text: 'Sur Vénus, un jour dure plus longtemps qu’une année.', answer: true, tag: 'science', why: 'Vénus tourne très lentement sur elle-même (environ 243 jours terrestres) et fait le tour du Soleil en environ 225 jours.' },
  { text: 'Pour les botanistes, la banane est une baie, mais pas la fraise.', answer: true, tag: 'nature', why: 'Une vraie baie vient d’une seule fleur et garde ses graines à l’intérieur : c’est le cas de la banane, pas de la fraise.' },
  { text: 'La tour Eiffel est un peu plus haute en été qu’en hiver.', answer: true, tag: 'science', why: 'Le métal se dilate avec la chaleur : la tour peut gagner une quinzaine de centimètres.' },
  { text: 'Les wombats font des crottes en forme de cubes.', answer: true, tag: 'nature', why: 'La forme de leur intestin donne des cubes, qui ne roulent pas et marquent leur territoire.' },
  { text: 'Un éclair peut être plus chaud que la surface du Soleil.', answer: true, tag: 'science', why: 'L’air traversé par un éclair peut atteindre environ 30 000 °C, contre environ 5 500 °C pour la surface du Soleil.' },
  { text: 'Les chats ne perçoivent pas le goût sucré.', answer: true, tag: 'nature', why: 'Il leur manque un récepteur du sucré : ils ne goûtent pas cette saveur.' },
  { text: 'Le cœur d’une crevette se trouve dans sa tête.', answer: true, tag: 'nature', why: 'Il est logé dans la partie avant du corps, le céphalothorax.' },
  { text: 'Les girafes ont sept vertèbres dans le cou, comme les humains.', answer: true, tag: 'nature', why: 'Elles sont simplement beaucoup plus longues.' },
  { text: 'Le plus grand désert du monde est l’Antarctique.', answer: true, tag: 'science', why: 'Un désert se définit par le manque de précipitations, pas par la chaleur : l’Antarctique est le plus vaste.' },
  { text: 'Les abeilles indiquent où trouver des fleurs en dansant.', answer: true, tag: 'nature', why: 'La « danse frétillante » donne la direction et la distance de la nourriture.' },
  { text: 'Les flamants roses naissent gris ou blancs.', answer: true, tag: 'nature', why: 'Leur couleur rose vient des pigments de leur nourriture, qu’ils mangent peu à peu.' },
  { text: 'La Lune s’éloigne de la Terre d’environ 4 centimètres par an.', answer: true, tag: 'science', why: 'Les mesures laser le confirment : environ 3,8 cm chaque année.' },
  { text: 'Un octet contient 8 bits.', answer: true, tag: 'geek', why: '1 octet = 8 bits, soit 256 valeurs possibles (de 0 à 255).' },
  { text: 'Le « s » de https veut dire « sécurisé ».', answer: true, tag: 'cyber', why: 'Il indique que la connexion est chiffrée, donc difficile à espionner en route.' },
  { text: 'Le tout premier message du réseau ARPANET, en 1969, s’est arrêté après les lettres « LO ».', answer: true, tag: 'geek', why: 'Le système a planté pendant que « LOGIN » était envoyé : c’est devenu une anecdote célèbre.' },
  { text: 'Un papillon de nuit coincé dans un ordinateur de Harvard, en 1947, est à l’origine d’une célèbre histoire de « bug ».', answer: true, tag: 'geek', why: 'L’insecte a été collé dans le journal de bord avec la mention du « premier cas réel de bug ». Le mot existait déjà avant.' },
  { text: 'Le cadenas du navigateur ne prouve pas que le site soit honnête.', answer: true, tag: 'cyber', why: 'Il dit seulement que la connexion est chiffrée. Un site pirate peut aussi avoir un cadenas.' },
  { text: 'Une phrase de plusieurs mots est souvent plus solide qu’un mot court avec un symbole.', answer: true, tag: 'cyber', why: 'La longueur compte énormément : il y a beaucoup plus de combinaisons à essayer.' },
  { text: 'La double authentification protège ton compte même si ton mot de passe a été volé.', answer: true, tag: 'cyber', why: 'Le pirate a aussi besoin du deuxième élément (code, appli, clé), qu’il n’a pas.' },

  { text: 'Les autruches enfouissent leur tête dans le sable quand elles ont peur.', answer: false, tag: 'nature', why: 'Elles s’enfuient ou se couchent au sol. L’idée vient de leur façon de retourner leurs œufs dans le nid.' },
  { text: 'Nous n’utilisons que 10 % de notre cerveau.', answer: false, tag: 'science', why: 'On se sert de tout le cerveau, à des moments différents, même pendant le sommeil.' },
  { text: 'La Grande Muraille de Chine se voit à l’œil nu depuis la Lune.', answer: false, tag: 'science', why: 'Elle est bien trop fine et trop loin : même depuis l’orbite basse, elle est très difficile à repérer.' },
  { text: 'Les chauves-souris sont aveugles.', answer: false, tag: 'nature', why: 'Elles voient, et elles utilisent aussi l’écholocation pour se repérer dans le noir.' },
  { text: 'Les poissons rouges ont une mémoire de trois secondes.', answer: false, tag: 'nature', why: 'Ils retiennent des choses pendant des mois, comme les heures de repas.' },
  { text: 'Les taureaux foncent parce qu’ils voient du rouge.', answer: false, tag: 'nature', why: 'Ils réagissent au mouvement de la cape, pas à sa couleur.' },
  { text: 'La foudre ne frappe jamais deux fois au même endroit.', answer: false, tag: 'science', why: 'Les grands bâtiments en hauteur sont frappés plusieurs fois par an.' },
  { text: 'Le verre des vieilles fenêtres a coulé : c’est pour ça qu’il est plus épais en bas.', answer: false, tag: 'science', why: 'Le verre ne coule pas à l’échelle humaine. Les vitres anciennes étaient simplement fabriquées de façon inégale.' },
  { text: 'Il fait chaud en été parce que la Terre est plus proche du Soleil.', answer: false, tag: 'science', why: 'C’est l’inclinaison de l’axe de la Terre qui change les saisons. La Terre est même plus proche du Soleil début janvier.' },
  { text: 'Wi-Fi veut dire « Wireless Fidelity ».', answer: false, tag: 'geek', why: 'Le nom a été inventé par une agence de marketing et ne signifie rien du tout.' },
  { text: 'Le langage Python doit son nom au serpent.', answer: false, tag: 'geek', why: 'Son créateur l’a nommé d’après les Monty Python, une troupe d’humoristes britanniques.' },
  { text: 'La navigation privée te rend invisible pour ton fournisseur d’accès Internet.', answer: false, tag: 'cyber', why: 'Elle n’efface que l’historique sur ton appareil. Le fournisseur d’accès et les sites voient toujours ta connexion.' },
  { text: 'Un antivirus suffit pour être protégé à 100 %.', answer: false, tag: 'cyber', why: 'C’est une aide, pas un bouclier magique. Les mises à jour et la prudence restent indispensables.' },
  { text: 'Les ordinateurs Apple ne peuvent pas attraper de virus.', answer: false, tag: 'cyber', why: 'Il existe des logiciels malveillants pour tous les systèmes, y compris macOS.' },
  { text: 'Un message qui vient d’une adresse que tu connais est forcément écrit par cette personne.', answer: false, tag: 'cyber', why: 'L’adresse peut être imitée ou le compte piraté. En cas de doute, demande par un autre moyen.' },
  { text: 'Un mot de passe de 6 caractères avec des symboles est plus sûr qu’une phrase de 25 caractères.', answer: false, tag: 'cyber', why: 'La longueur l’emporte : 25 caractères offrent bien plus de combinaisons que 6, même avec des symboles.' },
  { text: 'Les caméléons changent de couleur uniquement pour se camoufler.', answer: false, tag: 'nature', why: 'Ils changent aussi de couleur pour communiquer leur humeur et pour réguler leur température.' },
  { text: 'Un fichier nommé « photo.jpg.exe » est forcément une image.', answer: false, tag: 'cyber', why: 'L’extension finale compte : « .exe » est un programme. Les doubles extensions servent à tromper.' }
]

const FACT_COPY: Record<Exclude<FactLocale, 'fr'>, readonly FactCopy[]> = {
  "en": [
    {
      "text": "An octopus has three hearts.",
      "why": "Two hearts send blood to the gills, the third to the rest of the body."
    },
    {
      "why": "Venus rotates very slowly (around 243 Earth days) and circles the Sun in around 225 days.",
      "text": "On Venus, a day lasts longer than a year."
    },
    {
      "text": "For botanists, the banana is a berry, but the strawberry is not.",
      "why": "A real berry comes from a single flower and keeps its seeds inside: this is the case with the banana, not the strawberry."
    },
    {
      "why": "The metal expands with heat: the tower can gain around fifteen centimeters.",
      "text": "The Eiffel Tower is a little higher in summer than in winter."
    },
    {
      "why": "The shape of their intestine gives cubes, which do not roll and mark their territory.",
      "text": "Wombats make cube-shaped droppings."
    },
    {
      "why": "The air traversed by a lightning bolt can reach around 30,000°C, compared to around 5,500°C for the surface of the Sun.",
      "text": "A lightning bolt can be hotter than the surface of the Sun."
    },
    {
      "text": "Cats do not perceive the sweet taste.",
      "why": "They lack a sweet receptor: they do not taste this flavor."
    },
    {
      "text": "A shrimp's heart is in its head.",
      "why": "It is located in the front part of the body, the cephalothorax."
    },
    {
      "text": "Giraffes have seven vertebrae in their necks, like humans.",
      "why": "They are just much longer."
    },
    {
      "text": "The largest desert in the world is Antarctica.",
      "why": "A desert is defined by the lack of precipitation, not by the heat: Antarctica is the largest."
    },
    {
      "text": "Bees show where to find flowers by dancing.",
      "why": "The “wiggle dance” gives direction and distance to the food."
    },
    {
      "text": "Flamingos are born gray or white.",
      "why": "Their pink color comes from the pigments in their food, which they eat little by little."
    },
    {
      "why": "Laser measurements confirm this: approximately 3.8 cm each year.",
      "text": "The Moon is moving away from Earth by about 4 centimeters per year."
    },
    {
      "why": "1 byte = 8 bits, i.e. 256 possible values ​​(from 0 to 255).",
      "text": "A byte contains 8 bits."
    },
    {
      "why": "It indicates that the connection is encrypted, so difficult to spy on en route.",
      "text": "The “s” in https means “secure”."
    },
    {
      "text": "The very first message from the ARPANET network, in 1969, stopped after the letters “LO”.",
      "why": "The system crashed while “LOGIN” was being sent: it became a famous anecdote."
    },
    {
      "why": "The insect was stuck in the logbook with the mention of the “first real case of the bug”. The word already existed before.",
      "text": "A moth stuck in a Harvard computer in 1947 gave rise to a famous “bug” story."
    },
    {
      "why": "It only says that the connection is encrypted. A pirate site may also have a padlock.",
      "text": "The browser lock does not prove that the site is honest."
    },
    {
      "why": "Length matters a lot: there are many more combinations to try.",
      "text": "A multi-word sentence is often stronger than a short word with a symbol."
    },
    {
      "why": "The hacker also needs the second element (code, app, key), which he does not have.",
      "text": "Double authentication protects your account even if your password has been stolen."
    },
    {
      "text": "Ostriches bury their heads in the sand when they are afraid.",
      "why": "They run away or lie on the ground. The idea comes from their way of returning their eggs in the nest."
    },
    {
      "why": "We use the whole brain, at different times, even during sleep.",
      "text": "We only use 10% of our brain."
    },
    {
      "why": "It is much too thin and too far: even from low orbit, it is very difficult to spot.",
      "text": "The Great Wall of China can be seen with the naked eye from the Moon."
    },
    {
      "why": "They see, and they also use echolocation to find their way in the dark.",
      "text": "Bats are blind."
    },
    {
      "text": "Goldfish have a memory of three seconds.",
      "why": "They remember things for months, like meal times."
    },
    {
      "text": "The bulls charge because they see red.",
      "why": "They react to the movement of the cape, not its color."
    },
    {
      "text": "Lightning never strikes the same place twice.",
      "why": "Large, high-rise buildings are hit several times a year."
    },
    {
      "text": "The glass in the old windows has leaked: that’s why it’s thicker at the bottom.",
      "why": "Glass does not flow on a human scale. Old window panes were simply made unevenly."
    },
    {
      "why": "It is the tilt of the Earth's axis that changes the seasons. The Earth is even closer to the Sun in early January.",
      "text": "It is hot in summer because the Earth is closer to the Sun."
    },
    {
      "text": "Wi-Fi means “Wireless Fidelity”.",
      "why": "The name was invented by a marketing agency and means nothing at all."
    },
    {
      "text": "The Python language owes its name to the snake.",
      "why": "Its creator named it after Monty Python, a troupe of British comedians."
    },
    {
      "text": "Private browsing makes you invisible to your Internet service provider.",
      "why": "It only clears the history on your device. The service provider and sites always see your connection."
    },
    {
      "text": "An antivirus is enough to be 100% protected.",
      "why": "It is an aid, not a magic shield. Updates and caution remain essential."
    },
    {
      "text": "Apple computers cannot get viruses.",
      "why": "There is malware for all systems, including macOS."
    },
    {
      "why": "The address can be imitated or the account hacked. If in doubt, ask by another means.",
      "text": "A message that comes from an address you know is necessarily written by that person."
    },
    {
      "text": "A 6 character password with symbols is more secure than a 25 character phrase.",
      "why": "Length wins: 25 characters offer many more combinations than 6, even with symbols."
    },
    {
      "text": "Chameleons change color only to camouflage themselves.",
      "why": "They also change color to communicate their mood and to regulate their temperature."
    },
    {
      "text": "A file named “photo.jpg.exe” is necessarily an image.",
      "why": "The final extension matters: “.exe” is a program. Double extensions are used to deceive."
    }
  ],
  "es": [
    {
      "text": "Un pulpo tiene tres corazones.",
      "why": "Dos corazones envían sangre a las branquias y el tercero al resto del cuerpo."
    },
    {
      "text": "En Venus, un día dura más que un año.",
      "why": "Venus gira muy lentamente (alrededor de 243 días terrestres) y gira alrededor del Sol en alrededor de 225 días."
    },
    {
      "text": "Para los botánicos, el plátano es una baya, pero la fresa no.",
      "why": "Una verdadera baya proviene de una sola flor y guarda sus semillas en su interior: este es el caso del plátano, no de la fresa."
    },
    {
      "text": "La Torre Eiffel es un poco más alta en verano que en invierno.",
      "why": "El metal se expande con el calor: la torre puede ganar unos quince centímetros."
    },
    {
      "text": "Los wombats producen excrementos en forma de cubos.",
      "why": "La forma de su intestino le da la forma de cubos, que no ruedan y marcan su territorio."
    },
    {
      "text": "Un rayo puede estar más caliente que la superficie del Sol.",
      "why": "El aire atravesado por un rayo puede alcanzar unos 30.000°C, frente a unos 5.500°C en la superficie del Sol."
    },
    {
      "text": "Los gatos no perciben el sabor dulce.",
      "why": "Carecen de receptor dulce: no saborean este sabor."
    },
    {
      "text": "El corazón de un camarón está en su cabeza.",
      "why": "Está situado en la parte anterior del cuerpo, el cefalotórax."
    },
    {
      "why": "Simplemente son mucho más largos.",
      "text": "Las jirafas tienen siete vértebras en el cuello, como los humanos."
    },
    {
      "text": "El desierto más grande del mundo es la Antártida.",
      "why": "Un desierto se define por la falta de precipitaciones, no por el calor: la Antártida es el más grande."
    },
    {
      "text": "Las abejas muestran dónde encontrar flores bailando.",
      "why": "El “baile del meneo” da dirección y distancia a la comida."
    },
    {
      "why": "Su color rosado proviene de los pigmentos de su comida, que va comiendo poco a poco.",
      "text": "Los flamencos nacen grises o blancos."
    },
    {
      "text": "La Luna se aleja de la Tierra unos 4 centímetros por año.",
      "why": "Las mediciones con láser lo confirman: aproximadamente 3,8 cm cada año."
    },
    {
      "why": "1 byte = 8 bits, es decir, 256 valores posibles (de 0 a 255).",
      "text": "Un byte contiene 8 bits."
    },
    {
      "text": "La \"s\" en https significa \"seguro\".",
      "why": "Indica que la conexión está cifrada, por lo que es difícil espiar en ruta."
    },
    {
      "text": "El primer mensaje de la red ARPANET, en 1969, terminaba después de las letras \"LO\".",
      "why": "El sistema falló mientras se enviaba “LOGIN”: se convirtió en una anécdota famosa."
    },
    {
      "text": "Una polilla atrapada en una computadora de Harvard en 1947 dio lugar a una famosa historia de \"errores\".",
      "why": "El insecto quedó grabado en el cuaderno de bitácora con la mención de “primer caso real del insecto”. La palabra ya existía antes."
    },
    {
      "text": "El bloqueo del navegador no prueba que el sitio sea honesto.",
      "why": "Sólo dice que la conexión está cifrada. Un sitio pirata también puede tener un candado."
    },
    {
      "text": "Una oración de varias palabras suele ser más fuerte que una palabra corta con un símbolo.",
      "why": "La longitud importa mucho: hay muchas más combinaciones para probar."
    },
    {
      "text": "La doble autenticación protege su cuenta incluso si le han robado la contraseña.",
      "why": "El hacker también necesita el segundo elemento (código, aplicación, clave), que no tiene."
    },
    {
      "why": "Huyen o se tiran al suelo. La idea surge de su forma de devolver los huevos al nido.",
      "text": "Los avestruces entierran la cabeza en la arena cuando tienen miedo."
    },
    {
      "why": "Usamos todo el cerebro, en diferentes momentos, incluso durante el sueño.",
      "text": "Sólo utilizamos el 10% de nuestro cerebro."
    },
    {
      "text": "La Gran Muralla China se puede ver a simple vista desde la Luna.",
      "why": "Es demasiado delgado y está demasiado lejos: incluso desde una órbita baja, es muy difícil de detectar."
    },
    {
      "text": "Los murciélagos son ciegos.",
      "why": "Ven y también utilizan la ecolocalización para orientarse en la oscuridad."
    },
    {
      "text": "Los peces de colores tienen una memoria de tres segundos.",
      "why": "Recuerdan cosas durante meses, como la hora de las comidas."
    },
    {
      "why": "Reaccionan al movimiento de la capa, no a su color.",
      "text": "Los alcistas cargan porque ven rojo."
    },
    {
      "text": "Un rayo nunca cae dos veces en el mismo lugar.",
      "why": "Los grandes edificios de gran altura sufren daños varias veces al año."
    },
    {
      "why": "El vidrio no fluye a escala humana. Los viejos cristales de las ventanas simplemente estaban hechos de manera desigual.",
      "text": "El cristal de las ventanas viejas tiene goteras: por eso es más grueso en la parte inferior."
    },
    {
      "text": "Hace calor en verano porque la Tierra está más cerca del Sol.",
      "why": "Es la inclinación del eje de la Tierra lo que cambia las estaciones. La Tierra está aún más cerca del Sol a principios de enero."
    },
    {
      "text": "Wi-Fi significa \"Fidelidad inalámbrica\".",
      "why": "El nombre lo inventó una agencia de marketing y no significa nada en absoluto."
    },
    {
      "text": "El lenguaje Python debe su nombre a la serpiente.",
      "why": "Su creador le puso el nombre de Monty Python, un grupo de comediantes británicos."
    },
    {
      "why": "Solo borra el historial de su dispositivo. El proveedor de servicios y los sitios siempre ven su conexión.",
      "text": "La navegación privada te hace invisible para tu proveedor de servicios de Internet."
    },
    {
      "text": "Un antivirus es suficiente para estar 100% protegido.",
      "why": "Es una ayuda, no un escudo mágico. Las actualizaciones y la precaución siguen siendo esenciales."
    },
    {
      "text": "Las computadoras Apple no pueden contraer virus.",
      "why": "Existe malware para todos los sistemas, incluido macOS."
    },
    {
      "text": "Un mensaje que proviene de una dirección que conoces necesariamente está escrito por esa persona.",
      "why": "La dirección puede ser imitada o la cuenta pirateada. En caso de duda preguntar por otro medio."
    },
    {
      "why": "Ganancias por longitud: 25 caracteres ofrecen muchas más combinaciones que 6, incluso con símbolos.",
      "text": "Una contraseña de 6 caracteres con símbolos es más segura que una frase de 25 caracteres."
    },
    {
      "text": "Los camaleones cambian de color sólo para camuflarse.",
      "why": "También cambian de color para comunicar su estado de ánimo y regular su temperatura."
    },
    {
      "why": "La extensión final importa: “.exe” es un programa. Las dobles extensiones se utilizan para engañar.",
      "text": "Un archivo llamado “photo.jpg.exe” es necesariamente una imagen."
    }
  ],
  "pt": [
    {
      "why": "Dois corações enviam sangue para as guelras, o terceiro para o resto do corpo.",
      "text": "Um polvo tem três corações."
    },
    {
      "why": "Vênus gira muito lentamente (cerca de 243 dias terrestres) e circunda o Sol em cerca de 225 dias.",
      "text": "Em Vênus, um dia dura mais que um ano."
    },
    {
      "why": "Uma verdadeira baga vem de uma única flor e guarda dentro suas sementes: é o caso da banana, não do morango.",
      "text": "Para os botânicos, a banana é uma baga, mas o morango não."
    },
    {
      "text": "A Torre Eiffel é um pouco mais alta no verão do que no inverno.",
      "why": "O metal se expande com o calor: a torre pode ganhar cerca de quinze centímetros."
    },
    {
      "why": "O formato do intestino dá cubos, que não rolam e marcam seu território.",
      "text": "Os wombats fazem excrementos em forma de cubo."
    },
    {
      "why": "O ar atravessado por um raio pode atingir cerca de 30.000°C, em comparação com cerca de 5.500°C da superfície do Sol.",
      "text": "Um raio pode ser mais quente que a superfície do Sol."
    },
    {
      "why": "Falta-lhes um receptor doce: não sentem esse sabor.",
      "text": "Os gatos não percebem o sabor doce."
    },
    {
      "why": "Está localizado na parte frontal do corpo, o cefalotórax.",
      "text": "O coração de um camarão está na sua cabeça."
    },
    {
      "why": "Eles são muito mais longos.",
      "text": "As girafas têm sete vértebras no pescoço, como os humanos."
    },
    {
      "text": "O maior deserto do mundo é a Antártica.",
      "why": "Um deserto é definido pela falta de precipitação, não pelo calor: a Antártida é a maior."
    },
    {
      "text": "As abelhas mostram onde encontrar flores dançando.",
      "why": "A “dança do movimento” dá direção e distância à comida."
    },
    {
      "text": "Os flamingos nascem cinzentos ou brancos.",
      "why": "Sua cor rosa vem dos pigmentos da comida, que comem aos poucos."
    },
    {
      "text": "A Lua está se afastando da Terra cerca de 4 centímetros por ano.",
      "why": "As medições a laser confirmam isso: aproximadamente 3,8 cm por ano."
    },
    {
      "text": "Um byte contém 8 bits.",
      "why": "1 byte = 8 bits, ou seja, 256 valores possíveis (de 0 a 255)."
    },
    {
      "text": "O “s” em https significa “seguro”.",
      "why": "Indica que a conexão está criptografada, por isso é difícil de espionar no caminho."
    },
    {
      "text": "A primeira mensagem da rede ARPANET, em 1969, parou após as letras “LO”.",
      "why": "O sistema travou enquanto o “LOGIN” estava sendo enviado: tornou-se uma anedota famosa."
    },
    {
      "text": "Uma mariposa presa em um computador de Harvard em 1947 deu origem a uma famosa história de “bug”.",
      "why": "O inseto ficou registrado no diário de bordo com a menção de “primeiro caso real do bicho”. A palavra já existia antes."
    },
    {
      "text": "O bloqueio do navegador não prova que o site seja honesto.",
      "why": "Diz apenas que a conexão está criptografada. Um site pirata também pode ter um cadeado."
    },
    {
      "text": "Uma frase com várias palavras costuma ser mais forte do que uma palavra curta com um símbolo.",
      "why": "O comprimento é muito importante: há muito mais combinações para experimentar."
    },
    {
      "why": "O hacker também precisa do segundo elemento (código, aplicativo, chave), que ele não possui.",
      "text": "A autenticação dupla protege sua conta mesmo que sua senha tenha sido roubada."
    },
    {
      "text": "Os avestruzes enterram a cabeça na areia quando estão com medo.",
      "why": "Eles fogem ou deitam-se no chão. A ideia vem da maneira como eles devolvem os ovos ao ninho."
    },
    {
      "text": "Usamos apenas 10% do nosso cérebro.",
      "why": "Usamos todo o cérebro, em momentos diferentes, até mesmo durante o sono."
    },
    {
      "why": "É muito fino e muito distante: mesmo em órbita baixa, é muito difícil de detectar.",
      "text": "A Grande Muralha da China pode ser vista a olho nu da Lua."
    },
    {
      "text": "Os morcegos são cegos.",
      "why": "Eles veem e também usam a ecolocalização para se orientar no escuro."
    },
    {
      "text": "Goldfish tem memória de três segundos.",
      "why": "Eles se lembram de coisas durante meses, como os horários das refeições."
    },
    {
      "text": "Os touros atacam porque veem o vermelho.",
      "why": "Eles reagem ao movimento da capa, não à sua cor."
    },
    {
      "why": "Prédios grandes e altos são atingidos várias vezes por ano.",
      "text": "O raio nunca atinge o mesmo lugar duas vezes."
    },
    {
      "text": "O vidro das janelas antigas vazou: por isso é mais grosso embaixo.",
      "why": "O vidro não flui em escala humana. As vidraças antigas eram simplesmente feitas de maneira irregular."
    },
    {
      "text": "Faz calor no verão porque a Terra está mais próxima do Sol.",
      "why": "É a inclinação do eixo da Terra que muda as estações. A Terra está ainda mais próxima do Sol no início de janeiro."
    },
    {
      "text": "Wi-Fi significa “Fidelidade sem fio”.",
      "why": "O nome foi inventado por uma agência de marketing e não significa absolutamente nada."
    },
    {
      "text": "A linguagem Python deve seu nome à cobra.",
      "why": "Seu criador deu-lhe o nome de Monty Python, uma trupe de comediantes britânicos."
    },
    {
      "text": "A navegação privada torna você invisível para o seu provedor de serviços de Internet.",
      "why": "Ele apenas limpa o histórico do seu dispositivo. O provedor de serviços e os sites sempre veem sua conexão."
    },
    {
      "why": "É uma ajuda, não um escudo mágico. Atualizações e cautela continuam essenciais.",
      "text": "Basta um antivírus para estar 100% protegido."
    },
    {
      "why": "Existe malware para todos os sistemas, incluindo macOS.",
      "text": "Os computadores Apple não podem pegar vírus."
    },
    {
      "text": "Uma mensagem que vem de um endereço que você conhece é necessariamente escrita por essa pessoa.",
      "why": "O endereço pode ser imitado ou a conta hackeada. Em caso de dúvida, pergunte por outro meio."
    },
    {
      "text": "Uma senha de 6 caracteres com símbolos é mais segura do que uma frase de 25 caracteres.",
      "why": "Ganhos por comprimento: 25 caracteres oferecem muito mais combinações do que 6, mesmo com símbolos."
    },
    {
      "text": "Os camaleões mudam de cor apenas para se camuflarem.",
      "why": "Eles também mudam de cor para comunicar seu humor e regular sua temperatura."
    },
    {
      "text": "Um arquivo chamado “photo.jpg.exe” é necessariamente uma imagem.",
      "why": "A extensão final é importante: “.exe” é um programa. Extensões duplas são usadas para enganar."
    }
  ],
  "de": [
    {
      "text": "Ein Oktopus hat drei Herzen.",
      "why": "Zwei Herzen leiten Blut zu den Kiemen, das dritte zum Rest des Körpers."
    },
    {
      "text": "Auf der Venus dauert ein Tag länger als ein Jahr.",
      "why": "Venus dreht sich sehr langsam (ungefähr 243 Erdentage) und umkreist die Sonne in ungefähr 225 Tagen."
    },
    {
      "text": "Für Botaniker ist die Banane eine Beere, die Erdbeere jedoch nicht.",
      "why": "Eine echte Beere entsteht aus einer einzigen Blüte und behält ihre Samen im Inneren: Dies ist bei der Banane der Fall, nicht bei der Erdbeere."
    },
    {
      "why": "Durch die Hitze dehnt sich das Metall aus: Der Turm kann etwa fünfzehn Zentimeter an Gewicht gewinnen.",
      "text": "Der Eiffelturm ist im Sommer etwas höher als im Winter."
    },
    {
      "text": "Wombats produzieren würfelförmigen Kot.",
      "why": "Die Form ihres Darms ergibt Würfel, die nicht rollen und ihr Revier markieren."
    },
    {
      "why": "Die von einem Blitz durchströmte Luft kann etwa 30.000 °C erreichen, verglichen mit etwa 5.500 °C auf der Sonnenoberfläche.",
      "text": "Ein Blitz kann heißer sein als die Sonnenoberfläche."
    },
    {
      "why": "Ihnen fehlt ein Süßrezeptor: Sie schmecken diesen Geschmack nicht.",
      "text": "Katzen nehmen den süßen Geschmack nicht wahr."
    },
    {
      "text": "Das Herz einer Garnele steckt in ihrem Kopf.",
      "why": "Es befindet sich im vorderen Teil des Körpers, dem Cephalothorax."
    },
    {
      "why": "Sie sind einfach viel länger.",
      "text": "Giraffen haben wie Menschen sieben Halswirbel."
    },
    {
      "text": "Die größte Wüste der Welt ist die Antarktis.",
      "why": "Eine Wüste wird durch den Mangel an Niederschlägen definiert, nicht durch die Hitze: Die Antarktis ist die größte."
    },
    {
      "text": "Bienen zeigen tanzend, wo es Blumen gibt.",
      "why": "Der „Wackeltanz“ gibt dem Essen Richtung und Abstand vor."
    },
    {
      "why": "Ihre rosa Farbe entsteht durch die Pigmente in ihrer Nahrung, die sie nach und nach verzehren.",
      "text": "Flamingos werden grau oder weiß geboren."
    },
    {
      "text": "Der Mond entfernt sich pro Jahr etwa 4 Zentimeter von der Erde.",
      "why": "Lasermessungen bestätigen dies: etwa 3,8 cm pro Jahr."
    },
    {
      "text": "Ein Byte enthält 8 Bits.",
      "why": "1 Byte = 8 Bit, also 256 mögliche Werte (von 0 bis 255)."
    },
    {
      "text": "Das „s“ in https bedeutet „sicher“.",
      "why": "Es zeigt an, dass die Verbindung verschlüsselt ist und daher unterwegs nur schwer auszuspionieren ist."
    },
    {
      "text": "Die allererste Nachricht aus dem ARPANET-Netzwerk im Jahr 1969 endete nach den Buchstaben „LO“.",
      "why": "Beim Senden von „LOGIN“ stürzte das System ab: Daraus wurde eine berühmte Anekdote."
    },
    {
      "text": "Eine Motte, die 1947 in einem Harvard-Computer feststeckte, löste eine berühmte „Käfer“-Geschichte aus.",
      "why": "Das Insekt wurde im Logbuch mit der Erwähnung des „ersten echten Falles des Käfers“ festgehalten. Das Wort existierte schon vorher."
    },
    {
      "why": "Es steht nur, dass die Verbindung verschlüsselt ist. Eine Piratenseite kann auch ein Vorhängeschloss haben.",
      "text": "Die Browsersperre beweist nicht, dass die Website ehrlich ist."
    },
    {
      "why": "Die Länge ist sehr wichtig: Es gibt noch viel mehr Kombinationen, die man ausprobieren kann.",
      "text": "Ein Satz mit mehreren Wörtern ist oft stärker als ein kurzes Wort mit einem Symbol."
    },
    {
      "text": "Die doppelte Authentifizierung schützt Ihr Konto, selbst wenn Ihr Passwort gestohlen wurde.",
      "why": "Der Hacker benötigt auch das zweite Element (Code, App, Schlüssel), das er nicht hat."
    },
    {
      "text": "Strauße stecken ihren Kopf in den Sand, wenn sie Angst haben.",
      "why": "Sie laufen weg oder liegen auf dem Boden. Die Idee kommt von ihrer Art, ihre Eier ins Nest zurückzubringen."
    },
    {
      "text": "Wir nutzen nur 10 % unseres Gehirns.",
      "why": "Wir nutzen das gesamte Gehirn zu unterschiedlichen Zeiten, sogar im Schlaf."
    },
    {
      "text": "Die Chinesische Mauer ist vom Mond aus mit bloßem Auge zu erkennen.",
      "why": "Es ist viel zu dünn und zu weit entfernt: Selbst aus einer niedrigen Umlaufbahn ist es sehr schwer zu erkennen."
    },
    {
      "why": "Sie sehen, und sie nutzen die Echoortung auch, um sich im Dunkeln zurechtzufinden.",
      "text": "Fledermäuse sind blind."
    },
    {
      "why": "Sie erinnern sich monatelang an Dinge, zum Beispiel an Essenszeiten.",
      "text": "Goldfische haben ein Gedächtnis von drei Sekunden."
    },
    {
      "why": "Sie reagieren auf die Bewegung des Umhangs, nicht auf seine Farbe.",
      "text": "Die Bullen greifen an, weil sie Rot sehen."
    },
    {
      "text": "Ein Blitz schlägt nie zweimal an derselben Stelle ein.",
      "why": "Mehrmals im Jahr werden große Hochhäuser getroffen."
    },
    {
      "why": "Glas fließt nicht im menschlichen Maßstab. Alte Fensterscheiben waren einfach ungleichmäßig gefertigt.",
      "text": "Das Glas der alten Fenster ist undicht, deshalb ist es unten dicker."
    },
    {
      "text": "Im Sommer ist es heiß, weil die Erde näher an der Sonne ist.",
      "why": "Es ist die Neigung der Erdachse, die die Jahreszeiten verändert. Anfang Januar ist die Erde noch näher an der Sonne."
    },
    {
      "why": "Der Name wurde von einer Marketingagentur erfunden und bedeutet überhaupt nichts.",
      "text": "Wi-Fi bedeutet „Wireless Fidelity“."
    },
    {
      "text": "Die Python-Sprache verdankt ihren Namen der Schlange.",
      "why": "Sein Schöpfer benannte es nach Monty Python, einer Truppe britischer Komiker."
    },
    {
      "text": "Durch privates Surfen sind Sie für Ihren Internetdienstanbieter unsichtbar.",
      "why": "Es löscht nur den Verlauf auf Ihrem Gerät. Der Dienstanbieter und die Websites sehen immer Ihre Verbindung."
    },
    {
      "text": "Ein Antivirenprogramm reicht aus, um 100 % geschützt zu sein.",
      "why": "Es ist ein Hilfsmittel, kein magischer Schutzschild. Aktualisierungen und Vorsicht bleiben weiterhin unerlässlich."
    },
    {
      "text": "Apple-Computer können keine Viren bekommen.",
      "why": "Es gibt Malware für alle Systeme, auch für macOS."
    },
    {
      "text": "Eine Nachricht, die von einer Ihnen bekannten Adresse stammt, wurde zwangsläufig von dieser Person verfasst.",
      "why": "Die Adresse kann nachgeahmt oder der Account gehackt werden. Im Zweifelsfall fragen Sie auf anderem Wege nach."
    },
    {
      "text": "Ein 6-stelliges Passwort mit Symbolen ist sicherer als ein 25-stelliger Satz.",
      "why": "Länge gewinnt: 25 Zeichen bieten viel mehr Kombinationen als 6, selbst mit Symbolen."
    },
    {
      "text": "Chamäleons ändern ihre Farbe nur, um sich zu tarnen.",
      "why": "Sie ändern auch ihre Farbe, um ihre Stimmung zu kommunizieren und ihre Temperatur zu regulieren."
    },
    {
      "text": "Eine Datei mit dem Namen „photo.jpg.exe“ ist zwangsläufig ein Bild.",
      "why": "Die letzte Erweiterung ist wichtig: „.exe“ ist ein Programm. Doppelte Erweiterungen dienen der Täuschung."
    }
  ],
  "it": [
    {
      "text": "Un polipo ha tre cuori.",
      "why": "Due cuori mandano il sangue alle branchie, il terzo al resto del corpo."
    },
    {
      "why": "Venere ruota molto lentamente (circa 243 giorni terrestri) e circonda il Sole in circa 225 giorni.",
      "text": "Su Venere un giorno dura più di un anno."
    },
    {
      "text": "Per i botanici la banana è una bacca, ma la fragola no.",
      "why": "Una vera bacca nasce da un unico fiore e conserva al suo interno i suoi semi: è il caso della banana, non della fragola."
    },
    {
      "text": "La Torre Eiffel è un po' più alta in estate che in inverno.",
      "why": "Il metallo si dilata con il calore: la torre può guadagnare circa quindici centimetri."
    },
    {
      "text": "I vombati producono escrementi a forma di cubo.",
      "why": "La forma del loro intestino dà origine a cubetti che non rotolano e segnano il loro territorio."
    },
    {
      "why": "L'aria attraversata da un fulmine può raggiungere circa 30.000°C, contro i circa 5.500°C della superficie del Sole.",
      "text": "Un fulmine può essere più caldo della superficie del Sole."
    },
    {
      "text": "I gatti non percepiscono il sapore dolce.",
      "why": "Mancano di un recettore dolce: non sentono questo sapore."
    },
    {
      "text": "Il cuore di un gambero è nella sua testa.",
      "why": "Si trova nella parte anteriore del corpo, il cefalotorace."
    },
    {
      "why": "Sono solo molto più lunghi.",
      "text": "Le giraffe hanno sette vertebre nel collo, come gli umani."
    },
    {
      "text": "Il deserto più grande del mondo è l'Antartide.",
      "why": "Un deserto è definito dalla mancanza di precipitazioni, non dal caldo: l'Antartide è il più grande."
    },
    {
      "text": "Le api mostrano dove trovare i fiori ballando.",
      "why": "La “danza oscillante” dà direzione e distanza al cibo."
    },
    {
      "text": "I fenicotteri nascono grigi o bianchi.",
      "why": "Il loro colore rosa è dovuto ai pigmenti contenuti nel cibo che mangiano poco a poco."
    },
    {
      "why": "Le misurazioni laser lo confermano: circa 3,8 cm ogni anno.",
      "text": "La Luna si allontana dalla Terra di circa 4 centimetri all'anno."
    },
    {
      "text": "Un byte contiene 8 bit.",
      "why": "1 byte = 8 bit, ovvero 256 valori possibili (da 0 a 255)."
    },
    {
      "text": "La “s” in https significa “sicuro”.",
      "why": "Indica che la connessione è crittografata, quindi difficile da spiare lungo il percorso."
    },
    {
      "text": "Il primo messaggio proveniente dalla rete ARPANET, nel 1969, terminava con le lettere “LO”.",
      "why": "Il sistema si è bloccato durante l'invio del “LOGIN”: è diventato un aneddoto famoso."
    },
    {
      "text": "Una falena bloccata in un computer di Harvard nel 1947 diede origine a una famosa storia di “bug”.",
      "why": "L'insetto è stato inserito nel diario di bordo con la menzione del “primo vero caso di insetto”. La parola esisteva già prima."
    },
    {
      "text": "Il blocco del browser non dimostra che il sito sia onesto.",
      "why": "Dice solo che la connessione è crittografata. Un sito pirata può anche avere un lucchetto."
    },
    {
      "text": "Una frase composta da più parole è spesso più forte di una parola breve con un simbolo.",
      "why": "La lunghezza conta molto: ci sono molte più combinazioni da provare."
    },
    {
      "text": "La doppia autenticazione protegge il tuo account anche se la tua password è stata rubata.",
      "why": "L'hacker ha bisogno anche del secondo elemento (codice, app, chiave), che non possiede."
    },
    {
      "why": "Fuggono o si stendono a terra. L'idea nasce dal loro modo di rimettere le uova nel nido.",
      "text": "Gli struzzi nascondono la testa nella sabbia quando hanno paura."
    },
    {
      "why": "Usiamo tutto il cervello, in momenti diversi, anche durante il sonno.",
      "text": "Usiamo solo il 10% del nostro cervello."
    },
    {
      "text": "La Grande Muraglia Cinese può essere vista ad occhio nudo dalla Luna.",
      "why": "È troppo sottile e troppo lontano: anche dall'orbita bassa è molto difficile da individuare."
    },
    {
      "why": "Vedono e usano anche l'ecolocalizzazione per orientarsi nell'oscurità.",
      "text": "I pipistrelli sono ciechi."
    },
    {
      "text": "I pesci rossi hanno una memoria di tre secondi.",
      "why": "Ricordano le cose per mesi, come l'ora dei pasti."
    },
    {
      "text": "I tori caricano perché vedono il rosso.",
      "why": "Reagiscono al movimento del mantello, non al suo colore."
    },
    {
      "text": "Il fulmine non colpisce mai due volte nello stesso posto.",
      "why": "I grandi edifici a molti piani vengono colpiti più volte all’anno."
    },
    {
      "text": "Il vetro delle vecchie finestre perde: ecco perché è più spesso nella parte inferiore.",
      "why": "Il vetro non scorre a misura d’uomo. I vecchi vetri delle finestre erano semplicemente realizzati in modo non uniforme."
    },
    {
      "why": "È l'inclinazione dell'asse terrestre che cambia le stagioni. La Terra è ancora più vicina al Sole all'inizio di gennaio.",
      "text": "Fa caldo d'estate perché la Terra è più vicina al Sole."
    },
    {
      "text": "Wi-Fi significa “fedeltà wireless”.",
      "why": "Il nome è stato inventato da un'agenzia di marketing e non significa nulla."
    },
    {
      "text": "Il linguaggio Python deve il suo nome al serpente.",
      "why": "Il suo creatore lo ha chiamato in onore dei Monty Python, una troupe di comici britannici."
    },
    {
      "why": "Cancella solo la cronologia sul tuo dispositivo. Il fornitore di servizi e i siti vedono sempre la tua connessione.",
      "text": "La navigazione privata ti rende invisibile al tuo fornitore di servizi Internet."
    },
    {
      "text": "Basta un antivirus per essere protetti al 100%.",
      "why": "È un aiuto, non uno scudo magico. Aggiornamenti e cautela restano essenziali."
    },
    {
      "why": "Esistono malware per tutti i sistemi, incluso macOS.",
      "text": "I computer Apple non possono prendere virus."
    },
    {
      "why": "L'indirizzo può essere imitato o l'account violato. In caso di dubbi, chiedere con un altro mezzo.",
      "text": "Un messaggio che proviene da un indirizzo che conosci è necessariamente scritto da quella persona."
    },
    {
      "why": "La lunghezza vince: 25 caratteri offrono molte più combinazioni di 6, anche con i simboli.",
      "text": "Una password di 6 caratteri con simboli è più sicura di una frase di 25 caratteri."
    },
    {
      "text": "I camaleonti cambiano colore solo per mimetizzarsi.",
      "why": "Cambiano anche colore per comunicare il loro umore e per regolare la loro temperatura."
    },
    {
      "text": "Un file denominato \"photo.jpg.exe\" è necessariamente un'immagine.",
      "why": "L'estensione finale è importante: “.exe” è un programma. Le doppie estensioni servono per ingannare."
    }
  ],
  "nl": [
    {
      "text": "Een octopus heeft drie harten.",
      "why": "Twee harten sturen bloed naar de kieuwen, het derde naar de rest van het lichaam."
    },
    {
      "text": "Op Venus duurt een dag langer dan een jaar.",
      "why": "Venus roteert heel langzaam (ongeveer 243 aardse dagen) en draait in ongeveer 225 dagen rond de zon."
    },
    {
      "why": "Een echte bes komt voort uit één enkele bloem en houdt de zaden erin: dit is het geval bij de banaan, niet bij de aardbei.",
      "text": "Voor botanici is de banaan een bes, maar de aardbei niet."
    },
    {
      "text": "De Eiffeltoren is in de zomer iets hoger dan in de winter.",
      "why": "Door de hitte zet het metaal uit: de toren kan zo’n vijftien centimeter winnen."
    },
    {
      "text": "Wombats maken kubusvormige uitwerpselen.",
      "why": "De vorm van hun darm geeft kubussen, die niet rollen en hun territorium markeren."
    },
    {
      "why": "De lucht waar een bliksemschicht doorheen gaat, kan een temperatuur van ongeveer 30.000°C bereiken, vergeleken met ongeveer 5.500°C voor het oppervlak van de zon.",
      "text": "Een bliksemschicht kan heter zijn dan het oppervlak van de zon."
    },
    {
      "text": "Katten nemen de zoete smaak niet waar.",
      "why": "Ze missen een zoete receptor: ze proeven deze smaak niet."
    },
    {
      "why": "Het bevindt zich in het voorste deel van het lichaam, de cephalothorax.",
      "text": "Het hart van een garnaal zit in zijn kop."
    },
    {
      "text": "Giraffen hebben, net als mensen, zeven wervels in hun nek.",
      "why": "Ze zijn alleen veel langer."
    },
    {
      "why": "Een woestijn wordt gedefinieerd door het gebrek aan neerslag, niet door de hitte: Antarctica is het grootste.",
      "text": "De grootste woestijn ter wereld is Antarctica."
    },
    {
      "text": "Bijen laten al dansend zien waar ze bloemen kunnen vinden.",
      "why": "De ‘wiebeldans’ geeft richting en afstand aan het eten."
    },
    {
      "text": "Flamingo's worden grijs of wit geboren.",
      "why": "Hun roze kleur komt van de pigmenten in hun voedsel, die ze beetje bij beetje eten."
    },
    {
      "text": "De maan beweegt zich ongeveer 4 centimeter per jaar van de aarde af.",
      "why": "Lasermetingen bevestigen dit: ongeveer 3,8 cm per jaar."
    },
    {
      "text": "Een byte bevat 8 bits.",
      "why": "1 byte = 8 bits, d.w.z. 256 mogelijke waarden (van 0 tot 255)."
    },
    {
      "text": "De ‘s’ in https betekent ‘veilig’.",
      "why": "Het geeft aan dat de verbinding gecodeerd is, dus onderweg moeilijk te bespioneren."
    },
    {
      "text": "Het allereerste bericht van het ARPANET-netwerk, in 1969, stopte na de letters “LO”.",
      "why": "Het systeem crashte terwijl “LOGIN” werd verzonden: het werd een bekende anekdote."
    },
    {
      "text": "Een mot die in 1947 in een Harvard-computer vastzat, gaf aanleiding tot een beroemd 'bug'-verhaal.",
      "why": "Het insect werd in het logboek geplakt met de vermelding van het “eerste echte geval van de bug”. Het woord bestond al eerder."
    },
    {
      "text": "De browservergrendeling bewijst niet dat de site eerlijk is.",
      "why": "Er staat alleen dat de verbinding gecodeerd is. Een piratensite kan ook een hangslot hebben."
    },
    {
      "text": "Een zin van meerdere woorden is vaak sterker dan een kort woord met een symbool.",
      "why": "Lengte is erg belangrijk: er zijn nog veel meer combinaties om te proberen."
    },
    {
      "text": "Dubbele authenticatie beschermt uw account, zelfs als uw wachtwoord is gestolen.",
      "why": "De hacker heeft ook het tweede element (code, app, sleutel) nodig, dat hij niet heeft."
    },
    {
      "text": "Struisvogels steken hun kop in het zand als ze bang zijn.",
      "why": "Ze rennen weg of gaan op de grond liggen. Het idee komt van hun manier om hun eieren terug in het nest te leggen."
    },
    {
      "why": "We gebruiken het hele brein, op verschillende tijdstippen, zelfs tijdens de slaap.",
      "text": "We gebruiken slechts 10% van onze hersenen."
    },
    {
      "text": "De Grote Muur van China is vanaf de maan met het blote oog te zien.",
      "why": "Het is veel te dun en te ver weg: zelfs vanuit een lage baan is het erg moeilijk te herkennen."
    },
    {
      "why": "Ze zien, en ze gebruiken ook echolocatie om hun weg in het donker te vinden.",
      "text": "Vleermuizen zijn blind."
    },
    {
      "text": "Goudvissen hebben een geheugen van drie seconden.",
      "why": "Ze onthouden dingen maandenlang, zoals de maaltijden."
    },
    {
      "why": "Ze reageren op de beweging van de cape, niet op de kleur ervan.",
      "text": "De stieren vallen aan omdat ze rood zien."
    },
    {
      "text": "Bliksem slaat nooit tweemaal op dezelfde plek in.",
      "why": "Grote, hoge gebouwen worden meerdere keren per jaar getroffen."
    },
    {
      "why": "Glas vloeit niet op menselijke schaal. Oude ruiten waren simpelweg ongelijkmatig gemaakt.",
      "text": "Het glas van de oude ramen is gaan lekken: daardoor is het aan de onderkant dikker."
    },
    {
      "why": "Het is de kanteling van de aardas die de seizoenen verandert. Begin januari staat de aarde nog dichter bij de zon.",
      "text": "In de zomer is het warm omdat de aarde dichter bij de zon staat."
    },
    {
      "text": "Wi-Fi betekent “Wireless Fidelity”.",
      "why": "De naam is bedacht door een marketingbureau en betekent helemaal niets."
    },
    {
      "why": "De maker noemde het naar Monty Python, een groep Britse komieken.",
      "text": "De Python-taal dankt zijn naam aan de slang."
    },
    {
      "why": "Het wist alleen de geschiedenis op uw apparaat. De serviceprovider en sites zien altijd uw verbinding.",
      "text": "Privé browsen maakt u onzichtbaar voor uw internetprovider."
    },
    {
      "text": "Een antivirusprogramma is voldoende om 100% beschermd te zijn.",
      "why": "Het is een hulpmiddel, geen magisch schild. Updates en voorzichtigheid blijven essentieel."
    },
    {
      "text": "Apple-computers kunnen geen virussen krijgen.",
      "why": "Er is malware voor alle systemen, inclusief macOS."
    },
    {
      "text": "Een bericht dat afkomstig is van een adres dat u kent, is noodzakelijkerwijs door die persoon geschreven.",
      "why": "Het adres kan worden nagebootst of het account kan worden gehackt. Als u twijfelt, vraag het dan op een andere manier."
    },
    {
      "text": "Een wachtwoord van 6 tekens met symbolen is veiliger dan een zin van 25 tekens.",
      "why": "Lengtewinst: 25 karakters bieden veel meer combinaties dan 6, zelfs met symbolen."
    },
    {
      "text": "Kameleons veranderen alleen van kleur om zichzelf te camoufleren.",
      "why": "Ze veranderen ook van kleur om hun humeur over te brengen en hun temperatuur te reguleren."
    },
    {
      "why": "De uiteindelijke extensie is van belang: “.exe” is een programma. Dubbele extensies worden gebruikt om te misleiden.",
      "text": "Een bestand met de naam “photo.jpg.exe” is noodzakelijkerwijs een afbeelding."
    }
  ],
  "pl": [
    {
      "why": "Dwa serca wysyłają krew do skrzeli, trzecie do reszty ciała.",
      "text": "Ośmiornica ma trzy serca."
    },
    {
      "why": "Wenus obraca się bardzo powoli (około 243 ziemskich dni) i okrąża Słońce w około 225 dni.",
      "text": "Na Wenus dzień trwa dłużej niż rok."
    },
    {
      "text": "Dla botaników banan jest jagodą, ale truskawka nie.",
      "why": "Prawdziwa jagoda powstaje z pojedynczego kwiatu i przechowuje nasiona w środku: tak jest w przypadku banana, a nie truskawki."
    },
    {
      "text": "Wieża Eiffla jest nieco wyższa latem niż zimą.",
      "why": "Metal rozszerza się pod wpływem ciepła: wieża może zyskać około piętnastu centymetrów."
    },
    {
      "text": "Wombaty produkują odchody w kształcie sześcianów.",
      "why": "Kształt ich jelit daje kostki, które nie toczą się i nie zaznaczają swojego terytorium."
    },
    {
      "text": "Piorun może być gorętszy niż powierzchnia Słońca.",
      "why": "Powietrze, przez które przechodzi piorun, może osiągnąć temperaturę około 30 000°C w porównaniu z około 5500°C na powierzchni Słońca."
    },
    {
      "why": "Brakuje im receptora słodyczy: nie czują tego smaku.",
      "text": "Koty nie wyczuwają słodkiego smaku."
    },
    {
      "text": "Serce krewetki jest w jej głowie.",
      "why": "Znajduje się w przedniej części ciała, w głowotułów."
    },
    {
      "text": "Żyrafy, podobnie jak ludzie, mają siedem kręgów na szyi.",
      "why": "Są po prostu dużo dłuższe."
    },
    {
      "why": "Pustynię definiuje brak opadów, a nie upał: Antarktyda jest największa.",
      "text": "Największą pustynią na świecie jest Antarktyda."
    },
    {
      "why": "„Taniec poruszania się” nadaje kierunek i dystans do jedzenia.",
      "text": "Pszczoły pokazują, gdzie znaleźć kwiaty, tańcząc."
    },
    {
      "why": "Ich różowy kolor wynika z pigmentów znajdujących się w pożywieniu, które zjadają stopniowo.",
      "text": "Flamingi rodzą się szare lub białe."
    },
    {
      "why": "Potwierdzają to pomiary laserowe: około 3,8 cm rocznie.",
      "text": "Księżyc oddala się od Ziemi o około 4 centymetry rocznie."
    },
    {
      "why": "1 bajt = 8 bitów, czyli 256 możliwych wartości (od 0 do 255).",
      "text": "Bajt zawiera 8 bitów."
    },
    {
      "why": "Wskazuje, że połączenie jest szyfrowane, więc trudno je prześledzić po drodze.",
      "text": "Litera „s” w https oznacza „bezpieczny”."
    },
    {
      "why": "System uległ awarii podczas wysyłania „LOGIN”: stało się to słynną anegdotą.",
      "text": "Pierwsza wiadomość z sieci ARPANET w 1969 roku kończyła się na literach „LO”."
    },
    {
      "text": "Ćma, która utknęła w komputerze Harvarda w 1947 r., dała początek słynnej historii o „błędzie”.",
      "why": "Owad utknął w dzienniku pokładowym z wzmianką o „pierwszym prawdziwym przypadku pluskwy”. Słowo to istniało już wcześniej."
    },
    {
      "text": "Blokada przeglądarki nie świadczy o uczciwości witryny.",
      "why": "Mówi tylko, że połączenie jest szyfrowane. Strona piracka może również zawierać kłódkę."
    },
    {
      "text": "Zdanie składające się z wielu słów jest często silniejsze niż krótkie słowo z symbolem.",
      "why": "Długość ma ogromne znaczenie: jest o wiele więcej kombinacji do wypróbowania."
    },
    {
      "text": "Podwójne uwierzytelnienie chroni Twoje konto, nawet jeśli Twoje hasło zostało skradzione.",
      "why": "Haker potrzebuje także drugiego elementu (kodu, aplikacji, klucza), którego nie posiada."
    },
    {
      "why": "Uciekają lub leżą na ziemi. Pomysł wziął się z ich sposobu zwracania jaj do gniazda.",
      "text": "Strusie, gdy się boją, chowają głowę w piasek."
    },
    {
      "why": "Używamy całego mózgu w różnych momentach, nawet podczas snu.",
      "text": "Używamy tylko 10% naszego mózgu."
    },
    {
      "why": "Jest o wiele za cienka i za daleko: nawet z niskiej orbity bardzo trudno ją dostrzec.",
      "text": "Wielki Mur Chiński można zobaczyć gołym okiem z Księżyca."
    },
    {
      "text": "Nietoperze są ślepe.",
      "why": "Widzą, a także korzystają z echolokacji, aby odnaleźć drogę w ciemności."
    },
    {
      "text": "Złota rybka ma pamięć trzech sekund.",
      "why": "Zapamiętują rzeczy miesiącami, na przykład godziny posiłków."
    },
    {
      "text": "Byki szarżują, bo widzą kolor czerwony.",
      "why": "Reagują na ruch peleryny, a nie na jej kolor."
    },
    {
      "why": "Duże, wysokie budynki są atakowane kilka razy w roku.",
      "text": "Piorun nigdy nie uderza dwa razy w to samo miejsce."
    },
    {
      "text": "Szyba w starych oknach przeciekała: dlatego jest grubsza u dołu.",
      "why": "Szkło nie płynie na ludzką skalę. Stare szyby okienne były po prostu nierówno wykonane."
    },
    {
      "text": "Latem jest gorąco, ponieważ Ziemia znajduje się bliżej Słońca.",
      "why": "To nachylenie osi Ziemi zmienia pory roku. Na początku stycznia Ziemia jest jeszcze bliżej Słońca."
    },
    {
      "why": "Nazwa została wymyślona przez agencję marketingową i nic nie znaczy.",
      "text": "Wi-Fi oznacza „Wierność bezprzewodową”."
    },
    {
      "text": "Język Python swoją nazwę zawdzięcza wężowi.",
      "why": "Twórca nazwał go na cześć grupy brytyjskich komików Monty Pythona."
    },
    {
      "text": "Przeglądanie prywatne sprawia, że ​​jesteś niewidoczny dla swojego dostawcy usług internetowych.",
      "why": "Usuwa tylko historię na Twoim urządzeniu. Dostawca usług i witryny zawsze widzą Twoje połączenie."
    },
    {
      "text": "Aby zapewnić 100% ochronę, wystarczy antywirus.",
      "why": "To pomoc, a nie magiczna tarcza. Aktualizacje i ostrożność są nadal niezbędne."
    },
    {
      "why": "Istnieje złośliwe oprogramowanie dla wszystkich systemów, w tym macOS.",
      "text": "Komputery Apple nie mogą zarazić się wirusami."
    },
    {
      "why": "Adres można podrobić lub zhakować konto. Jeśli masz wątpliwości, zapytaj w inny sposób.",
      "text": "Wiadomość przychodząca ze znanego adresu jest koniecznie napisana przez tę osobę."
    },
    {
      "text": "6-znakowe hasło zawierające symbole jest bezpieczniejsze niż 25-znakowe hasło.",
      "why": "Długość wygrywa: 25 znaków oferuje znacznie więcej kombinacji niż 6, nawet z symbolami."
    },
    {
      "text": "Kameleony zmieniają kolor tylko po to, aby się zamaskować.",
      "why": "Zmieniają także kolor, aby wyrazić swój nastrój i regulować temperaturę."
    },
    {
      "why": "Ostateczne rozszerzenie ma znaczenie: „.exe” to program. Podwójne rozszerzenia służą do oszukiwania.",
      "text": "Plik o nazwie „photo.jpg.exe” jest koniecznie obrazem."
    }
  ],
  "ru": [
    {
      "text": "У осьминога три сердца.",
      "why": "Два сердца посылают кровь к жабрам, третье — к остальным частям тела."
    },
    {
      "text": "На Венере день длится дольше года.",
      "why": "Венера вращается очень медленно (около 243 земных дней) и обращается вокруг Солнца примерно за 225 дней."
    },
    {
      "why": "Настоящая ягода происходит из одного цветка и сохраняет семена внутри: так происходит с бананом, а не с клубникой.",
      "text": "Для ботаников банан — ягода, а клубника — нет."
    },
    {
      "text": "Эйфелева башня летом немного выше, чем зимой.",
      "why": "Металл расширяется при нагревании: башня может вырасти примерно на пятнадцать сантиметров."
    },
    {
      "why": "Форма их кишечника напоминает кубики, которые не катятся и помечают свою территорию.",
      "text": "Вомбаты выделяют помет кубической формы."
    },
    {
      "text": "Молния может быть горячее поверхности Солнца.",
      "why": "Температура воздуха, через который проходит молния, может достигать около 30 000°C по сравнению с примерно 5500°C на поверхности Солнца."
    },
    {
      "text": "Кошки не воспринимают сладкий вкус.",
      "why": "У них отсутствует рецептор сладкого: они не ощущают этот вкус."
    },
    {
      "text": "Сердце креветки находится в ее голове.",
      "why": "Он расположен в передней части тела, головогруди."
    },
    {
      "text": "У жирафов на шее семь позвонков, как и у людей.",
      "why": "Просто они намного длиннее."
    },
    {
      "text": "Самая большая пустыня в мире – Антарктида.",
      "why": "Пустыня определяется отсутствием осадков, а не жарой: Антарктида является самой большой."
    },
    {
      "text": "Пчелы танцуя показывают, где найти цветы.",
      "why": "«Танец покачивания» задает направление и расстояние до еды."
    },
    {
      "why": "Их розовый цвет обусловлен пигментами, содержащимися в их пище, которую они едят понемногу.",
      "text": "Фламинго рождаются серыми или белыми."
    },
    {
      "text": "Луна удаляется от Земли примерно на 4 сантиметра в год.",
      "why": "Лазерные измерения подтверждают это: примерно 3,8 см каждый год."
    },
    {
      "why": "1 байт = 8 бит, т.е. 256 возможных значений (от 0 до 255).",
      "text": "Байт содержит 8 бит."
    },
    {
      "why": "Это означает, что соединение зашифровано, поэтому его трудно подсмотреть в пути.",
      "text": "Буква «s» в https означает «безопасный»."
    },
    {
      "text": "Самое первое сообщение из сети ARPANET, в 1969 году, останавливалось после буквы «LO».",
      "why": "Система дала сбой во время отправки «LOGIN»: это стало известным анекдотом."
    },
    {
      "why": "Насекомое застряло в бортовом журнале с упоминанием о «первом реальном случае клопа». Это слово уже существовало раньше.",
      "text": "Моль, застрявшая в гарвардском компьютере в 1947 году, породила знаменитую историю об «ошибке»."
    },
    {
      "text": "Блокировка браузера не доказывает честность сайта.",
      "why": "Там написано только, что соединение зашифровано. На пиратском сайте также может быть висячий замок."
    },
    {
      "text": "Предложение, состоящее из нескольких слов, часто оказывается более сильным, чем короткое слово с символом.",
      "why": "Длина имеет большое значение: можно попробовать еще много комбинаций."
    },
    {
      "why": "Хакеру также необходим второй элемент (код, приложение, ключ), которого у него нет.",
      "text": "Двойная аутентификация защитит вашу учетную запись, даже если ваш пароль был украден."
    },
    {
      "text": "Страусы зарывают голову в песок, когда боятся.",
      "why": "Они убегают или лежат на земле. Идея возникла из-за их способа вернуть яйца в гнездо."
    },
    {
      "why": "Мы задействуем весь мозг в разное время, даже во время сна.",
      "text": "Мы используем только 10% нашего мозга."
    },
    {
      "why": "Она слишком тонкая и слишком далекая: даже с низкой орбиты ее очень трудно обнаружить.",
      "text": "Великую Китайскую стену можно увидеть невооруженным глазом с Луны."
    },
    {
      "text": "Летучие мыши слепы.",
      "why": "Они видят, а также используют эхолокацию, чтобы ориентироваться в темноте."
    },
    {
      "why": "Они помнят вещи месяцами, например, время еды.",
      "text": "У золотых рыбок память составляет три секунды."
    },
    {
      "why": "Они реагируют на движение накидки, а не на ее цвет.",
      "text": "Быки атакуют, потому что видят красный цвет."
    },
    {
      "why": "Большие высотные здания подвергаются атакам несколько раз в год.",
      "text": "Молния никогда не ударяет в одно и то же место дважды."
    },
    {
      "text": "Стекла в старых окнах потекли: поэтому внизу они толще.",
      "why": "Стекло не течет в человеческом масштабе. Старые оконные стекла просто были сделаны неровно."
    },
    {
      "text": "Летом жарко, потому что Земля ближе к Солнцу.",
      "why": "Именно наклон земной оси меняет времена года. В начале января Земля находится еще ближе к Солнцу."
    },
    {
      "why": "Название придумало маркетинговое агентство и вообще ничего не значит.",
      "text": "Wi-Fi означает «беспроводная точность»."
    },
    {
      "text": "Язык Python обязан своим названием змее.",
      "why": "Его создатель назвал его в честь труппы британских комиков «Монти Пайтон»."
    },
    {
      "text": "Приватный просмотр делает вас невидимым для вашего интернет-провайдера.",
      "why": "Он только очищает историю на вашем устройстве. Поставщик услуг и сайты всегда видят ваше соединение."
    },
    {
      "text": "Для 100% защиты достаточно антивируса.",
      "why": "Это помощь, а не магический щит. Обновления и осторожность по-прежнему необходимы."
    },
    {
      "why": "Вредоносное ПО есть для всех систем, включая macOS.",
      "text": "Компьютеры Apple не могут заразиться вирусами."
    },
    {
      "text": "Сообщение, пришедшее с известного вам адреса, обязательно написано этим человеком.",
      "why": "Адрес может быть подделан или аккаунт взломан. Если сомневаетесь, спросите другим способом."
    },
    {
      "why": "Выигрыши по длине: 25 символов предлагают гораздо больше комбинаций, чем 6, даже с символами.",
      "text": "Пароль из 6 символов с символами более безопасен, чем фраза из 25 символов."
    },
    {
      "text": "Хамелеоны меняют цвет только для маскировки.",
      "why": "Они также меняют цвет, чтобы передать свое настроение и регулировать температуру."
    },
    {
      "text": "Файл с именем «photo.jpg.exe» обязательно является изображением.",
      "why": "Последнее расширение имеет значение: «.exe» — это программа. Двойные расширения используются для обмана."
    }
  ],
  "uk": [
    {
      "why": "Два серця посилають кров до зябер, третє — до решти тіла.",
      "text": "У восьминога три серця."
    },
    {
      "text": "На Венері день триває довше року.",
      "why": "Венера обертається дуже повільно (близько 243 земних днів) і обертається навколо Сонця приблизно за 225 днів."
    },
    {
      "text": "Для ботаніків банан – це ягода, а полуниця – ні.",
      "why": "Справжня ягода виходить з однієї квітки і зберігає свої насіння всередині: це стосується банана, а не полуниці."
    },
    {
      "text": "Ейфелева вежа влітку трохи вища, ніж взимку.",
      "why": "Під впливом тепла метал розширюється: вежа може збільшитися приблизно на п’ятнадцять сантиметрів."
    },
    {
      "text": "Вомбати виділяють послід у формі куба.",
      "why": "Форма їхнього кишечника надається кубиками, які не скочуються і не мітять свою територію."
    },
    {
      "text": "Блискавка може бути гарячішою за поверхню Сонця.",
      "why": "Повітря, яке проходить блискавка, може досягати близько 30 000 °C у порівнянні з приблизно 5500 °C на поверхні Сонця."
    },
    {
      "text": "Кішки не сприймають солодкий смак.",
      "why": "У них відсутній рецептор солодкого: вони не відчувають цей смак."
    },
    {
      "why": "Вона розташована в передній частині тіла, головогрудях.",
      "text": "Серце креветки знаходиться в її голові."
    },
    {
      "text": "Жирафи, як і люди, мають сім хребців на шиї.",
      "why": "Просто вони набагато довші."
    },
    {
      "why": "Пустеля визначається відсутністю опадів, а не спекою: Антарктида є найбільшою.",
      "text": "Найбільшою пустелею світу є Антарктида."
    },
    {
      "why": "«Танець ворушіння» визначає напрямок і відстань до їжі.",
      "text": "Бджоли танцюючи показують, де шукати квіти."
    },
    {
      "text": "Фламінго народжуються сірими або білими.",
      "why": "Їх рожевий колір походить від пігментів у їхній їжі, яку вони їдять потроху."
    },
    {
      "text": "Місяць віддаляється від Землі приблизно на 4 сантиметри на рік.",
      "why": "Лазерні вимірювання підтверджують це: приблизно 3,8 см щороку."
    },
    {
      "why": "1 байт = 8 біт, тобто 256 можливих значень (від 0 до 255).",
      "text": "Байт містить 8 біт."
    },
    {
      "why": "Це вказує на те, що з’єднання зашифроване, тому його важко підглядати в дорозі.",
      "text": "Літера «s» у https означає «безпечний»."
    },
    {
      "why": "У системі стався збій під час надсилання «LOGIN»: це стало відомим анекдотом.",
      "text": "Найперше повідомлення з мережі ARPANET в 1969 році зупинялося на літері «LO»."
    },
    {
      "text": "Моль, яка застрягла в гарвардському комп’ютері в 1947 році, породила відому історію про помилку.",
      "why": "Комаха застрягла в бортовому журналі зі згадкою про «перший реальний випадок жука». Це слово вже існувало раніше."
    },
    {
      "text": "Блокування браузера не свідчить про чесність сайту.",
      "why": "Там лише сказано, що з'єднання зашифроване. Піратський сайт також може мати замок."
    },
    {
      "text": "Багатослівне речення часто сильніше, ніж коротке слово з символом.",
      "why": "Довжина має велике значення: можна спробувати багато інших комбінацій."
    },
    {
      "why": "Хакеру також потрібен другий елемент (код, додаток, ключ), якого у нього немає.",
      "text": "Подвійна автентифікація захищає ваш обліковий запис, навіть якщо ваш пароль було вкрадено."
    },
    {
      "why": "Вони тікають або лягають на землю. Ідея походить від того, як вони повертають свої яйця в гніздо.",
      "text": "Страуси ховають голову в пісок, коли їм страшно."
    },
    {
      "text": "Ми використовуємо лише 10% нашого мозку.",
      "why": "Ми використовуємо весь мозок, у різний час, навіть під час сну."
    },
    {
      "text": "Велику Китайську стіну можна побачити неозброєним оком з Місяця.",
      "why": "Він занадто тонкий і занадто далекий: навіть з низької орбіти його дуже важко помітити."
    },
    {
      "why": "Вони бачать, а також використовують ехолокацію, щоб знайти дорогу в темряві.",
      "text": "Кажани сліпі."
    },
    {
      "why": "Вони пам’ятають речі місяцями, як час їжі.",
      "text": "Золота рибка має пам'ять на три секунди."
    },
    {
      "why": "Вони реагують на рух накидки, а не на її колір.",
      "text": "Бики атакують, бо бачать червоне."
    },
    {
      "text": "Блискавка ніколи не вдаряє в одне й те саме місце двічі.",
      "why": "Великі багатоповерхові будинки піддаються ударам кілька разів на рік."
    },
    {
      "why": "Скло не тече в людському масштабі. Старі шибки просто зробили нерівно.",
      "text": "Скло в старих вікнах потекло: тому воно знизу товще."
    },
    {
      "why": "Саме нахил земної осі змінює пори року. Земля ще ближче до Сонця на початку січня.",
      "text": "Влітку жарко, бо Земля ближче до Сонця."
    },
    {
      "text": "Wi-Fi означає «Wireless Fidelity».",
      "why": "Назва придумана маркетинговим агентством і взагалі нічого не означає."
    },
    {
      "why": "Його творець назвав його на честь Монті Пайтона, трупи британських коміків.",
      "text": "Мова Python зобов'язана своєю назвою змії."
    },
    {
      "text": "Приватний перегляд робить вас невидимим для вашого Інтернет-провайдера.",
      "why": "Це лише очищає історію на вашому пристрої. Постачальник послуг і сайти завжди бачать ваше з'єднання."
    },
    {
      "text": "Для 100% захисту достатньо антивірусу.",
      "why": "Це допомога, а не магічний щит. Оновлення та обережність залишаються важливими."
    },
    {
      "text": "Комп’ютери Apple не можуть отримати віруси.",
      "why": "Є зловмисне програмне забезпечення для всіх систем, включаючи macOS."
    },
    {
      "why": "Адреса може бути імітована або обліковий запис зламано. Якщо сумніваєтеся, запитайте іншим способом.",
      "text": "Повідомлення, яке приходить із відомої вам адреси, обов’язково написано цією людиною."
    },
    {
      "why": "Довжина виграє: 25 символів пропонують набагато більше комбінацій, ніж 6, навіть із символами.",
      "text": "Пароль із 6 символів є більш безпечним, ніж фраза з 25 символів."
    },
    {
      "text": "Хамелеони змінюють забарвлення лише для маскування.",
      "why": "Вони також змінюють колір, щоб передати свій настрій і регулювати температуру."
    },
    {
      "why": "Останнє розширення має значення: «.exe» — це програма. Подвійні розширення використовуються для обману.",
      "text": "Файл під назвою “photo.jpg.exe” обов’язково є зображенням."
    }
  ],
  "tr": [
    {
      "text": "Bir ahtapotun üç kalbi vardır.",
      "why": "İki kalp solungaçlara, üçüncüsü ise vücudun geri kalan kısmına kan gönderir."
    },
    {
      "text": "Venüs'te bir gün bir yıldan daha uzun sürer.",
      "why": "Venüs çok yavaş döner (yaklaşık 243 Dünya günü) ve Güneş'in etrafını yaklaşık 225 günde döner."
    },
    {
      "why": "Gerçek bir meyve, tek bir çiçekten doğar ve tohumlarını içinde tutar: Çilek için değil, muz için durum aynıdır.",
      "text": "Botanikçiler için muz bir meyvedir ama çilek değildir."
    },
    {
      "why": "Metal ısıyla genleşir: kule yaklaşık on beş santimetre kazanabilir.",
      "text": "Eyfel Kulesi yaz aylarında kış aylarına göre biraz daha yüksektir."
    },
    {
      "why": "Bağırsaklarının şekli, yuvarlanmayan ve bölgelerini işaretlemeyen küpler verir.",
      "text": "Wombatlar küp şeklinde dışkılar yapar."
    },
    {
      "text": "Bir yıldırım Güneş'in yüzeyinden daha sıcak olabilir.",
      "why": "Bir yıldırımın içinden geçtiği hava sıcaklığı yaklaşık 30.000°C'ye ulaşabilirken, Güneş'in yüzeyindeki sıcaklık yaklaşık 5.500°C'dir."
    },
    {
      "why": "Tatlı bir reseptörden yoksundurlar; bu tadı tatmazlar.",
      "text": "Kediler tatlı tadını algılamazlar."
    },
    {
      "why": "Vücudun ön kısmında, sefalotoraksta bulunur.",
      "text": "Karidesin kalbi kafasındadır."
    },
    {
      "why": "Sadece çok daha uzunlar.",
      "text": "Zürafaların da insanlar gibi boyunlarında yedi omur vardır."
    },
    {
      "text": "Dünyanın en büyük çölü Antarktika'dır.",
      "why": "Çöl, sıcaklıkla değil, yağış eksikliğiyle tanımlanır: Antarktika en büyüğüdür."
    },
    {
      "text": "Arılar dans ederek çiçekleri nerede bulacaklarını gösterirler.",
      "why": "“Kıpırdama dansı” yiyeceğe yön ve mesafe verir."
    },
    {
      "text": "Flamingolar gri veya beyaz doğarlar.",
      "why": "Pembe renkleri, azar azar yedikleri yiyeceklerdeki pigmentlerden gelir."
    },
    {
      "text": "Ay, Dünya'dan yılda yaklaşık 4 santimetre uzaklaşıyor.",
      "why": "Lazer ölçümleri bunu doğrulamaktadır: her yıl yaklaşık 3,8 cm."
    },
    {
      "text": "Bir bayt 8 bit içerir.",
      "why": "1 bayt = 8 bit, yani 256 olası değer (0'dan 255'e kadar)."
    },
    {
      "text": "https'deki \"s\" harfi \"güvenli\" anlamına gelir.",
      "why": "Bağlantının şifrelenmiş olduğunu ve yolda casusluk yapmanın çok zor olduğunu gösterir."
    },
    {
      "why": "“GİRİŞ” gönderilirken sistem çöktü: meşhur bir anekdot haline geldi.",
      "text": "1969 yılında ARPANET ağından gelen ilk mesaj “LO” harflerinden sonra duruyordu."
    },
    {
      "why": "Böcek, \"böceğin ilk gerçek vakası\" ibaresi ile kayıt defterine takıldı. Bu kelime daha önce de vardı.",
      "text": "1947 yılında Harvard'ın bilgisayarına sıkışan bir güve, ünlü bir \"böcek\" hikayesinin ortaya çıkmasına neden oldu."
    },
    {
      "text": "Tarayıcı kilidi sitenin dürüst olduğunu kanıtlamaz.",
      "why": "Sadece bağlantının şifreli olduğunu söylüyor. Bir korsan sitenin asma kilidi de olabilir."
    },
    {
      "text": "Çok kelimeli bir cümle genellikle sembollü kısa bir kelimeden daha güçlüdür.",
      "why": "Uzunluk çok önemlidir: denenecek daha birçok kombinasyon vardır."
    },
    {
      "text": "Çift kimlik doğrulama, şifreniz çalınsa bile hesabınızı korur.",
      "why": "Bilgisayar korsanının sahip olmadığı ikinci öğeye (kod, uygulama, anahtar) da ihtiyacı vardır."
    },
    {
      "why": "Kaçıyorlar ya da yere yatıyorlar. Fikir, yumurtalarını yuvaya geri getirme yöntemlerinden geliyor.",
      "text": "Devekuşları korktuklarında kafalarını kuma gömerler."
    },
    {
      "text": "Beynimizin sadece %10’unu kullanıyoruz.",
      "why": "Beynimizin tamamını farklı zamanlarda, hatta uyku sırasında bile kullanırız."
    },
    {
      "why": "Çok ince ve çok uzak; alçak yörüngeden bile fark edilmesi çok zor.",
      "text": "Çin Seddi Ay'dan çıplak gözle görülebilmektedir."
    },
    {
      "why": "Görüyorlar ve karanlıkta yollarını bulmak için ekolokasyonu da kullanıyorlar.",
      "text": "Yarasalar kördür."
    },
    {
      "text": "Japon balıklarının üç saniyelik bir hafızası vardır.",
      "why": "Yemek zamanları gibi şeyleri aylarca hatırlarlar."
    },
    {
      "why": "Pelerinin rengine değil hareketine tepki veriyorlar.",
      "text": "Boğalar kırmızı gördükleri için hücum ederler."
    },
    {
      "text": "Yıldırım hiçbir zaman aynı yere iki kez düşmez.",
      "why": "Büyük, yüksek binalar yılda birkaç kez vuruluyor."
    },
    {
      "text": "Eski pencerelerdeki camlar akmış; bu yüzden alt kısmı daha kalın.",
      "why": "Cam insan ölçeğinde akmaz. Eski pencere camları düzensiz bir şekilde yapılmıştı."
    },
    {
      "text": "Yazın sıcaktır çünkü Dünya Güneş'e daha yakındır.",
      "why": "Mevsimleri değiştiren Dünya'nın ekseninin eğikliğidir. Ocak ayı başlarında Dünya Güneş'e daha da yakınlaşır."
    },
    {
      "text": "Wi-Fi, “Kablosuz Sadakat” anlamına gelir.",
      "why": "Bu isim bir pazarlama ajansı tarafından icat edildi ve hiçbir şey ifade etmiyor."
    },
    {
      "why": "Yaratıcısı ona İngiliz komedyenlerden oluşan bir topluluk olan Monty Python'un adını verdi.",
      "text": "Python dili adını yılana borçludur."
    },
    {
      "why": "Yalnızca cihazınızdaki geçmişi temizler. Servis sağlayıcı ve siteler her zaman bağlantınızı görür.",
      "text": "Özel tarama sizi İnternet servis sağlayıcınız için görünmez kılar."
    },
    {
      "text": "%100 korunmak için bir antivirüs yeterlidir.",
      "why": "Bu bir yardımcıdır, sihirli bir kalkan değil. Güncellemeler ve dikkat hala hayati önem taşıyor."
    },
    {
      "text": "Apple bilgisayarlara virüs bulaşamaz.",
      "why": "MacOS dahil tüm sistemler için kötü amaçlı yazılım var."
    },
    {
      "text": "Bildiğiniz bir adresten gelen bir mesajın mutlaka o kişi tarafından yazılması gerekir.",
      "why": "Adres taklit edilebilir veya hesap hacklenebilir. Şüpheniz varsa başka bir yöntemle sorun."
    },
    {
      "text": "Sembolleri olan 6 karakterlik bir şifre, 25 karakterlik bir ifadeden daha güvenlidir.",
      "why": "Uzunluk kazançları: 25 karakter, sembollerle bile 6'dan daha fazla kombinasyon sunar."
    },
    {
      "text": "Bukalemunlar yalnızca kendilerini kamufle etmek için renk değiştirirler.",
      "why": "Ayrıca ruh hallerini iletmek ve sıcaklıklarını düzenlemek için renk değiştirirler."
    },
    {
      "text": "“photo.jpg.exe” adlı bir dosya mutlaka bir resimdir.",
      "why": "Son uzantı önemlidir: “.exe” bir programdır. Aldatmak için çift uzantılar kullanılıyor."
    }
  ],
  "ar": [
    {
      "text": "الأخطبوط لديه ثلاثة قلوب.",
      "why": "قلبان يرسلان الدم إلى الخياشيم، والثالث إلى باقي أجزاء الجسم."
    },
    {
      "text": "على كوكب الزهرة، يستمر اليوم لفترة أطول من عام.",
      "why": "يدور كوكب الزهرة ببطء شديد (حوالي 243 يومًا أرضيًا) ويدور حول الشمس في حوالي 225 يومًا."
    },
    {
      "why": "التوت الحقيقي يأتي من زهرة واحدة ويحتفظ ببذوره بداخلها: هذا هو الحال مع الموز، وليس الفراولة.",
      "text": "بالنسبة لعلماء النبات، الموز هو التوت، ولكن الفراولة ليست كذلك."
    },
    {
      "text": "يكون برج إيفل أعلى قليلاً في الصيف منه في الشتاء.",
      "why": "يتمدد المعدن بالحرارة: يمكن أن يكتسب البرج حوالي خمسة عشر سنتيمترًا."
    },
    {
      "text": "الومبت يصنع فضلات على شكل مكعب.",
      "why": "شكل أمعائها يعطي مكعبات لا تتدحرج وتحدد أراضيها."
    },
    {
      "text": "يمكن أن تكون صاعقة البرق أكثر سخونة من سطح الشمس.",
      "why": "يمكن أن تصل درجة حرارة الهواء الذي تعبره صاعقة البرق إلى حوالي 30000 درجة مئوية، مقارنة بحوالي 5500 درجة مئوية لسطح الشمس."
    },
    {
      "text": "القطط لا تشعر بالطعم الحلو.",
      "why": "إنهم يفتقرون إلى مستقبل الحلو: فهم لا يتذوقون هذه النكهة."
    },
    {
      "why": "وهي تقع في الجزء الأمامي من الجسم، الرأس الصدري.",
      "text": "قلب الجمبري في رأسه."
    },
    {
      "why": "هم فقط أطول من ذلك بكثير.",
      "text": "تمتلك الزرافات سبع فقرات في أعناقها، مثل البشر."
    },
    {
      "text": "أكبر صحراء في العالم هي القارة القطبية الجنوبية.",
      "why": "تُعرّف الصحراء بقلة هطول الأمطار، وليس بالحرارة: القارة القطبية الجنوبية هي الأكبر."
    },
    {
      "text": "يُظهر النحل مكان العثور على الزهور من خلال الرقص.",
      "why": "\"رقصة التذبذب\" تعطي الاتجاه والمسافة للطعام."
    },
    {
      "text": "تولد طيور النحام باللون الرمادي أو الأبيض.",
      "why": "يأتي لونها الوردي من الصبغات الموجودة في طعامها، والتي تأكلها شيئًا فشيئًا."
    },
    {
      "why": "تؤكد قياسات الليزر ذلك: حوالي 3.8 سم كل عام.",
      "text": "ويبتعد القمر عن الأرض بنحو 4 سنتيمترات سنويا."
    },
    {
      "why": "1 بايت = 8 بتات، أي 256 قيمة محتملة (من 0 إلى 255).",
      "text": "البايت يحتوي على 8 بت."
    },
    {
      "text": "حرف \"s\" في https يعني \"آمن\".",
      "why": "إنه يشير إلى أن الاتصال مشفر، لذا من الصعب التجسس عليه في الطريق."
    },
    {
      "text": "توقفت أول رسالة من شبكة ARPANET عام 1969 بعد ظهور الحروف \"LO\".",
      "why": "لقد تعطل النظام أثناء إرسال كلمة \"تسجيل الدخول\": وأصبحت هذه حكاية مشهورة."
    },
    {
      "text": "أدت فراشة عالقة في جهاز كمبيوتر بجامعة هارفارد في عام 1947 إلى ظهور قصة \"خلل\" شهيرة.",
      "why": "وكانت الحشرة عالقة في السجل مع ذكر \"أول حالة حقيقية للحشرة\". الكلمة كانت موجودة من قبل."
    },
    {
      "text": "قفل المتصفح لا يثبت صدق الموقع.",
      "why": "يقول فقط أن الاتصال مشفر. قد يحتوي موقع القراصنة أيضًا على قفل."
    },
    {
      "text": "غالبًا ما تكون الجملة متعددة الكلمات أقوى من الكلمة القصيرة التي تحتوي على رمز.",
      "why": "الطول مهم جدًا: هناك العديد من المجموعات التي يمكنك تجربتها."
    },
    {
      "why": "كما يحتاج الهاكر إلى العنصر الثاني (الكود، التطبيق، المفتاح)، وهو ليس لديه.",
      "text": "تعمل المصادقة المزدوجة على حماية حسابك حتى لو تمت سرقة كلمة المرور الخاصة بك."
    },
    {
      "text": "النعامة تدفن رأسها في الرمال عندما تخاف.",
      "why": "يهربون أو يستلقون على الأرض. تأتي الفكرة من طريقتهم في إعادة بيضهم إلى العش."
    },
    {
      "why": "نحن نستخدم الدماغ بأكمله، في أوقات مختلفة، حتى أثناء النوم.",
      "text": "نحن نستخدم 10% فقط من دماغنا."
    },
    {
      "text": "يمكن رؤية سور الصين العظيم بالعين المجردة من القمر.",
      "why": "إنه رقيق جدًا وبعيد جدًا: حتى من مدار منخفض، من الصعب جدًا اكتشافه."
    },
    {
      "text": "الخفافيش عمياء.",
      "why": "إنهم يرون، ويستخدمون أيضًا تحديد الموقع بالصدى للعثور على طريقهم في الظلام."
    },
    {
      "text": "السمكة الذهبية لديها ذاكرة لمدة ثلاث ثوان.",
      "why": "يتذكرون الأشياء لعدة أشهر، مثل أوقات الوجبات."
    },
    {
      "text": "الثيران يشحنون لأنهم يرون اللون الأحمر.",
      "why": "إنهم يتفاعلون مع حركة الرداء وليس لونه."
    },
    {
      "text": "البرق لا يضرب نفس المكان مرتين.",
      "why": "تتعرض المباني الشاهقة الكبيرة للضرب عدة مرات في السنة."
    },
    {
      "text": "تسرب زجاج النوافذ القديمة: ولهذا السبب يكون أكثر سمكًا في الأسفل.",
      "why": "الزجاج لا يتدفق على نطاق الإنسان. كانت ألواح النوافذ القديمة مصنوعة بشكل غير متساوٍ."
    },
    {
      "why": "إن ميل محور الأرض هو الذي يغير الفصول. تكون الأرض أقرب إلى الشمس في أوائل شهر يناير.",
      "text": "يكون الجو حارا في الصيف لأن الأرض أقرب إلى الشمس."
    },
    {
      "text": "Wi-Fi تعني \"الإخلاص اللاسلكي\".",
      "why": "الاسم اخترعته وكالة تسويق ولا يعني شيئًا على الإطلاق."
    },
    {
      "why": "أطلق عليها منشئها اسم مونتي بايثون، وهي فرقة من الكوميديين البريطانيين.",
      "text": "لغة بايثون تدين باسمها للثعبان."
    },
    {
      "why": "يقوم فقط بمسح السجل الموجود على جهازك. يرى مزود الخدمة والمواقع دائمًا اتصالك.",
      "text": "التصفح الخاص يجعلك غير مرئي لمزود خدمة الإنترنت الخاص بك."
    },
    {
      "why": "إنها مساعدة وليست درعًا سحريًا. تظل التحديثات والحذر ضروريين.",
      "text": "برنامج مكافحة الفيروسات يكفي ليكون محميًا بنسبة 100٪."
    },
    {
      "text": "لا يمكن لأجهزة كمبيوتر Apple أن تصاب بالفيروسات.",
      "why": "هناك برامج ضارة لجميع الأنظمة، بما في ذلك نظام التشغيل MacOS."
    },
    {
      "why": "يمكن تقليد العنوان أو اختراق الحساب. إذا كنت في شك، اسأل بوسيلة أخرى.",
      "text": "الرسالة التي تأتي من عنوان تعرفه كتبها هذا الشخص بالضرورة."
    },
    {
      "text": "تعتبر كلمة المرور المكونة من 6 أحرف مع الرموز أكثر أمانًا من عبارة مكونة من 25 حرفًا.",
      "why": "الطول يفوز: 25 حرفًا تقدم مجموعات أكثر بكثير من 6، حتى مع الرموز."
    },
    {
      "text": "الحرباء تغير لونها فقط لتمويه نفسها.",
      "why": "كما أنها تغير لونها للتعبير عن حالتها المزاجية وتنظيم درجة حرارتها."
    },
    {
      "why": "الامتداد الأخير مهم: \".exe\" هو برنامج. تُستخدم الامتدادات المزدوجة للخداع.",
      "text": "الملف المسمى \"photo.jpg.exe\" هو بالضرورة صورة."
    }
  ],
  "hi": [
    {
      "text": "एक ऑक्टोपस के तीन दिल होते हैं।",
      "why": "दो दिल रक्त को गलफड़ों में भेजते हैं, तीसरा शरीर के बाकी हिस्सों को।"
    },
    {
      "text": "शुक्र ग्रह पर एक दिन एक वर्ष से अधिक समय तक रहता है।",
      "why": "शुक्र बहुत धीमी गति से घूमता है (पृथ्वी के लगभग 243 दिन) और लगभग 225 दिनों में सूर्य की परिक्रमा करता है।"
    },
    {
      "why": "असली बेरी एक ही फूल से आती है और अपने बीज अंदर रखती है: यह मामला केले का है, स्ट्रॉबेरी का नहीं।",
      "text": "वनस्पति विज्ञानियों के लिए, केला एक बेरी है, लेकिन स्ट्रॉबेरी नहीं है।"
    },
    {
      "text": "एफिल टॉवर सर्दियों की तुलना में गर्मियों में थोड़ा ऊंचा होता है।",
      "why": "धातु गर्मी से फैलती है: टावर लगभग पंद्रह सेंटीमीटर बढ़ सकता है।"
    },
    {
      "text": "गर्भाश्य घन के आकार का मल बनाते हैं।",
      "why": "उनकी आंत का आकार घन देता है, जो लुढ़कता नहीं है और उनके क्षेत्र को चिह्नित करता है।"
    },
    {
      "text": "बिजली का बोल्ट सूर्य की सतह से भी अधिक गर्म हो सकता है।",
      "why": "बिजली के बोल्ट से गुजरने वाली हवा सूर्य की सतह के लिए लगभग 5,500 डिग्री सेल्सियस की तुलना में लगभग 30,000 डिग्री सेल्सियस तक पहुंच सकती है।"
    },
    {
      "text": "बिल्लियाँ मीठे स्वाद को नहीं समझ पातीं।",
      "why": "उनमें मीठे ग्राही की कमी है: वे इस स्वाद का स्वाद नहीं लेते हैं।"
    },
    {
      "text": "झींगा का दिल उसके सिर में होता है।",
      "why": "यह शरीर के अग्र भाग सेफलोथोरैक्स में स्थित होता है।"
    },
    {
      "why": "वे अभी बहुत लंबे हैं.",
      "text": "जिराफ़ की गर्दन में इंसानों की तरह सात कशेरुक होते हैं।"
    },
    {
      "text": "विश्व का सबसे बड़ा रेगिस्तान अंटार्कटिका है।",
      "why": "रेगिस्तान की पहचान वर्षा की कमी से होती है, गर्मी से नहीं: अंटार्कटिका सबसे बड़ा है।"
    },
    {
      "text": "मधुमक्खियाँ नृत्य करके बताती हैं कि फूल कहाँ मिलेंगे।",
      "why": "\"विगल नृत्य\" भोजन को दिशा और दूरी देता है।"
    },
    {
      "text": "राजहंस भूरे या सफेद रंग में पैदा होते हैं।",
      "why": "उनका गुलाबी रंग उनके भोजन में मौजूद रंगों से आता है, जिसे वे थोड़ा-थोड़ा करके खाते हैं।"
    },
    {
      "why": "लेज़र माप इसकी पुष्टि करते हैं: प्रत्येक वर्ष लगभग 3.8 सेमी.",
      "text": "चंद्रमा पृथ्वी से प्रति वर्ष लगभग 4 सेंटीमीटर दूर जा रहा है।"
    },
    {
      "text": "एक बाइट में 8 बिट होते हैं।",
      "why": "1 बाइट = 8 बिट, यानी 256 संभावित मान (0 से 255 तक)।"
    },
    {
      "text": "https में \"s\" का अर्थ \"सुरक्षित\" है।",
      "why": "यह इंगित करता है कि कनेक्शन एन्क्रिप्टेड है, इसलिए रास्ते में जासूसी करना मुश्किल है।"
    },
    {
      "text": "ARPANET नेटवर्क से पहला संदेश, 1969 में, \"LO\" अक्षरों के बाद बंद हुआ।",
      "why": "जब \"लॉगिन\" भेजा जा रहा था तो सिस्टम क्रैश हो गया: यह एक प्रसिद्ध किस्सा बन गया।"
    },
    {
      "why": "कीट \"बग के पहले वास्तविक मामले\" के उल्लेख के साथ लॉगबुक में फंस गया था। यह शब्द पहले से ही अस्तित्व में था।",
      "text": "1947 में हार्वर्ड कंप्यूटर में फंसे एक पतंगे ने एक प्रसिद्ध \"बग\" कहानी को जन्म दिया।"
    },
    {
      "why": "यह केवल इतना कहता है कि कनेक्शन एन्क्रिप्टेड है। किसी पायरेटेड साइट पर ताला भी हो सकता है।",
      "text": "ब्राउज़र लॉक यह साबित नहीं करता कि साइट ईमानदार है।"
    },
    {
      "why": "लंबाई बहुत मायने रखती है: आज़माने के लिए और भी कई संयोजन हैं।",
      "text": "एक बहु-शब्द वाक्य अक्सर एक प्रतीक वाले छोटे शब्द से अधिक मजबूत होता है।"
    },
    {
      "text": "दोहरा प्रमाणीकरण आपके खाते की सुरक्षा करता है, भले ही आपका पासवर्ड चोरी हो गया हो।",
      "why": "हैकर को दूसरे तत्व (कोड, ऐप, कुंजी) की भी आवश्यकता होती है, जो उसके पास नहीं है।"
    },
    {
      "why": "वे भाग जाते हैं या ज़मीन पर लेट जाते हैं। यह विचार घोंसले में अंडे लौटाने के उनके तरीके से आया है।",
      "text": "डर लगने पर शुतुरमुर्ग अपना सिर रेत में छिपा लेते हैं।"
    },
    {
      "text": "हम अपने मस्तिष्क का केवल 10% ही उपयोग करते हैं।",
      "why": "हम अलग-अलग समय पर, यहां तक ​​कि नींद के दौरान भी, पूरे मस्तिष्क का उपयोग करते हैं।"
    },
    {
      "text": "चीन की महान दीवार को चंद्रमा से नंगी आंखों से देखा जा सकता है।",
      "why": "यह बहुत पतला और बहुत दूर है: निचली कक्षा से भी इसे पहचानना बहुत मुश्किल है।"
    },
    {
      "why": "वे देखते हैं, और वे अंधेरे में अपना रास्ता खोजने के लिए इकोलोकेशन का भी उपयोग करते हैं।",
      "text": "चमगादड़ अंधे होते हैं."
    },
    {
      "why": "वे चीज़ों को महीनों तक याद रखते हैं, जैसे भोजन का समय।",
      "text": "गोल्डफिश की याददाश्त तीन सेकंड की होती है।"
    },
    {
      "why": "वे केप की गति पर प्रतिक्रिया करते हैं, उसके रंग पर नहीं।",
      "text": "बैल आक्रामक हो जाते हैं क्योंकि वे लाल रंग देखते हैं।"
    },
    {
      "text": "बिजली कभी भी एक ही स्थान पर दो बार नहीं गिरती।",
      "why": "बड़ी, ऊंची इमारतें साल में कई बार प्रभावित होती हैं।"
    },
    {
      "text": "पुरानी खिड़कियों का शीशा लीक हो गया है: इसीलिए यह नीचे से मोटा है।",
      "why": "कांच मानव पैमाने पर नहीं बहता। पुरानी खिड़की के शीशे बस असमान रूप से बनाए गए थे।"
    },
    {
      "text": "ग्रीष्म ऋतु में गर्मी अधिक होती है क्योंकि पृथ्वी सूर्य के अधिक निकट होती है।",
      "why": "यह पृथ्वी की धुरी का झुकाव है जो ऋतुओं को बदलता है। जनवरी की शुरुआत में पृथ्वी सूर्य के और भी करीब होती है।"
    },
    {
      "text": "वाई-फ़ाई का अर्थ है \"वायरलेस फ़िडेलिटी\"।",
      "why": "नाम का आविष्कार एक मार्केटिंग एजेंसी द्वारा किया गया था और इसका कोई मतलब नहीं है।"
    },
    {
      "text": "पायथन भाषा का नाम साँप के नाम पर पड़ा है।",
      "why": "इसके निर्माता ने इसका नाम ब्रिटिश हास्य कलाकारों की एक मंडली मोंटी पाइथॉन के नाम पर रखा था।"
    },
    {
      "why": "यह केवल आपके डिवाइस का इतिहास साफ़ करता है। सेवा प्रदाता और साइटें हमेशा आपका कनेक्शन देखती हैं।",
      "text": "निजी ब्राउज़िंग आपको अपने इंटरनेट सेवा प्रदाता के लिए अदृश्य बना देती है।"
    },
    {
      "text": "एक एंटीवायरस 100% सुरक्षित रहने के लिए पर्याप्त है।",
      "why": "यह एक सहायता है, कोई जादुई ढाल नहीं। अद्यतन और सावधानी आवश्यक बनी हुई है।"
    },
    {
      "text": "Apple कंप्यूटर में वायरस नहीं आ सकते.",
      "why": "MacOS सहित सभी प्रणालियों के लिए मैलवेयर है।"
    },
    {
      "why": "पते की नकल की जा सकती है या अकाउंट हैक किया जा सकता है। यदि संदेह हो तो दूसरे माध्यम से पूछें।",
      "text": "एक संदेश जो आपके परिचित पते से आता है वह आवश्यक रूप से उसी व्यक्ति द्वारा लिखा गया है।"
    },
    {
      "text": "प्रतीकों वाला 6 अक्षर का पासवर्ड 25 अक्षर वाले वाक्यांश की तुलना में अधिक सुरक्षित होता है।",
      "why": "लंबाई जीतती है: 25 अक्षर 6 की तुलना में कई अधिक संयोजन प्रदान करते हैं, यहां तक ​​कि प्रतीकों के साथ भी।"
    },
    {
      "text": "गिरगिट केवल खुद को छिपाने के लिए रंग बदलते हैं।",
      "why": "वे अपने मूड को बताने और अपने तापमान को नियंत्रित करने के लिए रंग भी बदलते हैं।"
    },
    {
      "text": "“photo.jpg.exe” नामक फ़ाइल आवश्यक रूप से एक छवि है।",
      "why": "अंतिम एक्सटेंशन मायने रखता है: \".exe\" एक प्रोग्राम है। धोखा देने के लिए दोहरे एक्सटेंशन का उपयोग किया जाता है।"
    }
  ],
  "zh": [
    {
      "text": "章鱼有三颗心。",
      "why": "两颗心脏将血液输送到鳃，第三颗心脏将血液输送到身体的其他部位。"
    },
    {
      "why": "金星自转非常缓慢（大约 243 个地球日），绕太阳一周大约需要 225 天。",
      "text": "在金星上，一天的持续时间比一年还要长。"
    },
    {
      "why": "真正的浆果来自一朵花，并将种子保留在里面：香蕉是这种情况，而不是草莓。",
      "text": "对于植物学家来说，香蕉是浆果，但草莓不是。"
    },
    {
      "text": "埃菲尔铁塔夏天比冬天高一点。",
      "why": "金属会因热量而膨胀：塔可以增加约十五厘米。"
    },
    {
      "why": "它们的肠道形状形成立方体，不会滚动并标记它们的领土。",
      "text": "袋熊排出立方体形状的粪便。"
    },
    {
      "why": "闪电穿过的空气温度可达 30,000°C 左右，而太阳表面的温度约为 5,500°C。",
      "text": "闪电的温度可能比太阳表面还要热。"
    },
    {
      "why": "它们缺乏甜味受体：它们尝不到这种味道。",
      "text": "猫感觉不到甜味。"
    },
    {
      "text": "虾的心脏在它的头里。",
      "why": "它位于身体的前部，即头胸部。"
    },
    {
      "text": "长颈鹿的脖子上有七块椎骨，就像人类一样。",
      "why": "它们只是更长。"
    },
    {
      "text": "世界上最大的沙漠是南极洲。",
      "why": "沙漠的定义是缺乏降水，而不是炎热：南极洲是最大的。"
    },
    {
      "why": "“摇摆舞”给食物指明了方向和距离。",
      "text": "蜜蜂通过跳舞来展示在哪里可以找到花朵。"
    },
    {
      "why": "它们的粉红色来自于它们一点一点吃的食物中的色素。",
      "text": "火烈鸟出生时是灰色或白色的。"
    },
    {
      "why": "激光测量证实了这一点：每年大约 3.8 厘米。",
      "text": "月球每年远离地球约4厘米。"
    },
    {
      "text": "一个字节包含 8 位。",
      "why": "1字节=8位，即256个可能的值（从0到255）。"
    },
    {
      "why": "这表明连接已加密，因此很难在途中监视。",
      "text": "https 中的“s”表示“安全”。"
    },
    {
      "why": "发送“LOGIN”时系统崩溃：这成为了一个著名的轶事。",
      "text": "1969 年，来自 ARPANET 网络的第一条消息在字母“LO”之后停止。"
    },
    {
      "text": "1947 年，一只飞蛾卡在哈佛的一台计算机中，引发了一个著名的“bug”故事。",
      "why": "这只昆虫被记录在日志中，并提到“该虫子的第一个真实案例”。这个词以前就已经存在了。"
    },
    {
      "why": "它只是说连接是加密的。盗版网站也可能有挂锁。",
      "text": "浏览器锁定并不能证明该网站是诚实的。"
    },
    {
      "text": "多词句子通常比带有符号的短词更有力。",
      "why": "长度很重要：还有更多的组合可以尝试。"
    },
    {
      "text": "即使您的密码被盗，双重身份验证也能保护您的帐户。",
      "why": "黑客还需要第二个元素（代码、应用程序、密钥），但他没有。"
    },
    {
      "text": "鸵鸟害怕时会把头埋进沙子里。",
      "why": "他们逃跑或躺在地上。这个想法来自于它们将蛋放回巢中的方式。"
    },
    {
      "text": "我们只使用了大脑的 10%。",
      "why": "我们在不同的时间，甚至在睡眠期间，都会使用整个大脑。"
    },
    {
      "text": "从月球上用肉眼可以看到中国的长城。",
      "why": "它太薄、太远：即使从低轨道，也很难发现它。"
    },
    {
      "text": "蝙蝠是瞎子。",
      "why": "他们能看见，并且还利用回声定位在黑暗中找到路。"
    },
    {
      "text": "金鱼的记忆力只有三秒钟。",
      "why": "他们能记住几个月的事情，比如吃饭时间。"
    },
    {
      "why": "他们对斗篷的运动做出反应，而不是它的颜色。",
      "text": "公牛冲锋是因为他们看到了红色。"
    },
    {
      "text": "闪电永远不会两次击中同一个地方。",
      "why": "大型高层建筑每年都会遭受数次袭击。"
    },
    {
      "why": "玻璃不会以人体规模流动。旧窗玻璃的制作不均匀。",
      "text": "旧窗户的玻璃已经漏水：这就是为什么底部较厚的原因。"
    },
    {
      "text": "夏天很热，因为地球距离太阳更近。",
      "why": "正是地轴的倾斜改变了季节。一月初，地球离太阳更近。"
    },
    {
      "text": "Wi-Fi 的意思是“无线保真”。",
      "why": "这个名字是由营销机构发明的，没有任何意义。"
    },
    {
      "why": "它的创造者以英国喜剧演员 Monty Python 剧团的名字命名。",
      "text": "Python 语言的名字来源于蛇。"
    },
    {
      "text": "隐私浏览使您的互联网服务提供商看不到您。",
      "why": "它只会清除您设备上的历史记录。服务提供商和网站始终会看到您的连接。"
    },
    {
      "text": "防病毒软件足以提供 100% 的保护。",
      "why": "它是一个辅助工具，而不是一个魔法盾牌。更新和谨慎仍然至关重要。"
    },
    {
      "why": "所有系统都存在恶意软件，包括 macOS。",
      "text": "苹果电脑不会感染病毒。"
    },
    {
      "text": "来自您知道的地址的消息必然是由该人撰写的。",
      "why": "地址可能被模仿或帐户被黑客入侵。如有疑问，请通过其他方式询问。"
    },
    {
      "why": "长度取胜：25 个字符提供的组合比 6 个字符多得多，即使带有符号也是如此。",
      "text": "带符号的 6 字符密码比 25 字符短语更安全。"
    },
    {
      "text": "变色龙改变颜色只是为了伪装自己。",
      "why": "它们还通过改变颜色来传达情绪并调节温度。"
    },
    {
      "text": "名为“photo.jpg.exe”的文件必然是图像。",
      "why": "最后的扩展名很重要：“.exe”是一个程序。双扩展用于欺骗。"
    }
  ],
  "ja": [
    {
      "text": "タコには心臓が3つあります。",
      "why": "2 つの心臓はエラに血液を送り、3 番目の心臓は体の残りの部分に血液を送ります。"
    },
    {
      "text": "金星では、1 日が 1 年よりも長く続きます。",
      "why": "金星は非常にゆっくりと回転し（約 243 地球日）、約 225 日で太陽の周りを一周します。"
    },
    {
      "text": "植物学者にとって、バナナはベリーですが、イチゴはそうではありません。",
      "why": "本物のベリーは 1 つの花から生まれ、その中に種が入っています。これはイチゴではなくバナナの場合です。"
    },
    {
      "text": "エッフェル塔は冬よりも夏の方が少し高くなります。",
      "why": "金属は熱で膨張し、タワーは約 15 センチメートルも伸びることがあります。"
    },
    {
      "why": "彼らの腸の形状は立方体をしており、転がらず、彼らの領域をマークしません。",
      "text": "ウォンバットは立方体状の糞をします。"
    },
    {
      "text": "稲妻は太陽の表面よりも高温になることがあります。",
      "why": "稲妻が通過する空気は約 30,000 ℃に達することがありますが、太陽の表面は約 5,500 ℃です。"
    },
    {
      "text": "猫は甘味を感じません。",
      "why": "彼らは甘味受容体を欠いており、この味を感じません。"
    },
    {
      "text": "エビの頭には心臓があります。",
      "why": "それは体の前部、頭胸部に位置します。"
    },
    {
      "text": "キリンの首には人間と同じように7つの椎骨があります。",
      "why": "ただかなり長いです。"
    },
    {
      "text": "世界最大の砂漠は南極大陸です。",
      "why": "砂漠は暑さではなく、降水量の少なさによって定義されます。南極大陸が最大です。"
    },
    {
      "why": "「くねくねダンス」は食べ物に方向と距離を与えます。",
      "text": "ミツバチは踊りながら花の場所を示します。"
    },
    {
      "text": "フラミンゴは灰色か白で生まれます。",
      "why": "彼らのピンク色は、彼らが少しずつ食べる餌に含まれる色素によるものです。"
    },
    {
      "text": "月は年間約4センチメートルずつ地球から遠ざかっています。",
      "why": "レーザー測定により、毎年約 3.8 cm であることが確認されています。"
    },
    {
      "text": "1 バイトには 8 ビットが含まれます。",
      "why": "1 バイト = 8 ビット、つまり 256 個の可能な値 (0 ～ 255)。"
    },
    {
      "why": "これは、接続が暗号化されているため、途中でのスパイが困難であることを示しています。",
      "text": "https の「s」は「安全」を意味します。"
    },
    {
      "why": "「LOGIN」送信中にシステムがクラッシュしたことは有名な逸話となった。",
      "text": "1969 年に ARPANET ネットワークから送信された最初のメッセージは、「LO」という文字の後に止まりました。"
    },
    {
      "why": "この虫は航海日誌に「初めての実際の虫発生例」という記載が残されていた。この言葉は以前から存在していました。",
      "text": "1947 年にハーバード大学のコンピューターに詰まった蛾が、有名な「バグ」の物語を生み出しました。"
    },
    {
      "why": "接続が暗号化されているとだけ表示されます。海賊版サイトには南京錠が設置されている場合もあります。",
      "text": "ブラウザのロックは、そのサイトが誠実であることを証明するものではありません。"
    },
    {
      "text": "多くの場合、複数の単語を含む文の方が、記号を含む短い単語よりも強力です。",
      "why": "長さは非常に重要です。試してみるべき組み合わせは他にもたくさんあります。"
    },
    {
      "text": "二重認証により、パスワードが盗まれた場合でもアカウントが保護されます。",
      "why": "ハッカーは 2 番目の要素 (コード、アプリ、キー) も必要ですが、ハッカーはそれを持っていません。"
    },
    {
      "text": "ダチョウは恐怖を感じると砂に頭を埋めます。",
      "why": "They run away or lie on the ground.このアイデアは、彼らが卵を巣に戻す方法に由来しています。"
    },
    {
      "why": "私たちは睡眠中であっても、さまざまな時間に脳全体を使用します。",
      "text": "私たちは脳の10％しか使っていません。"
    },
    {
      "text": "中国の万里の長城は月から肉眼で見ることができます。",
      "why": "それはあまりにも薄すぎて遠すぎるため、低軌道からでも発見するのは非常に困難です。"
    },
    {
      "text": "コウモリは盲目です。",
      "why": "彼らは物が見えるだけでなく、エコーロケーションを利用して暗闇の中で道を見つけることもできます。"
    },
    {
      "text": "金魚の記憶力は3秒です。",
      "why": "彼らは食事の時間などのことを何か月も覚えています。"
    },
    {
      "text": "雄牛は赤が見えるから突進します。",
      "why": "彼らはマントの色ではなく、動きに反応します。"
    },
    {
      "text": "雷は同じ場所に二度落ちることはありません。",
      "why": "年に数回、大規模な高層ビルが被害に遭う。"
    },
    {
      "text": "古い窓のガラスは雨漏りしており、そのため下部が厚くなっています。",
      "why": "ガラスは人間のスケールでは流れません。古い窓ガラスは単に不均一に作られていました。"
    },
    {
      "why": "季節を変えるのは地軸の傾きです。 1月上旬には地球はさらに太陽に近づきます。",
      "text": "夏は地球が太陽に近いので暑いです。"
    },
    {
      "text": "Wi-Fi は「ワイヤレス忠実度」を意味します。",
      "why": "この名前はマーケティング代理店によって考案されたもので、まったく意味はありません。"
    },
    {
      "text": "Python 言語の名前はヘビに由来します。",
      "why": "その作成者は、英国のコメディアンの一座であるモンティ・パイソンにちなんで名付けました。"
    },
    {
      "text": "プライベート ブラウジングでは、インターネット サービス プロバイダーからあなたが見えなくなります。",
      "why": "デバイス上の履歴のみが消去されます。サービス プロバイダーとサイトは常にあなたの接続を監視します。"
    },
    {
      "why": "それは魔法の盾ではなく補助です。最新情報と注意は引き続き不可欠です。",
      "text": "100% 保護するにはウイルス対策ソフトで十分です。"
    },
    {
      "why": "macOS を含むすべてのシステムにマルウェアが存在します。",
      "text": "Apple コンピュータはウイルスに感染することはありません。"
    },
    {
      "why": "アドレスが模倣されたり、アカウントがハッキングされたりする可能性があります。疑問がある場合は、別の方法で質問してください。",
      "text": "あなたが知っているアドレスから送られてくるメッセージは、必ずその人によって書かれたものです。"
    },
    {
      "text": "記号を含む 6 文字のパスワードは、25 文字のフレーズよりも安全です。",
      "why": "長さの勝ち: 25 文字の方が、記号を含めても 6 文字よりも多くの組み合わせが可能です。"
    },
    {
      "text": "カメレオンは自分自身をカモフラージュするためにのみ色を変えます。",
      "why": "また、色を変えることで気分を伝えたり、体温を調節したりすることもあります。"
    },
    {
      "text": "「photo.jpg.exe」という名前のファイルは必ず画像です。",
      "why": "最後の拡張子が重要です。「.exe」はプログラムです。二重拡張子は誤魔化すために使用されます。"
    }
  ],
  "ko": [
    {
      "text": "문어에는 세 개의 심장이 있습니다.",
      "why": "두 개의 심장은 아가미에 혈액을 보내고, 세 번째 심장은 신체의 나머지 부분으로 혈액을 보냅니다."
    },
    {
      "why": "금성은 매우 천천히 자전하며(지구 기준 약 243일) 약 225일에 걸쳐 태양 주위를 공전합니다.",
      "text": "금성에서는 하루가 1년보다 길다."
    },
    {
      "text": "식물학자들에게 바나나는 베리이지만 딸기는 그렇지 않습니다.",
      "why": "진짜 베리는 꽃 한 송이에서 나오며 그 안에 씨앗을 담고 있습니다. 딸기가 아닌 바나나의 경우입니다."
    },
    {
      "text": "에펠탑은 겨울보다 여름에 조금 더 높습니다.",
      "why": "금속은 열에 의해 팽창합니다. 타워는 약 15cm 정도 늘어날 수 있습니다."
    },
    {
      "text": "웜뱃은 큐브 모양의 배설물을 만듭니다.",
      "why": "장의 모양은 굴러다니지 않고 영토를 표시하는 입방체를 제공합니다."
    },
    {
      "why": "번개가 통과하는 공기는 태양 표면의 온도가 약 5,500°C인 것과 비교하여 약 30,000°C에 도달할 수 있습니다.",
      "text": "번개는 태양 표면보다 더 뜨거울 수 있습니다."
    },
    {
      "why": "그들은 단맛 수용체가 부족합니다. 그들은 이 맛을 맛보지 않습니다.",
      "text": "고양이는 단맛을 인식하지 못합니다."
    },
    {
      "why": "몸의 앞부분인 두흉부에 위치합니다.",
      "text": "새우의 심장은 머리에 있습니다."
    },
    {
      "text": "기린의 목에는 인간과 마찬가지로 7개의 척추뼈가 있습니다.",
      "why": "그들은 훨씬 더 길다."
    },
    {
      "why": "사막은 더위가 아니라 강수량 부족으로 정의됩니다. 남극 대륙이 가장 큽니다.",
      "text": "세계에서 가장 큰 사막은 남극 대륙입니다."
    },
    {
      "text": "꿀벌은 춤을 추면서 꽃을 찾을 수 있는 곳을 알려줍니다.",
      "why": "\"흔들기 춤\"은 음식에 대한 방향과 거리를 제공합니다."
    },
    {
      "text": "플라밍고는 회색이나 흰색으로 태어납니다.",
      "why": "그들의 핑크색은 그들이 조금씩 먹는 음식의 색소에서 비롯됩니다."
    },
    {
      "why": "레이저 측정을 통해 매년 약 3.8cm씩 증가함을 확인할 수 있습니다.",
      "text": "달은 매년 약 4cm씩 지구로부터 멀어지고 있다."
    },
    {
      "why": "1바이트 = 8비트, 즉 256개의 가능한 값(0~255).",
      "text": "바이트는 8비트를 포함합니다."
    },
    {
      "text": "https의 \"s\"는 \"보안\"을 의미합니다.",
      "why": "이는 연결이 암호화되어 있어 도중에 감시하기가 어렵다는 것을 나타냅니다."
    },
    {
      "text": "1969년 ARPANET 네트워크에서 보낸 첫 번째 메시지는 \"LO\"라는 문자 뒤에 중단되었습니다.",
      "why": "“LOGIN”이 전송되는 동안 시스템이 다운되었습니다. 이는 유명한 일화가 되었습니다."
    },
    {
      "why": "해당 곤충은 '실제 최초의 버그 사례'라는 언급과 함께 로그북에 갇혔습니다. 그 단어는 이전에도 이미 존재했습니다.",
      "text": "1947년 하버드 컴퓨터에 갇힌 나방이 유명한 \"버그\" 이야기를 낳았습니다."
    },
    {
      "text": "브라우저 잠금은 사이트가 정직하다는 것을 증명하지 않습니다.",
      "why": "연결이 암호화되었다고만 나옵니다. 해적 사이트에도 자물쇠가 있을 수 있습니다."
    },
    {
      "text": "여러 단어로 구성된 문장은 기호가 포함된 짧은 단어보다 더 강력한 경우가 많습니다.",
      "why": "길이는 매우 중요합니다. 시도할 수 있는 조합이 더 많습니다."
    },
    {
      "text": "비밀번호가 도난당하더라도 이중 인증으로 계정을 보호합니다.",
      "why": "해커에게는 자신이 갖고 있지 않은 두 번째 요소(코드, 앱, 키)도 필요합니다."
    },
    {
      "text": "타조는 겁이 나면 모래 속에 머리를 묻습니다.",
      "why": "그들은 도망가거나 땅에 누워 있습니다. 아이디어는 둥지에 알을 반환하는 방식에서 비롯됩니다."
    },
    {
      "text": "우리는 뇌의 10%만 사용합니다.",
      "why": "우리는 잠자는 동안에도 다양한 시간에 뇌 전체를 사용합니다."
    },
    {
      "why": "너무 얇고 너무 멀기 때문에 낮은 궤도에서도 발견하기가 매우 어렵습니다.",
      "text": "중국의 만리장성은 달에서 육안으로 볼 수 있습니다."
    },
    {
      "text": "박쥐는 장님입니다.",
      "why": "그들은 어둠 속에서 길을 찾기 위해 보고 반향정위를 사용합니다."
    },
    {
      "text": "금붕어는 3초의 기억력을 가지고 있습니다.",
      "why": "그들은 식사 시간과 같은 일을 몇 달 동안 기억합니다."
    },
    {
      "text": "황소는 빨간색을 보기 때문에 돌진합니다.",
      "why": "그들은 색깔이 아닌 망토의 움직임에 반응합니다."
    },
    {
      "text": "번개는 결코 같은 곳에 두 번 치지 않습니다.",
      "why": "대형 고층 건물은 1년에 여러 차례 피해를 입습니다."
    },
    {
      "why": "유리는 인간의 규모로 흐르지 않습니다. 오래된 창유리는 단순히 고르지 않게 만들어졌습니다.",
      "text": "오래된 창문의 유리가 새서 바닥이 더 두꺼워졌습니다."
    },
    {
      "text": "여름에는 지구가 태양에 더 가깝기 때문에 덥습니다.",
      "why": "계절을 바꾸는 것은 지구 축의 기울기입니다. 1월 초에는 지구가 태양에 더욱 가까워집니다."
    },
    {
      "why": "이 이름은 마케팅 대행사가 만든 것이며 전혀 의미가 없습니다.",
      "text": "Wi-Fi는 \"무선 충실도\"를 의미합니다."
    },
    {
      "why": "제작자는 영국 코미디언 극단인 Monty Python의 이름을 따서 명명했습니다.",
      "text": "Python 언어의 이름은 뱀에서 유래되었습니다."
    },
    {
      "text": "개인정보 보호 브라우징을 사용하면 인터넷 서비스 제공업체가 귀하를 볼 수 없습니다.",
      "why": "기기의 기록만 삭제됩니다. 서비스 제공업체와 사이트는 항상 귀하의 연결을 확인합니다."
    },
    {
      "text": "바이러스 백신은 100% 보호하기에 충분합니다.",
      "why": "그것은 마법의 방패가 아니라 보조물이다. 업데이트와 주의는 여전히 필수적입니다."
    },
    {
      "why": "macOS를 포함한 모든 시스템에 악성 코드가 있습니다.",
      "text": "Apple 컴퓨터는 바이러스에 감염될 수 없습니다."
    },
    {
      "why": "주소가 모방되거나 계정이 해킹될 수 있습니다. 확실하지 않은 경우 다른 방법으로 문의하세요.",
      "text": "당신이 알고 있는 주소에서 오는 메시지는 반드시 그 사람이 쓴 것이다."
    },
    {
      "why": "길이의 승리: 25자는 기호를 포함하여 6자보다 더 많은 조합을 제공합니다.",
      "text": "기호가 포함된 6자 비밀번호는 25자 문구보다 더 안전합니다."
    },
    {
      "text": "카멜레온은 자신을 위장하기 위해서만 색깔을 바꿉니다.",
      "why": "또한 기분을 전달하고 온도를 조절하기 위해 색상을 변경합니다."
    },
    {
      "why": "최종 확장자가 중요합니다. \".exe\"는 프로그램입니다. 이중 확장은 속이는 데 사용됩니다.",
      "text": "\"photo.jpg.exe\"라는 파일은 반드시 이미지입니다."
    }
  ],
  "sw": [
    {
      "why": "Mioyo miwili husukuma damu kupitia matamvua, na wa tatu huituma kwenye sehemu nyingine za mwili.",
      "text": "Pweza ana mioyo mitatu."
    },
    {
      "why": "Zuhura huzunguka polepole sana (karibu siku 243 za Dunia) na kuzunguka Jua kwa takriban siku 225.",
      "text": "Kwenye Zuhura, siku hudumu zaidi ya mwaka mmoja."
    },
    {
      "text": "Kwa wataalamu wa mimea, ndizi ni beri, lakini sitroberi sio.",
      "why": "Beri halisi hutoka kwa ua moja na huweka mbegu zake ndani: hii ndio kesi ya ndizi, sio sitroberi."
    },
    {
      "text": "Mnara wa Eiffel ni wa juu kidogo wakati wa kiangazi kuliko wakati wa msimu wa baridi.",
      "why": "Ya chuma huongezeka kwa joto: mnara unaweza kupata karibu sentimita kumi na tano."
    },
    {
      "text": "Wombats hutengeneza kinyesi chenye umbo la mchemraba.",
      "why": "Sura ya matumbo yao inatoa cubes, ambayo si roll na alama ya wilaya yao."
    },
    {
      "why": "Hewa inayopitiwa na radi inaweza kufikia karibu 30,000°C, ikilinganishwa na karibu 5,500°C kwa uso wa Jua.",
      "text": "Mwanga wa umeme unaweza kuwa moto zaidi kuliko uso wa Jua."
    },
    {
      "why": "Hawana kipokezi tamu: hawaonja ladha hii.",
      "text": "Paka hazioni ladha tamu."
    },
    {
      "text": "Moyo wa shrimp uko kichwani mwake.",
      "why": "Iko katika sehemu ya mbele ya mwili, cephalothorax."
    },
    {
      "why": "Wao ni mrefu zaidi tu.",
      "text": "Twiga wana vertebrae saba kwenye shingo zao, kama wanadamu."
    },
    {
      "why": "Jangwa linafafanuliwa na ukosefu wa mvua, si kwa joto: Antaktika ndiyo kubwa zaidi.",
      "text": "Jangwa kubwa zaidi ulimwenguni ni Antarctica."
    },
    {
      "why": "\"Ngoma ya wiggle\" inatoa mwelekeo na umbali wa chakula.",
      "text": "Nyuki huonyesha mahali pa kupata maua kwa kucheza."
    },
    {
      "text": "Flamingo huzaliwa kijivu au nyeupe.",
      "why": "Rangi yao ya waridi hutokana na rangi katika chakula chao, ambayo wao hula kidogo kidogo."
    },
    {
      "text": "Mwezi unasonga mbali na Dunia kwa takriban sentimita 4 kwa mwaka.",
      "why": "Vipimo vya laser vinathibitisha hili: takriban 3.8 cm kila mwaka."
    },
    {
      "text": "Baiti ina biti 8.",
      "why": "Biti 1 = biti 8, i.e. maadili 256 yanayowezekana (kutoka 0 hadi 255)."
    },
    {
      "why": "Inaonyesha kwamba muunganisho umesimbwa kwa njia fiche, hivyo ni vigumu kupeleleza njiani.",
      "text": "\"s\" katika https inamaanisha \"salama\"."
    },
    {
      "text": "Ujumbe wa kwanza kabisa kutoka kwa mtandao wa ARPANET, mnamo 1969, ulisimama baada ya herufi \"LO\".",
      "why": "Mfumo ulianguka wakati \"LOGIN\" inatumwa: ikawa hadithi maarufu."
    },
    {
      "text": "Nondo iliyokwama kwenye kompyuta ya Harvard mnamo 1947 ilizua hadithi maarufu ya \"mdudu\".",
      "why": "Kidudu kilikwama kwenye daftari na kutajwa kwa \"kesi ya kwanza ya mdudu\". Neno tayari lilikuwepo hapo awali."
    },
    {
      "why": "Inasema tu kwamba muunganisho umesimbwa kwa njia fiche. Tovuti ya maharamia inaweza pia kuwa na kufuli.",
      "text": "Ufungaji wa kivinjari hauthibitishi kuwa tovuti ni ya uaminifu."
    },
    {
      "why": "Urefu ni muhimu sana: kuna michanganyiko mingi zaidi ya kujaribu.",
      "text": "Sentensi yenye maneno mengi mara nyingi huwa na nguvu zaidi kuliko neno fupi lenye ishara."
    },
    {
      "text": "Uthibitishaji mara mbili hulinda akaunti yako hata kama nenosiri lako limeibiwa.",
      "why": "Mdukuzi pia anahitaji kipengele cha pili (msimbo, programu, ufunguo), ambayo hana."
    },
    {
      "why": "Wanakimbia au kulala chini. Wazo linatokana na njia yao ya kurudisha mayai kwenye kiota.",
      "text": "Mbuni huzika vichwa vyao mchangani wanapoogopa."
    },
    {
      "why": "Tunatumia ubongo wote, kwa nyakati tofauti, hata wakati wa usingizi.",
      "text": "Tunatumia 10% tu ya ubongo wetu."
    },
    {
      "why": "Ni nyembamba sana na iko mbali sana: hata kutoka kwa obiti ya chini, ni ngumu sana kuiona.",
      "text": "Ukuta Mkuu wa Uchina unaweza kuonekana kwa jicho uchi kutoka kwa Mwezi."
    },
    {
      "text": "Popo ni vipofu.",
      "why": "Wanaona, na pia hutumia echolocation kutafuta njia yao gizani."
    },
    {
      "why": "Wanakumbuka mambo kwa miezi, kama nyakati za chakula.",
      "text": "Goldfish wana kumbukumbu ya sekunde tatu."
    },
    {
      "text": "Fahali huchaji kwa sababu wanaona nyekundu.",
      "why": "Wanaguswa na harakati za cape, sio rangi yake."
    },
    {
      "text": "Umeme haupigi mahali pamoja mara mbili.",
      "why": "Majengo makubwa, ya juu yanapigwa mara kadhaa kwa mwaka."
    },
    {
      "why": "Kioo hakitiririki kwa kiwango cha binadamu. Paneli za zamani za dirisha zilitengenezwa tu bila usawa.",
      "text": "Kioo katika madirisha ya zamani kimevuja: ndiyo sababu ni nene chini."
    },
    {
      "why": "Ni mwelekeo wa mhimili wa Dunia ambao hubadilisha misimu. Dunia iko karibu zaidi na Jua mapema Januari.",
      "text": "Ni joto wakati wa kiangazi kwa sababu Dunia iko karibu na Jua."
    },
    {
      "text": "Wi-Fi inamaanisha \"Uaminifu Bila Wireless\".",
      "why": "Jina hilo lilibuniwa na wakala wa uuzaji na halimaanishi chochote."
    },
    {
      "why": "Muundaji wake aliipa jina la Monty Python, kikundi cha wacheshi wa Uingereza.",
      "text": "Lugha ya Python ina jina lake kwa nyoka."
    },
    {
      "text": "Kuvinjari kwa faragha hukufanya usionekane na mtoa huduma wako wa mtandao.",
      "why": "Hufuta tu historia kwenye kifaa chako. Mtoa huduma na tovuti daima huona muunganisho wako."
    },
    {
      "text": "Antivirus inatosha kulindwa 100%.",
      "why": "Ni msaada, si ngao ya uchawi. Sasisho na tahadhari bado ni muhimu."
    },
    {
      "why": "Kuna programu hasidi kwa mifumo yote, pamoja na macOS.",
      "text": "Kompyuta za Apple haziwezi kupata virusi."
    },
    {
      "text": "Ujumbe unaotoka kwa anwani unayojua lazima uandikwe na mtu huyo.",
      "why": "Anwani inaweza kuigwa au akaunti ilidukuliwa. Ikiwa una shaka, uliza kwa njia nyingine."
    },
    {
      "text": "Nenosiri la herufi 6 lenye alama ni salama zaidi kuliko vifungu vya maneno 25.",
      "why": "Ushindi wa urefu: herufi 25 hutoa michanganyiko mingi zaidi ya 6, hata ikiwa na alama."
    },
    {
      "text": "Vinyonga hubadilisha rangi ili tu kujificha.",
      "why": "Pia hubadilisha rangi ili kuwasilisha hisia zao na kudhibiti halijoto yao."
    },
    {
      "text": "Faili inayoitwa \"photo.jpg.exe\" lazima iwe picha.",
      "why": "Ugani wa mwisho ni muhimu: \".exe\" ni programu. Upanuzi mara mbili hutumiwa kudanganya."
    }
  ]
}

export function factsForLocale(language: string | null | undefined): Fact[] {
  const locale = normalizePublicExperienceLanguage(language)
  if (locale === 'fr') return FACTS

  const copy = FACT_COPY[locale]
  if (!copy || copy.length !== FACTS.length) {
    throw new Error(`Missing true/false fact copy for locale "${locale}"`)
  }

  return FACTS.map((fact, index) => ({ ...fact, ...copy[index]! }))
}

/** Questions d'une partie : `count` faits, moitié vrais moitié faux, mélangés. */
export function drawFacts(count: number, rng: Rng, language: string | null | undefined = 'fr'): Fact[] {
  const facts = factsForLocale(language)
  const trues = shuffle(facts.filter(f => f.answer), rng)
  const falses = shuffle(facts.filter(f => !f.answer), rng)
  const half = Math.floor(count / 2)
  return shuffle([...trues.slice(0, half), ...falses.slice(0, count - half)], rng)
}
