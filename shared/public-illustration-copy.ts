import type { GiftPublicLanguage } from './gift-public-copy'

export type PublicIllustrationCopy = {
  title: string
  previous: string
  next: string
  pause: string
  resume: string
  dragHint: string
  loading: string
  unavailable: string
}

const COPY: Record<GiftPublicLanguage, PublicIllustrationCopy> = {
  fr: { title: 'Illustrations du site', previous: 'Illustration précédente', next: 'Illustration suivante', pause: 'Mettre en pause la rotation', resume: 'Reprendre la rotation', dragHint: 'Faites glisser l’objet pour le faire tourner.', loading: 'Chargement de l’objet 3D…', unavailable: 'L’objet 3D ne peut pas être affiché dans ce navigateur.' },
  en: { title: 'Site illustrations', previous: 'Previous illustration', next: 'Next illustration', pause: 'Pause rotation', resume: 'Resume rotation', dragHint: 'Drag the object to rotate it.', loading: 'Loading 3D object…', unavailable: 'This browser cannot display the 3D object.' },
  es: { title: 'Ilustraciones del sitio', previous: 'Ilustración anterior', next: 'Siguiente ilustración', pause: 'Pausar rotación', resume: 'Reanudar rotación', dragHint: 'Arrastra el objeto para hacerlo girar.', loading: 'Cargando objeto 3D…', unavailable: 'Este navegador no puede mostrar el objeto 3D.' },
  pt: { title: 'Ilustrações do site', previous: 'Ilustração anterior', next: 'Ilustração seguinte', pause: 'Pausar rotação', resume: 'Retomar rotação', dragHint: 'Arraste o objeto para o rodar.', loading: 'A carregar o objeto 3D…', unavailable: 'Este navegador não consegue mostrar o objeto 3D.' },
  de: { title: 'Website-Illustrationen', previous: 'Vorherige Illustration', next: 'Nächste Illustration', pause: 'Drehung pausieren', resume: 'Drehung fortsetzen', dragHint: 'Ziehe das Objekt, um es zu drehen.', loading: '3D-Objekt wird geladen…', unavailable: 'Dieser Browser kann das 3D-Objekt nicht anzeigen.' },
  it: { title: 'Illustrazioni del sito', previous: 'Illustrazione precedente', next: 'Illustrazione successiva', pause: 'Metti in pausa la rotazione', resume: 'Riprendi la rotazione', dragHint: 'Trascina l’oggetto per ruotarlo.', loading: 'Caricamento dell’oggetto 3D…', unavailable: 'Questo browser non può mostrare l’oggetto 3D.' },
  nl: { title: 'Site-illustraties', previous: 'Vorige illustratie', next: 'Volgende illustratie', pause: 'Rotatie pauzeren', resume: 'Rotatie hervatten', dragHint: 'Sleep het object om het te draaien.', loading: '3D-object laden…', unavailable: 'Deze browser kan het 3D-object niet weergeven.' },
  pl: { title: 'Ilustracje witryny', previous: 'Poprzednia ilustracja', next: 'Następna ilustracja', pause: 'Wstrzymaj obrót', resume: 'Wznów obrót', dragHint: 'Przeciągnij obiekt, aby go obrócić.', loading: 'Wczytywanie obiektu 3D…', unavailable: 'Ta przeglądarka nie może wyświetlić obiektu 3D.' },
  ru: { title: 'Иллюстрации сайта', previous: 'Предыдущая иллюстрация', next: 'Следующая иллюстрация', pause: 'Приостановить вращение', resume: 'Продолжить вращение', dragHint: 'Перетаскивайте объект, чтобы вращать его.', loading: 'Загрузка 3D-объекта…', unavailable: 'Этот браузер не может показать 3D-объект.' },
  uk: { title: 'Ілюстрації сайту', previous: 'Попередня ілюстрація', next: 'Наступна ілюстрація', pause: 'Призупинити обертання', resume: 'Продовжити обертання', dragHint: 'Перетягуйте об’єкт, щоб обертати його.', loading: 'Завантаження 3D-об’єкта…', unavailable: 'Цей браузер не може показати 3D-об’єкт.' },
  tr: { title: 'Site çizimleri', previous: 'Önceki çizim', next: 'Sonraki çizim', pause: 'Döndürmeyi duraklat', resume: 'Döndürmeye devam et', dragHint: 'Döndürmek için nesneyi sürükleyin.', loading: '3B nesne yükleniyor…', unavailable: 'Bu tarayıcı 3B nesneyi görüntüleyemiyor.' },
  ar: { title: 'رسومات الموقع', previous: 'الرسم السابق', next: 'الرسم التالي', pause: 'إيقاف الدوران مؤقتًا', resume: 'استئناف الدوران', dragHint: 'اسحب العنصر لتدويره.', loading: 'جارٍ تحميل العنصر ثلاثي الأبعاد…', unavailable: 'لا يمكن لهذا المتصفح عرض العنصر ثلاثي الأبعاد.' },
  hi: { title: 'साइट के चित्र', previous: 'पिछला चित्र', next: 'अगला चित्र', pause: 'घुमाव रोकें', resume: 'घुमाव फिर शुरू करें', dragHint: 'वस्तु को घुमाने के लिए उसे खींचें।', loading: '3D वस्तु लोड हो रही है…', unavailable: 'यह ब्राउज़र 3D वस्तु नहीं दिखा सकता।' },
  zh: { title: '网站插画', previous: '上一幅插画', next: '下一幅插画', pause: '暂停旋转', resume: '继续旋转', dragHint: '拖动模型即可旋转。', loading: '正在加载 3D 模型…', unavailable: '此浏览器无法显示 3D 模型。' },
  ja: { title: 'サイトのイラスト', previous: '前のイラスト', next: '次のイラスト', pause: '回転を一時停止', resume: '回転を再開', dragHint: 'オブジェクトをドラッグして回転できます。', loading: '3D オブジェクトを読み込み中…', unavailable: 'このブラウザーでは 3D オブジェクトを表示できません。' },
  ko: { title: '사이트 일러스트', previous: '이전 일러스트', next: '다음 일러스트', pause: '회전 일시 정지', resume: '회전 다시 시작', dragHint: '개체를 드래그하여 회전하세요.', loading: '3D 개체를 불러오는 중…', unavailable: '이 브라우저에서는 3D 개체를 표시할 수 없습니다.' },
  sw: { title: 'Vielelezo vya tovuti', previous: 'Kielelezo kilichotangulia', next: 'Kielelezo kinachofuata', pause: 'Sitisha mzunguko', resume: 'Endelea na mzunguko', dragHint: 'Buruta kifaa ili kukizungusha.', loading: 'Inapakia kifaa cha 3D…', unavailable: 'Kivinjari hiki hakiwezi kuonyesha kifaa cha 3D.' }
}

export function getPublicIllustrationCopy(language: string): PublicIllustrationCopy {
  const locale = language.toLowerCase().split('-')[0] as GiftPublicLanguage
  return COPY[locale] ?? COPY.en
}
