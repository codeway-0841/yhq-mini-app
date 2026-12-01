import type { InteractiveLessonSpec } from './BrilliantInteractiveEngine'

/**
 * Block 1 Sections 6..11 — Data-driven Brilliant Interactive Phase-1 lessons.
 * Each topic uses a distinct HeroMetaphor and tailored direct-manipulation steps
 * powered by BrilliantInteractiveEngine.
 */
export const BLOCK1_SECOND_HALF_LESSONS: Readonly<Record<number, InteractiveLessonSpec>> = {
  // Section 6: Ь И Ъ
  6: {
    id: 'block1-sec6-signs',
    steps: [
      {
        kind: 'intro',
        id: 'intro',
        metaphor: 'shield',
        title: { uz: 'Ь va Ъ — tovushsiz belgilar', ru: 'Ь и Ъ — буквы без звука' },
        subtitle: {
          uz: 'Ikkalasi ham alohida tovush bermaydi, lekin qo‘shni harflarning talaffuzini tubdan o‘zgartiradi.',
          ru: 'Обе буквы не обозначают звука, но меняют звучание соседних букв.',
        },
        sampleWord: 'СЪЕЛ',
        sampleHint: { uz: 'Ъ to‘siq qo‘yadi', ru: 'Ъ разделяет' },
      },
      {
        kind: 'toggle_lab',
        id: 'shield-lab',
        metaphor: 'shield',
        prompt: {
          uz: 'Ъ belgisini olib tashlang va farqni ko‘ring. Ъ nimani bajaradi?',
          ru: 'Переключите знак и сравните. Какую роль выполняет Ъ?',
        },
        toggleLabel: { uz: 'Ъ / Ь ni almashtirib ko‘ring', ru: 'Переключить СЪЕЛ ↔ СЕЛ' },
        beforeState: {
          word: 'СЪЕЛ',
          phonetic: '[с й’эл]',
          badge: { uz: 'Ъ undosh bilan Е orasiga to‘siq qo‘yadi', ru: 'Ъ не даёт С слиться с Е' },
        },
        afterState: {
          word: 'СЕЛ',
          phonetic: '[с’эл]',
          badge: { uz: 'Ъ siz С yumshaydi va [й’] yo‘qoladi', ru: 'Без Ъ согласный С смягчается' },
        },
        options: [
          { id: 'separate', label: { uz: 'Undosh va Е/Ё/Ю/Я orasini ajratadi', ru: 'Разделяет согласный и Е/Ё/Ю/Я' } },
          { id: 'soften', label: { uz: 'Oldingi undoshni yumshatadi', ru: 'Смягчает предыдущий согласный' } },
          { id: 'vowel', label: { uz: 'Yangi unli tovush qo‘shadi', ru: 'Добавляет новый гласный звук' } },
        ],
        correctOptionId: 'separate',
        whyTitle: { uz: 'Ayirish Ъ belgisi', ru: 'Разделительный Ъ' },
        why: {
          uz: 'Ъ faqat old qo‘shimcha (приставка) dan keyin, Е, Ё, Ю, Я oldida yozilib, undoshni unlidan ajratadi: СЪЕЛ → [с й’эл].',
          ru: 'Ъ пишется после приставки на согласный перед Е, Ё, Ю, Я и разделяет их: СЪЕЛ → [с й’эл].',
        },
      },
      {
        kind: 'sorter',
        id: 'sort-signs',
        prompt: {
          uz: 'So‘zlarni belgining vazifasiga ko‘ra ajrating',
          ru: 'Распределите слова по роли знака',
        },
        leftChamber: {
          label: { uz: 'Yumshatuvchi Ь', ru: 'Смягчающий Ь' },
          sub: { uz: 'undoshni yumshatadi', ru: 'делает согласный мягким' },
          tone: 'blue',
        },
        rightChamber: {
          label: { uz: 'Ayiruvchi Ь / Ъ', ru: 'Разделительный Ь / Ъ' },
          sub: { uz: '[й’] tovushini saqlaydi', ru: 'сохраняет звук [й’]' },
          tone: 'amber',
        },
        items: [
          { id: 'pen', label: 'ПЕНЬ', target: 'left' },
          { id: 'syel', label: 'СЪЕЛ', target: 'right' },
          { id: 'kon', label: 'КОНЬ', target: 'left' },
          { id: 'vyuga', label: 'ВЬЮГА', target: 'right' },
        ],
        whyTitle: { uz: 'Ь ning ikki vazifasi', ru: 'Две роли Ь и роль Ъ' },
        why: {
          uz: 'ПЕНЬ va КОНЬ da Ь oldingi undoshni yumshatadi. СЪЕЛ va ВЬЮГА da esa Ъ va Ь Е/Ю oldida ayiruvchi vazifasini bajaradi.',
          ru: 'В словах ПЕНЬ и КОНЬ Ь смягчает согласный. В словах СЪЕЛ и ВЬЮГА знаки разделяют согласный и гласный, сохраняя [й’].',
        },
      },
      {
        kind: 'summary',
        id: 'summary',
        metaphor: 'shield',
        title: { uz: 'Ь va Ъ — oltin qoida', ru: 'Ь и Ъ — главное правило' },
        points: [
          { uz: 'Ь va Ъ hech qachon alohida tovush bermaydi.', ru: 'Ь и Ъ никогда не обозначают отдельного звука.' },
          { uz: 'Ъ faqat ajratadi (приставка + Е, Ё, Ю, Я): СЪЕЛ, ОБЪЯВЛЕНИЕ.', ru: 'Ъ только разделяет после приставки перед Е, Ё, Ю, Я.' },
          { uz: 'Ь ham yumshatadi (КОНЬ), ham ajratadi (ВЬЮГА, СЕМЬЯ).', ru: 'Ь и смягчает (КОНЬ), и разделяет в корне (ВЬЮГА, СЕМЬЯ).' },
        ],
      },
    ],
  },

  // Section 7: БУКВЫ Е, Ё, Ю, Я
  7: {
    id: 'block1-sec7-iotated',
    steps: [
      {
        kind: 'intro',
        id: 'intro',
        metaphor: 'prism',
        title: { uz: 'Е, Ё, Ю, Я — prizma harflar', ru: 'Е, Ё, Ю, Я — буквы-призмы' },
        subtitle: {
          uz: 'Bu 4 ta harf o‘rniga qarab goh 2 ta tovush ([й’]+unli), goh 1 ta tovush beradi.',
          ru: 'Эти 4 буквы в зависимости от позиции дают либо 2 звука ([й’]+гласный), либо 1 звук.',
        },
        sampleWord: 'ЯМА',
        sampleHint: { uz: 'Я → [й’ + а]', ru: 'Я → [й’ + а]' },
      },
      {
        kind: 'toggle_lab',
        id: 'prism-lab',
        metaphor: 'prism',
        prompt: {
          uz: 'ЯМА va МЯЧ ni solishtiring. Qachon Я harfi 2 ta tovush beradi?',
          ru: 'Сравните ЯМА и МЯЧ. Когда буква Я даёт 2 звука?',
        },
        toggleLabel: { uz: 'ЯМА ↔ МЯЧ ni solishtiring', ru: 'Сравнить ЯМА ↔ МЯЧ' },
        beforeState: {
          word: 'ЯМА',
          phonetic: '[й’ама]',
          badge: { uz: 'So‘z boshida: 2 ta tovush [й’ + а]', ru: 'В начале слова: 2 звука [й’ + а]' },
        },
        afterState: {
          word: 'МЯЧ',
          phonetic: '[м’ач’]',
          badge: { uz: 'Undoshdan keyin: 1 ta tovush [а], М yumshaydi', ru: 'После согласного: 1 звук [а], М мягкий' },
        },
        options: [
          { id: 'three-pos', label: { uz: 'So‘z boshida, unlidan keyin, Ь/Ъ dan keyin', ru: 'В начале слова, после гласной и после Ь/Ъ' } },
          { id: 'after-cons', label: { uz: 'Har doim undoshdan keyin', ru: 'Всегда после согласного' } },
          { id: 'always', label: { uz: 'Istalgan joyda doim 2 ta tovush', ru: 'В любой позиции всегда 2 звука' } },
        ],
        correctOptionId: 'three-pos',
        whyTitle: { uz: '3 ta maxsus pozitsiya', ru: '3 позиции для 2 звуков' },
        why: {
          uz: 'Е, Ё, Ю, Я faqat 3 holatda 2 ta tovush beradi: 1) so‘z boshida (ЯМА), 2) unlidan keyin (МАЯК), 3) Ь/Ъ dan keyin (ВЬЮГА).',
          ru: 'Е, Ё, Ю, Я дают 2 звука в 3 позициях: в начале слова (ЯМА), после гласной (МАЯК) и после Ь/Ъ (ВЬЮГА).',
        },
      },
      {
        kind: 'sorter',
        id: 'sort-prism',
        prompt: {
          uz: 'Е, Ё, Ю, Я nechta tovush berishiga qarab ajrating',
          ru: 'Распределите слова: 2 звука или 1 звук',
        },
        leftChamber: {
          label: { uz: '2 ta tovush', ru: '2 звука ([й’]+гл.)' },
          sub: { uz: 'boshi / unli / Ь, Ъ', ru: 'начало / гласная / Ь, Ъ' },
          tone: 'violet',
        },
        rightChamber: {
          label: { uz: '1 ta tovush', ru: '1 звук (мягкость)' },
          sub: { uz: 'undoshdan keyin', ru: 'после согласного' },
          tone: 'emerald',
        },
        items: [
          { id: 'yula', label: 'ЮЛА', target: 'left' },
          { id: 'les', label: 'ЛЕС', target: 'right' },
          { id: 'mayak', label: 'МАЯК', target: 'left' },
          { id: 'myod', label: 'МЁД', target: 'right' },
        ],
        whyTitle: { uz: 'Yodda tuting', ru: 'Запомните' },
        why: {
          uz: 'ЮЛА (so‘z boshi) va МАЯК (unlidan keyin) da 2 ta tovush. ЛЕС va МЁД da undoshdan keyin kelgani uchun 1 ta tovush beradi.',
          ru: 'В ЮЛА (начало слова) и МАЯК (после гласной) — 2 звука. В ЛЕС и МЁД после согласного — 1 звук.',
        },
      },
      {
        kind: 'summary',
        id: 'summary',
        metaphor: 'prism',
        title: { uz: 'Е, Ё, Ю, Я — qisqa xulosa', ru: 'Е, Ё, Ю, Я — итог' },
        points: [
          { uz: '2 ta tovush: so‘z boshida (ЁЖ), unlidan keyin (ПОЁТ), Ь/Ъ dan keyin (СЪЕЛ).', ru: '2 звука: в начале (ЁЖ), после гласной (ПОЁТ), после Ь/Ъ (СЪЕЛ).' },
          { uz: '1 ta tovush: undoshdan keyin (ЛЕС, МЁД, МЯЧ) — oldingi undoshni yumshatadi.', ru: '1 звук: после согласного (ЛЕС, МЁД, МЯЧ) — смягчает согласный.' },
        ],
      },
    ],
  },

  // Section 8: СЛОГ
  8: {
    id: 'block1-sec8-syllable',
    steps: [
      {
        kind: 'intro',
        id: 'intro',
        metaphor: 'slicer',
        title: { uz: 'Bo‘g‘in (Слог) — unlilar soni', ru: 'Слог — сколько гласных, столько слогов' },
        subtitle: {
          uz: 'Rus tilida so‘zda nechta unli harf bo‘lsa, xuddi shuncha bo‘g‘in bo‘ladi.',
          ru: 'В русском языке слог образует гласный: сколько гласных, столько и слогов.',
        },
        sampleWord: 'МО-ЛО-КО',
        sampleHint: { uz: '3 ta unli = 3 ta bo‘g‘in', ru: '3 гласных = 3 слога' },
      },
      {
        kind: 'letter_tap',
        id: 'slice-moloko',
        mode: 'split',
        prompt: {
          uz: 'МОЛОКО so‘zini bo‘g‘inlarga ajratish uchun harflar orasiga bosing',
          ru: 'Нажмите между буквами, чтобы разделить МОЛОКО на слоги',
        },
        word: 'МОЛОКО',
        correctIndices: [1, 3],
        hint: { uz: '2 ta kesish chizig‘i qo‘ying: МО | ЛО | КО', ru: 'Поставьте 2 разделителя: МО | ЛО | КО' },
        whyTitle: { uz: 'Ochiq bo‘g‘in qoidasi', ru: 'Правило открытого слога' },
        why: {
          uz: 'МО-ЛО-КО so‘zida 3 ta unli bor (О, О, О). Har bir bo‘g‘in unli bilan tugaydi — bu ochiq bo‘g‘inlar.',
          ru: 'В слове МО-ЛО-КО три гласных — значит три слога. Все они оканчиваются на гласный (открытые).',
        },
      },
      {
        kind: 'sorter',
        id: 'sort-syllables',
        prompt: {
          uz: 'Bo‘g‘inlarni ochiq (unli bilan tugaydi) va yopiq (undosh bilan) guruhlarga ajrating',
          ru: 'Распределите слоги на открытые и закрытые',
        },
        leftChamber: {
          label: { uz: 'Ochiq bo‘g‘in', ru: 'Открытый слог' },
          sub: { uz: 'unli bilan tugaydi', ru: 'оканчивается на гласный' },
          tone: 'emerald',
        },
        rightChamber: {
          label: { uz: 'Yopiq bo‘g‘in', ru: 'Закрытый слог' },
          sub: { uz: 'undosh bilan tugaydi', ru: 'оканчивается на согласный' },
          tone: 'blue',
        },
        items: [
          { id: 'ma', label: 'МА', target: 'left' },
          { id: 'dom', label: 'ДОМ', target: 'right' },
          { id: 'ko', label: 'КО', target: 'left' },
          { id: 'son', label: 'СОН', target: 'right' },
        ],
        whyTitle: { uz: 'Ochiq va yopiq bo‘g‘in', ru: 'Открытые и закрытые слоги' },
        why: {
          uz: 'Unli tovush bilan tugagan bo‘g‘in — ochiq (МА, КО). Undosh bilan tugagan bo‘g‘in — yopiq (ДОМ, СОН).',
          ru: 'Слог на гласный — открытый (МА, КО). Слог на согласный — закрытый (ДОМ, СОН).',
        },
      },
      {
        kind: 'summary',
        id: 'summary',
        metaphor: 'slicer',
        title: { uz: 'Bo‘g‘in — oltin qoidalar', ru: 'Слог — главное' },
        points: [
          { uz: 'Nechta unli bo‘lsa — shuncha bo‘g‘in (МО-ЛО-КО = 3).', ru: 'Сколько в слове гласных, столько и слогов.' },
          { uz: 'Ochiq bo‘g‘in unli bilan (ВО-ДА), yopiq bo‘g‘in undosh bilan (ДОМ) tugaydi.', ru: 'Открытый слог оканчивается на гласный, закрытый — на согласный.' },
        ],
      },
    ],
  },

  // Section 9: УДАРЕНИЕ
  9: {
    id: 'block1-sec9-stress',
    steps: [
      {
        kind: 'intro',
        id: 'intro',
        metaphor: 'pulse',
        title: { uz: 'Urg‘u (Ударение) — kuchli unli', ru: 'Ударение — выделение слога голосом' },
        subtitle: {
          uz: 'Rus tilida urg‘u erkin (har xil bo‘g‘inga tushadi) va ba’zan so‘z ma’nosini o‘zgartiradi.',
          ru: 'В русском языке ударение разноместное и может менять смысл слова.',
        },
        sampleWord: 'ЗАМОК',
        sampleHint: { uz: 'зАмок (qasr) ≠ замОк (qulf)', ru: 'зАмок ≠ замОк' },
      },
      {
        kind: 'letter_tap',
        id: 'stress-zvonit',
        mode: 'single',
        prompt: {
          uz: 'ЗВОНИТ so‘zida urg‘u qaysi unliga tushadi? Harfni bosing',
          ru: 'На какую гласную падает ударение в слове ЗВОНИТ? Нажмите букву',
        },
        word: 'ЗВОНИТ',
        speakText: 'звони́т',
        correctIndices: [4],
        hint: { uz: 'Ko‘p adashiladigan imtihon so‘zi!', ru: 'Частое экзаменационное слово!' },
        whyTitle: { uz: 'To‘g‘ri talaffuz: звони́т', ru: 'Правильно: звони́т' },
        why: {
          uz: '«Звонить» fe’lining barcha shakllarida urg‘u oxirgi bo‘g‘inga tushadi: звони́т, звоня́т, позвони́т.',
          ru: 'В глаголе «звонить» ударение всегда падает на окончание: звони́т, звоня́т, позвони́т.',
        },
      },
      {
        kind: 'letter_tap',
        id: 'stress-torty',
        mode: 'single',
        prompt: {
          uz: 'ТОРТЫ so‘zida urg‘u qaysi unliga tushadi?',
          ru: 'Отметьте ударную гласную в слове ТОРТЫ',
        },
        word: 'ТОРТЫ',
        speakText: 'то́рты',
        correctIndices: [1],
        hint: { uz: 'Ko‘plikda ham urg‘u o‘zgarmaydi', ru: 'Во множественном числе ударение остаётся на основе' },
        whyTitle: { uz: 'To‘g‘ri talaffuz: то́рты', ru: 'Правильно: то́рты' },
        why: {
          uz: '«Торт — то́рты», «шарф — ша́рфы» kabi so‘zlarda urg‘u o‘zakda qoladi.',
          ru: 'В словах то́рты, ша́рфы, ба́нты ударение неподвижно на корне.',
        },
      },
      {
        kind: 'summary',
        id: 'summary',
        metaphor: 'pulse',
        title: { uz: 'Urg‘u — eslab qoling', ru: 'Ударение — запомните' },
        points: [
          { uz: 'Ё harfi bor so‘zlarda urg‘u deyarli doim Ё ga tushadi (свёкла).', ru: 'Буква Ё в русских словах почти всегда ударная (свёкла).' },
          { uz: 'Imtihon xitlari: звони́т, то́рты, ша́рфы, краси́вее.', ru: 'Слова-ловушки: звони́т, то́рты, ша́рфы, краси́вее.' },
        ],
      },
    ],
  },

  // Section 10: ФОНЕТИЧЕСКИЙ РАЗБОР
  10: {
    id: 'block1-sec10-phonetic-analysis',
    steps: [
      {
        kind: 'intro',
        id: 'intro',
        metaphor: 'xray',
        title: { uz: 'Fonetik tahlil — so‘z rentgeni', ru: 'Фонетический разбор — рентген слова' },
        subtitle: {
          uz: 'Fonetik tahlilda biz harflarni emas, aynan eshitiladigan tovushlarni sanaymiz va tavsiflaymiz.',
          ru: 'При разборе мы анализируем реальные звуки, а не просто написание букв.',
        },
        sampleWord: 'ЁЖ',
        sampleHint: { uz: '2 harf → 3 tovush [й’ош]', ru: '2 буквы → 3 звука [й’ош]' },
      },
      {
        kind: 'xray_count',
        id: 'xray-yozh',
        prompt: {
          uz: 'ЁЖ so‘zida nechta harf va nechta tovush bor?',
          ru: 'Сколько букв и сколько звуков в слове ЁЖ?',
        },
        word: 'ЁЖ',
        breakdown: [
          { letter: 'Ё', sound: '[й’] + [о]' },
          { letter: 'Ж', sound: '[ш] (jarangsiz)' },
        ],
        leftLabel: { uz: 'Harflar', ru: 'Буквы' },
        rightLabel: { uz: 'Tovushlar', ru: 'Звуки' },
        correctLeft: 2,
        correctRight: 3,
        bank: [1, 2, 3, 4, 5],
        whyTitle: { uz: 'ЁЖ → [й’ош]', ru: 'ЁЖ → [й’ош]' },
        why: {
          uz: 'Ё so‘z boshida 2 ta tovush ([й’], [о]) beradi, Ж esa so‘z oxirida jarangsizlashib [ш] bo‘lib eshitiladi. Jami: 2 harf, 3 tovush.',
          ru: 'Ё в начале слова даёт 2 звука [й’] и [о], а Ж на конце оглушается в [ш]. Итого: 2 буквы, 3 звука.',
        },
      },
      {
        kind: 'xray_count',
        id: 'xray-kon',
        prompt: {
          uz: 'КОНЬ so‘zida nechta harf va nechta tovush bor?',
          ru: 'Сколько букв и сколько звуков в слове КОНЬ?',
        },
        word: 'КОНЬ',
        breakdown: [
          { letter: 'К', sound: '[к]' },
          { letter: 'О', sound: '[о]' },
          { letter: 'Н', sound: '[н’]' },
          { letter: 'Ь', sound: '[—]' },
        ],
        leftLabel: { uz: 'Harflar', ru: 'Буквы' },
        rightLabel: { uz: 'Tovushlar', ru: 'Звуки' },
        correctLeft: 4,
        correctRight: 3,
        bank: [2, 3, 4, 5, 6],
        whyTitle: { uz: 'КОНЬ → [кон’]', ru: 'КОНЬ → [кон’]' },
        why: {
          uz: 'Ь tovush bermaydi, faqat Н ni yumshatadi ([н’]). Shuning uchun 4 ta harf, lekin 3 ta tovush.',
          ru: 'Ь звука не обозначает, только смягчает [н’]. Поэтому 4 буквы, но 3 звука.',
        },
      },
      {
        kind: 'summary',
        id: 'summary',
        metaphor: 'xray',
        title: { uz: 'Fonetik tahlil tartibi', ru: 'Алгоритм фонетического разбора' },
        points: [
          { uz: '1) Bo‘g‘inlarga bo‘ling va urg‘uni qo‘ying.', ru: '1) Разделите на слоги и поставьте ударение.' },
          { uz: '2) Transkripsiyani yozing (Ё/Е/Ю/Я, Ь/Ъ va jarangsizlanishga qarang).', ru: '2) Запишите транскрипцию с учётом позиций букв и оглушения.' },
          { uz: '3) Harflar soni va tovushlar sonini alohida sanang.', ru: '3) Посчитайте отдельно количество букв и количество звуков.' },
        ],
      },
    ],
  },

  // Section 11: ОРФОЭПИЧЕСКИЕ НОРМЫ
  11: {
    id: 'block1-sec11-orthoepy',
    steps: [
      {
        kind: 'intro',
        id: 'intro',
        metaphor: 'studio',
        title: { uz: 'Orfoepiya — to‘g‘ri talaffuz studiyasi', ru: 'Орфоэпия — нормы произношения' },
        subtitle: {
          uz: 'Rus tilida ko‘p so‘zlar yozilganidek emas, adabiy talaffuz me’yoriga ko‘ra o‘qiladi.',
          ru: 'Многие русские слова произносятся не так, как пишутся — по орфоэпической норме.',
        },
        sampleWord: 'ЧТО',
        sampleHint: { uz: '[што] deb o‘qiladi', ru: 'читается [што]' },
      },
      {
        kind: 'toggle_lab',
        id: 'ortho-chto',
        metaphor: 'studio',
        prompt: {
          uz: 'КОНЕЧНО so‘zining adabiy talaffuzi qaysi?',
          ru: 'Как правильно произносится слово КОНЕЧНО по норме?',
        },
        toggleLabel: { uz: 'Yozilishi ↔ Talaffuzini ko‘ring', ru: 'Написание ↔ Произношение' },
        beforeState: {
          word: 'КОНЕЧНО',
          phonetic: 'ЧН → [шн]',
          badge: { uz: 'ЧН birikmasi bu so‘zda [шн] bo‘lib o‘qiladi', ru: 'Сочетание ЧН здесь произносится как [шн]' },
        },
        afterState: {
          word: 'ЧТО',
          phonetic: 'ЧТ → [шт]',
          badge: { uz: 'ЧТО va ЧТОБЫ ham [шт] bilan aytiladi', ru: 'ЧТО и ЧТОБЫ тоже читаются через [шт]' },
        },
        options: [
          { id: 'shn', label: { uz: '[кан’эшна] — ШН bilan', ru: '[кан’эшна] — через ШН' } },
          { id: 'chn', label: { uz: '[кан’эчна] — ЧН bilan', ru: '[кан’эчна] — через ЧН' } },
        ],
        correctOptionId: 'shn',
        whyTitle: { uz: 'ЧН → [шн] me’yori', ru: 'Норма ЧН → [шн]' },
        why: {
          uz: '«Конечно», «скучно», «яичница» so‘zlarida ЧН birikmasi adabiy tilda [шн] deb talaffuz qilinadi.',
          ru: 'В словах «конечно», «скучно», «яичница» нормой является произношение [шн].',
        },
      },
      {
        kind: 'letter_tap',
        id: 'ortho-svekla',
        mode: 'single',
        prompt: {
          uz: 'СВЁКЛА so‘zida urg‘u qaysi harfga tushadi?',
          ru: 'На какую букву падает ударение в слове СВЁКЛА?',
        },
        word: 'СВЁКЛА',
        speakText: 'свёкла',
        correctIndices: [2],
        hint: { uz: 'Ё harfini eslang!', ru: 'Вспомните правило буквы Ё!' },
        whyTitle: { uz: 'To‘g‘ri: свёкла', ru: 'Правильно: свёкла' },
        why: {
          uz: 'Rus tilida Ё doim urg‘uli: свёкла (sveklá deyish xato).',
          ru: 'Буква Ё всегда ударная: свёкла (не «свекла́»).',
        },
      },
      {
        kind: 'summary',
        id: 'summary',
        metaphor: 'studio',
        title: { uz: 'Orfoepiya — asosiy me’yorlar', ru: 'Орфоэпия — главные нормы' },
        points: [
          { uz: 'ЧТО → [што], КОНЕЧНО → [кан’эшна], СКУЧНО → [скушна].', ru: 'ЧТО → [што], КОНЕЧНО → [кан’эшна], СКУЧНО → [скушна].' },
          { uz: 'Urg‘u me’yorlari: звони́т, то́рты, свёкла, краси́вее, балова́ть.', ru: 'Ударение: звони́т, то́рты, свёкла, краси́вее, балова́ть.' },
        ],
      },
    ],
  },
}
