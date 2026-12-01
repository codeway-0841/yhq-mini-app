import type { InteractiveLessonSpec } from './BrilliantInteractiveEngine'

/**
 * Block 1 Sections 6..11 — Genuine Brilliant 3-Act Lessons:
 * KASHFIYOT (Discovery, zero spoilers) → QOIDA (Visual Formula) → AMALIYOT (Guided Practice).
 * Topic titles stay aligned with outline.json.
 */
export const BLOCK1_SECOND_HALF_LESSONS: Readonly<Record<number, InteractiveLessonSpec>> = {
  // ─────────────────────────────────────────────────────────────
  // Section 6: Ь И Ъ
  // ─────────────────────────────────────────────────────────────
  6: {
    id: 'block1-sec6-signs',
    steps: [
      {
        kind: 'toggle_lab',
        id: 'sec6-discover-syel',
        act: 'discovery',
        metaphor: 'shield',
        prompt: {
          uz: 'Ikkala so‘zni tinglang. Ъ olib tashlanganda nima o‘zgardi?',
          ru: 'Послушайте оба слова. Что изменилось, когда убрали Ъ?',
        },
        toggleLabel: { uz: 'Ъ ni olib tashlab solishtiring', ru: 'Убрать / вернуть Ъ' },
        beforeState: {
          word: 'СЪЕЛ',
          phonetic: '[с й’эл]',
          badge: { uz: 'Ma’nosi: «Yedi» (ovqat yedi)', ru: 'Значение: «съел еду»' },
        },
        afterState: {
          word: 'СЕЛ',
          phonetic: '[с’эл]',
          badge: { uz: 'Ma’nosi: «O‘tirdi» (stulga o‘tirdi)', ru: 'Значение: «сел на стул»' },
        },
        options: [
          { id: 'merge', label: { uz: 'С va Е qo‘shilib ketdi, [й’] yo‘qoldi va ma’no o‘zgardi', ru: 'С и Е слились, [й’] исчез и смысл слова изменился' } },
          { id: 'silent', label: { uz: 'Talaffuz ham, ma’no ham o‘zgarmadi', ru: 'Ни звучание, ни смысл не изменились' } },
          { id: 'stress', label: { uz: 'Faqat urg‘u boshqa harfga ko‘chdi', ru: 'Только ударение перешло на другую букву' } },
        ],
        correctOptionId: 'merge',
        whyTitle: { uz: 'Ъ — ayiruvchi to‘siq', ru: 'Ъ — разделительный барьер' },
        why: {
          uz: 'Ъ o‘zi tovush bermaydi, lekin С va Е orasida to‘siq bo‘lib, [й’] tovushini saqlab qoladi: СЪЕЛ [с й’эл] ≠ СЕЛ [с’эл].',
          ru: 'Ъ не даёт звука, но не позволяет согласной С слиться с Е, сохраняя [й’]: СЪЕЛ [с й’эл] ≠ СЕЛ [с’эл].',
        },
      },
      {
        kind: 'rule_card',
        id: 'sec6-rule',
        act: 'rule',
        metaphor: 'shield',
        title: { uz: 'Qachon Ъ, qachon Ь yoziladi?', ru: 'Когда пишется Ъ, а когда Ь?' },
        subtitle: {
          uz: 'Ikkalasi ham alohida tovush bermaydi, lekin o‘rni qat’iy farq qiladi:',
          ru: 'Оба знака не дают звука, но их позиции строго различаются:',
        },
        rules: [
          {
            formula: 'Приставка + Ъ + Е, Ё, Ю, Я',
            meaning: { uz: 'Undoshga tugagan old qo‘shimchadan keyin faqat Ъ yoziladi', ru: 'После приставки на согласный перед Е, Ё, Ю, Я — только Ъ' },
            example: 'ОБЪЯВЛЕНИЕ',
            tone: 'amber',
          },
          {
            formula: 'Корень + Ь + Е, Ё, Ю, Я, И',
            meaning: { uz: 'So‘z o‘zagi ichida (old qo‘shimchadan keyin emas) — ayiruvchi Ь', ru: 'Внутри корня (не после приставки) — разделительный Ь' },
            example: 'ВЬЮГА',
            tone: 'violet',
          },
          {
            formula: 'Undosh + Ь',
            meaning: { uz: 'So‘z oxirida yoki undosh oldida yumshatish uchun — faqat Ь', ru: 'В конце слова или перед согласным для мягкости — только Ь' },
            example: 'МЕЛЬ',
            tone: 'blue',
          },
        ],
      },
      {
        kind: 'blank_fill',
        id: 'sec6-blank-obyavlenie',
        act: 'practice',
        prompt: {
          uz: '«ОБ» — old qo‘shimcha (приставка). Bo‘sh joyga qaysi belgi qo‘yiladi?',
          ru: '«ОБ» — это приставка на согласный. Какой знак нужен в пропуске?',
        },
        beforeBlank: 'ОБ',
        afterBlank: 'ЯВЛЕНИЕ',
        meaningCue: { uz: 'Ma’nosi: e’lon', ru: 'Значение: сообщение, афиша' },
        speakWord: 'объявление',
        choices: [
          { id: 'hard', label: 'Ъ' },
          { id: 'soft', label: 'Ь' },
          { id: 'none', label: '—', insertText: '' },
        ],
        correctChoiceId: 'hard',
        whyTitle: { uz: 'ОБ + Ъ + ЯВЛЕНИЕ', ru: 'ОБ + Ъ + ЯВЛЕНИЕ' },
        why: {
          uz: '«ОБ-» undoshga tugagan old qo‘shimcha, undan keyin Я kelgan — shuning uchun qat’iy Ъ yoziladi.',
          ru: 'После приставки на согласный «ОБ-» перед буквой Я всегда пишется Ъ.',
        },
      },
      {
        kind: 'blank_fill',
        id: 'sec6-blank-vyuga',
        act: 'practice',
        prompt: {
          uz: 'Bu so‘zda old qo‘shimcha yo‘q — hammasi bitta o‘zak. Qaysi belgi qo‘yiladi?',
          ru: 'В этом слове нет приставки — это один корень. Какой знак нужен?',
        },
        beforeBlank: 'В',
        afterBlank: 'ЮГА',
        meaningCue: { uz: 'Ma’nosi: qor bo‘roni', ru: 'Значение: снежная буря' },
        speakWord: 'вьюга',
        choices: [
          { id: 'hard', label: 'Ъ' },
          { id: 'soft', label: 'Ь' },
          { id: 'none', label: '—', insertText: '' },
        ],
        correctChoiceId: 'soft',
        whyTitle: { uz: 'O‘zak ichida — ВЬЮГА', ru: 'Внутри корня — ВЬЮГА' },
        why: {
          uz: '«Вьюг-» o‘zak ichida Ю oldida ayiruvchi Ь yoziladi (Ъ faqat old qo‘shimchadan keyin ishlatiladi).',
          ru: 'Внутри корня перед Ю пишется разделительный Ь (Ъ пишется только после приставок).',
        },
      },
      {
        kind: 'sorter',
        id: 'sec6-sort',
        act: 'practice',
        prompt: {
          uz: 'Har bir so‘zda belgi qanday vazifa bajarayotganini ajrating',
          ru: 'Определите роль знака в каждом слове',
        },
        leftChamber: {
          label: { uz: 'Yumshatadi (Ь)', ru: 'Смягчает (Ь)' },
          sub: { uz: 'undoshni yumshoq qiladi', ru: 'делает согласный мягким' },
          tone: 'blue',
        },
        rightChamber: {
          label: { uz: 'Ajratadi (Ъ / Ь)', ru: 'Разделяет (Ъ / Ь)' },
          sub: { uz: '[й’] tovushini saqlaydi', ru: 'сохраняет [й’] перед гласной' },
          tone: 'amber',
        },
        items: [
          { id: 'brat', label: 'БРАТЬ', target: 'left' },
          { id: 'podezd', label: 'ПОДЪЕЗД', target: 'right' },
          { id: 'mel', label: 'МЕЛЬ', target: 'left' },
          { id: 'semya', label: 'СЕМЬЯ', target: 'right' },
        ],
        whyTitle: { uz: 'To‘g‘ri ajratildi', ru: 'Верное распределение' },
        why: {
          uz: 'БРАТЬ va МЕЛЬ da Ь oxirgi undoshni yumshatadi. ПОДЪЕЗД va СЕМЬЯ da Ъ va Ь Е/Я oldida ayiruvchi vazifasini bajaradi.',
          ru: 'В БРАТЬ и МЕЛЬ Ь смягчает согласный. В ПОДЪЕЗД и СЕМЬЯ знаки разделяют согласный и Е/Я.',
        },
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Section 7: БУКВЫ Е, Ё, Ю, Я
  // ─────────────────────────────────────────────────────────────
  7: {
    id: 'block1-sec7-iotated',
    steps: [
      {
        kind: 'toggle_lab',
        id: 'sec7-discover',
        act: 'discovery',
        metaphor: 'prism',
        prompt: {
          uz: 'ЯМА va МЯЧ ni solishtiring. Nega bitta Я harfi ikki xil tovush beryapti?',
          ru: 'Сравните ЯМА и МЯЧ. Почему одна буква Я звучит по-разному?',
        },
        toggleLabel: { uz: 'ЯМА ↔ МЯЧ ni almashtiring', ru: 'Переключить ЯМА ↔ МЯЧ' },
        beforeState: {
          word: 'ЯМА',
          phonetic: '[й’ама]',
          badge: { uz: 'Ma’nosi: «Chuqur» (3 harf → 4 tovush)', ru: 'Значение: «яма» (3 буквы → 4 звука)' },
        },
        afterState: {
          word: 'МЯЧ',
          phonetic: '[м’ач’]',
          badge: { uz: 'Ma’nosi: «To‘p» (3 harf → 3 tovush)', ru: 'Значение: «мяч» (3 буквы → 3 звука)' },
        },
        options: [
          { id: 'pos', label: { uz: 'So‘z boshida Я 2 tovush [й’+а], undoshdan keyin 1 tovush [а] beradi', ru: 'В начале слова Я даёт 2 звука [й’+а], после согласного — 1 звук [а]' } },
          { id: 'stress', label: { uz: 'Я faqat urg‘u tushmaganda 2 tovush beradi', ru: 'Я даёт 2 звука только без ударения' } },
          { id: 'always', label: { uz: 'Ikkala so‘zda ham Я 2 ta tovush beradi', ru: 'В обоих словах Я даёт 2 звука' } },
        ],
        correctOptionId: 'pos',
        whyTitle: { uz: 'O‘ringa qarab o‘zgaradi', ru: 'Зависит от позиции' },
        why: {
          uz: 'ЯМА da Я so‘z boshida turibdi → [й’+а] (2 tovush). МЯЧ da М undoshidan keyin kelgan → [а] (1 tovush) va М ni yumshatadi.',
          ru: 'В слове ЯМА буква Я в начале → 2 звука [й’+а]. В МЯЧ после согласного М → 1 звук [а] и мягкость М.',
        },
      },
      {
        kind: 'rule_card',
        id: 'sec7-rule',
        act: 'rule',
        metaphor: 'prism',
        title: { uz: 'Е, Ё, Ю, Я — 2 tovush qoidasi', ru: 'Когда Е, Ё, Ю, Я дают 2 звука?' },
        subtitle: {
          uz: 'Faqat 3 ta holatda [й’] + unli bo‘lib ajraladi; qolgan paytda 1 ta tovush:',
          ru: 'Распадаются на [й’] + гласный ровно в 3 позициях:',
        },
        rules: [
          {
            formula: '1) So‘z boshida',
            meaning: { uz: 'Я, Ё, Ю, Е bilan boshlangan har qanday so‘zda → 2 tovush', ru: 'В самом начале слова → 2 звука' },
            example: 'ЮЛА',
            tone: 'violet',
          },
          {
            formula: '2) Unlidan keyin',
            meaning: { uz: 'Oldida boshqa unli harf tursa → 2 tovush', ru: 'Сразу после другой гласной → 2 звука' },
            example: 'МАЯК',
            tone: 'emerald',
          },
          {
            formula: '3) Ь yoki Ъ dan keyin',
            meaning: { uz: 'Ayiruvchi belgilardan keyin → 2 tovush', ru: 'После разделительных Ь и Ъ → 2 звука' },
            example: 'СЕМЬЯ',
            tone: 'amber',
          },
        ],
      },
      {
        kind: 'blank_fill',
        id: 'sec7-blank-poet',
        act: 'practice',
        prompt: {
          uz: 'ПОЁТ so‘zida Ё unli (О) dan keyin kelgan. U qanday talaffuz qilinadi?',
          ru: 'В слове ПОЁТ буква Ё стоит после гласной О. Как она звучит?',
        },
        beforeBlank: 'ПО',
        afterBlank: 'Т',
        meaningCue: { uz: 'Ma’nosi: qo‘shiq aytadi', ru: 'Значение: поёт песню' },
        speakWord: 'поёт',
        choices: [
          { id: 'two', label: '[й’о]', insertText: 'й’о' },
          { id: 'one', label: '[о]', insertText: 'о' },
        ],
        correctChoiceId: 'two',
        whyTitle: { uz: 'Unlidan keyin → 2 tovush', ru: 'После гласной → 2 звука' },
        why: {
          uz: 'ПОЁТ → [пай’о́т]. О unlisidan keyin kelgani uchun Ё ikkita tovush ([й’] va [о]) beradi.',
          ru: 'ПОЁТ → [пай’о́т]: после гласной О буква Ё обозначает два звука [й’] и [о].',
        },
      },
      {
        kind: 'sorter',
        id: 'sec7-sort',
        act: 'practice',
        prompt: {
          uz: 'So‘zlarni Е, Ё, Ю, Я beradigan tovushlar soniga ko‘ra ajrating',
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
          { id: 'yolka', label: 'ЁЛКА', target: 'left' },
          { id: 'myod', label: 'МЁД', target: 'right' },
          { id: 'mayak', label: 'МАЯК', target: 'left' },
          { id: 'les', label: 'ЛЕС', target: 'right' },
        ],
        whyTitle: { uz: '3 pozitsiyani eslang', ru: 'Проверьте позицию' },
        why: {
          uz: 'ЁЛКА (so‘z boshi) va МАЯК (unlidan keyin) → 2 tovush. МЁД va ЛЕС da undoshdan keyin kelgani uchun → 1 tovush.',
          ru: 'ЁЛКА (начало слова) и МАЯК (после гласной) дают 2 звука. МЁД и ЛЕС — после согласного, 1 звук.',
        },
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Section 8: СЛОГ
  // ─────────────────────────────────────────────────────────────
  8: {
    id: 'block1-sec8-syllable',
    steps: [
      {
        kind: 'letter_tap',
        id: 'sec8-discover-slice',
        act: 'discovery',
        mode: 'split',
        prompt: {
          uz: 'МОЛОКО so‘zini aytib ko‘ring va bo‘g‘inlarga bo‘lish uchun harflar orasiga bosing',
          ru: 'Произнесите МОЛОКО и разделите слово на слоги нажатием между буквами',
        },
        word: 'МОЛОКО',
        correctIndices: [1, 3],
        hint: { uz: 'Nechta unli harf eshitsangiz — shuncha bo‘g‘in chiqadi', ru: 'Сколько гласных — столько слогов' },
        whyTitle: { uz: 'МО | ЛО | КО — 3 ta bo‘g‘in', ru: 'МО | ЛО | КО — 3 слога' },
        why: {
          uz: 'МОЛОКО da 3 ta unli (О, О, О) bor — demak aniq 3 ta bo‘g‘in: МО-ЛО-КО.',
          ru: 'В слове МОЛОКО три гласных — значит ровно три слога: МО-ЛО-КО.',
        },
      },
      {
        kind: 'rule_card',
        id: 'sec8-rule',
        act: 'rule',
        metaphor: 'slicer',
        title: { uz: 'Bo‘g‘in qoidasi', ru: 'Главные правила слога' },
        subtitle: {
          uz: 'Bo‘g‘inni faqat unli tovush hosil qiladi:',
          ru: 'Слог всегда строится вокруг гласного звука:',
        },
        rules: [
          {
            formula: 'Unlilar soni = Bo‘g‘inlar soni',
            meaning: { uz: '1 ta unli = 1 bo‘g‘in (СТРАХ), 3 ta unli = 3 bo‘g‘in (МО-ЛО-КО)', ru: 'Сколько гласных в слове — столько и слогов' },
            example: 'СТРАХ',
            tone: 'blue',
          },
          {
            formula: 'Ochiq bo‘g‘in → unli bilan tugaydi',
            meaning: { uz: 'Oxirgi harfi unli: ВО-ДА, МА-МА', ru: 'Оканчивается на гласный звук: ВО-ДА' },
            example: 'ВОДА',
            tone: 'emerald',
          },
          {
            formula: 'Yopiq bo‘g‘in → undosh bilan tugaydi',
            meaning: { uz: 'Oxirgi harfi undosh: ДОМ, СОН', ru: 'Оканчивается на согласный звук: ДОМ' },
            example: 'ДОМ',
            tone: 'amber',
          },
        ],
      },
      {
        kind: 'letter_tap',
        id: 'sec8-practice-slice',
        act: 'practice',
        mode: 'split',
        prompt: {
          uz: 'МАШИНА so‘zini bo‘g‘inlarga ajrating',
          ru: 'Разделите слово МАШИНА на слоги',
        },
        word: 'МАШИНА',
        correctIndices: [1, 3],
        hint: { uz: 'Har bir bo‘g‘in unli bilan tugasin', ru: 'Каждый слог оканчивается на гласный' },
        whyTitle: { uz: 'МА | ШИ | НА', ru: 'МА | ШИ | НА' },
        why: {
          uz: '3 ta unli (А, И, А) → 3 ta ochiq bo‘g‘in: МА-ШИ-НА.',
          ru: 'Три гласные (А, И, А) образуют три открытых слога: МА-ШИ-НА.',
        },
      },
      {
        kind: 'sorter',
        id: 'sec8-sort',
        act: 'practice',
        prompt: {
          uz: 'Bo‘g‘inlarni ochiq va yopiq guruhlarga ajrating',
          ru: 'Распределите слоги на открытые и закрытые',
        },
        leftChamber: {
          label: { uz: 'Ochiq bo‘g‘in', ru: 'Открытый слог' },
          sub: { uz: 'unli bilan tugaydi', ru: 'на гласный' },
          tone: 'emerald',
        },
        rightChamber: {
          label: { uz: 'Yopiq bo‘g‘in', ru: 'Закрытый слог' },
          sub: { uz: 'undosh bilan tugaydi', ru: 'на согласный' },
          tone: 'blue',
        },
        items: [
          { id: 'vo', label: 'ВО', target: 'left' },
          { id: 'dom', label: 'ДОМ', target: 'right' },
          { id: 'ko', label: 'КО', target: 'left' },
          { id: 'son', label: 'СОН', target: 'right' },
        ],
        whyTitle: { uz: 'Ochiq vs Yopiq', ru: 'Открытый vs Закрытый' },
        why: {
          uz: 'ВО va КО unli bilan tugaydi (ochiq). ДОМ va СОН undosh bilan tugaydi (yopiq).',
          ru: 'ВО и КО оканчиваются на гласный (открытые). ДОМ и СОН — на согласный (закрытые).',
        },
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Section 9: УДАРЕНИЕ
  // ─────────────────────────────────────────────────────────────
  9: {
    id: 'block1-sec9-stress',
    steps: [
      {
        kind: 'toggle_lab',
        id: 'sec9-discover-zamok',
        act: 'discovery',
        metaphor: 'pulse',
        prompt: {
          uz: 'Bir xil yozilgan ЗАМОК so‘zini ikki xil o‘qing. Urg‘u nimani o‘zgartirdi?',
          ru: 'Послушайте два варианта слова ЗАМОК. Что изменило ударение?',
        },
        toggleLabel: { uz: 'Urg‘uni ko‘chirib ko‘ring', ru: 'Перенести ударение' },
        beforeState: {
          word: 'ЗА́МОК',
          phonetic: '1-bo‘g‘in',
          badge: { uz: 'Ma’nosi: «Qasr / qal’a»', ru: 'Значение: «дворец, крепость»' },
        },
        afterState: {
          word: 'ЗАМО́К',
          phonetic: '2-bo‘g‘in',
          badge: { uz: 'Ma’nosi: «Qulf» (eshik qulfi)', ru: 'Значение: «дверной замок»' },
        },
        options: [
          { id: 'meaning', label: { uz: 'So‘zning ma’nosi butunlay o‘zgardi', ru: 'Полностью изменился смысл слова' } },
          { id: 'letters', label: { uz: 'So‘zdagi harflar soni o‘zgardi', ru: 'Изменилось количество букв' } },
          { id: 'nothing', label: { uz: 'Ma’no bir xil qoldi', ru: 'Смысл остался прежним' } },
        ],
        correctOptionId: 'meaning',
        whyTitle: { uz: 'Urg‘u ma’no farqlaydi', ru: 'Смыслоразличительная роль' },
        why: {
          uz: 'Rus tilida urg‘u qat’iy bitta bo‘g‘inga bog‘lanmagan (erkin). Shuning uchun ЗА́МОК (qasr) ≠ ЗАМО́К (qulf).',
          ru: 'В русском языке ударение разноместное и подвижное: перенос ударения меняет значение слова.',
        },
      },
      {
        kind: 'rule_card',
        id: 'sec9-rule',
        act: 'rule',
        metaphor: 'pulse',
        title: { uz: 'Imtihondagi 3 ta oltin urg‘u qoidasi', ru: '3 главных правила ударения' },
        subtitle: {
          uz: 'Attestatsiya va milliy sertifikatda eng ko‘p tushadigan holatlar:',
          ru: 'Самые частые экзаменационные ловушки:',
        },
        rules: [
          {
            formula: 'Ё harfi = doim urg‘uli',
            meaning: { uz: 'So‘zda Ё bo‘lsa, urg‘u shubhasiz Ё ga tushadi', ru: 'Если в русском слове есть Ё — она ударная' },
            example: 'СВЁКЛА',
            tone: 'emerald',
          },
          {
            formula: '-ИТЬ fe’llari → oxiriga',
            meaning: { uz: 'Звонить, включить fe’llarida urg‘u qo‘shimchada: звони́т, включи́т', ru: 'В глаголах звони́т, включи́т ударение на окончании' },
            example: 'ЗВОНИ́Т',
            tone: 'blue',
          },
          {
            formula: 'Qisqa otlar ko‘pligi → o‘zakda',
            meaning: { uz: 'То́рты, ша́рфы, ба́нты — urg‘u hech qachon oxiriga ko‘chmaydi', ru: 'То́рты, ша́рфы, ба́нты — ударение неподвижно на корне' },
            example: 'ТО́РТЫ',
            tone: 'amber',
          },
        ],
      },
      {
        kind: 'letter_tap',
        id: 'sec9-practice-zvonit',
        act: 'practice',
        mode: 'single',
        prompt: {
          uz: 'ЗВОНИТ so‘zida urg‘uli unlini bosing',
          ru: 'Нажмите ударную гласную в слове ЗВОНИТ',
        },
        word: 'ЗВОНИТ',
        speakText: 'звони́т',
        correctIndices: [4],
        whyTitle: { uz: 'To‘g‘ri: звони́т', ru: 'Правильно: звони́т' },
        why: {
          uz: '«Звони́т, звоня́т, позвони́т» — urg‘u doim oxirgi bo‘g‘indagi И/Я ga tushadi.',
          ru: 'В глаголе «звонить» ударение всегда падает на окончание: звони́т.',
        },
      },
      {
        kind: 'letter_tap',
        id: 'sec9-practice-torty',
        act: 'practice',
        mode: 'single',
        prompt: {
          uz: 'ТОРТЫ so‘zida urg‘uli unlini bosing',
          ru: 'Нажмите ударную гласную в слове ТОРТЫ',
        },
        word: 'ТОРТЫ',
        speakText: 'то́рты',
        correctIndices: [1],
        whyTitle: { uz: 'To‘g‘ri: то́рты', ru: 'Правильно: то́рты' },
        why: {
          uz: '«Торт — то́рты» so‘zida urg‘u o‘zakda (О) qoladi; «торты́» deyish xato.',
          ru: 'В слове «то́рты» ударение остаётся на корневом О.',
        },
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Section 10: ФОНЕТИЧЕСКИЙ РАЗБОР
  // ─────────────────────────────────────────────────────────────
  10: {
    id: 'block1-sec10-phonetic-analysis',
    steps: [
      {
        kind: 'xray_count',
        id: 'sec10-discover-yozh',
        act: 'discovery',
        prompt: {
          uz: 'ЁЖ so‘zini tinglang. Unda nechta harf va nechta tovush bor?',
          ru: 'Послушайте слово ЁЖ. Сколько в нём букв и сколько звуков?',
        },
        word: 'ЁЖ',
        leftLabel: { uz: 'Harflar', ru: 'Буквы' },
        rightLabel: { uz: 'Tovushlar', ru: 'Звуки' },
        correctLeft: 2,
        correctRight: 3,
        bank: [1, 2, 3, 4, 5],
        whyTitle: { uz: 'ЁЖ → [й’ош]: 2 harf, 3 tovush', ru: 'ЁЖ → [й’ош]: 2 буквы, 3 звука' },
        why: {
          uz: 'Ё so‘z boshida 2 tovush ([й’] + [о]) beradi, Ж oxirida [ш] ga jarangsizlashadi. Shuning uchun tovushlar harflardan ko‘p!',
          ru: 'Ё в начале слова даёт 2 звука [й’] и [о], а Ж на конце оглушается в [ш]. Звуков больше, чем букв!',
        },
      },
      {
        kind: 'rule_card',
        id: 'sec10-rule',
        act: 'rule',
        metaphor: 'xray',
        title: { uz: 'Fonetik tahlilda 3 ta asosiy tuzoq', ru: '3 главные ловушки фонетического разбора' },
        subtitle: {
          uz: 'Harflar soni tovushlar soniga teng bo‘lmaydigan holatlar:',
          ru: 'Когда число букв и звуков не совпадает:',
        },
        rules: [
          {
            formula: 'Ё, Е, Ю, Я (boshida) → +1 tovush',
            meaning: { uz: '1 ta harf 2 ta tovush beradi (ЁЖ: 2 harf, 3 tovush)', ru: '1 буква = 2 звука (ЁЖ: 2 буквы, 3 звука)' },
            example: 'ЁЖ',
            tone: 'emerald',
          },
          {
            formula: 'Ь, Ъ → −1 tovush',
            meaning: { uz: 'Tovush bermaydi (КОНЬ: 4 harf, 3 tovush)', ru: 'Не обозначают звука (КОНЬ: 4 буквы, 3 звука)' },
            example: 'КОНЬ',
            tone: 'blue',
          },
          {
            formula: 'So‘z oxirida jarangsizlanish',
            meaning: { uz: 'Ж→[ш], Д→[т], Б→[п], В→[ф] bo‘lib eshitiladi', ru: 'Звонкие парные на конце оглушаются (ДУБ → [дуп])' },
            example: 'ДУБ',
            tone: 'amber',
          },
        ],
      },
      {
        kind: 'xray_count',
        id: 'sec10-practice-kon',
        act: 'practice',
        prompt: {
          uz: 'Endi КОНЬ so‘zini tahlil qiling: nechta harf va nechta tovush?',
          ru: 'Разберите слово КОНЬ: сколько букв и сколько звуков?',
        },
        word: 'КОНЬ',
        leftLabel: { uz: 'Harflar', ru: 'Буквы' },
        rightLabel: { uz: 'Tovushlar', ru: 'Звуки' },
        correctLeft: 4,
        correctRight: 3,
        bank: [2, 3, 4, 5, 6],
        whyTitle: { uz: 'КОНЬ → [кон’]: 4 harf, 3 tovush', ru: 'КОНЬ → [кон’]: 4 буквы, 3 звука' },
        why: {
          uz: 'Ь alohida tovush bermaydi, faqat Н ni yumshoq [н’] qiladi. Jami: 4 harf, 3 tovush.',
          ru: 'Ь не даёт звука, только смягчает [н’]. Итого: 4 буквы и 3 звука.',
        },
      },
      {
        kind: 'blank_fill',
        id: 'sec10-practice-dub',
        act: 'practice',
        prompt: {
          uz: 'ДУБ so‘zining oxirida Б harfi qaysi tovush bo‘lib eshitiladi?',
          ru: 'Какой звук слышится на конце слова ДУБ?',
        },
        beforeBlank: '[ду',
        afterBlank: ']',
        meaningCue: { uz: 'Ma’nosi: eman daraxti', ru: 'Значение: дерево дуб' },
        speakWord: 'дуб',
        choices: [
          { id: 'p', label: 'п' },
          { id: 'b', label: 'б' },
          { id: 'p_soft', label: 'п’' },
        ],
        correctChoiceId: 'p',
        whyTitle: { uz: 'So‘z oxirida Б → [п]', ru: 'Оглушение на конце: Б → [п]' },
        why: {
          uz: 'Jarangli juft undoshlar (б, в, г, д, ж, з) so‘z oxirida jarangsizlashadi: ДУБ → [дуп].',
          ru: 'Парные звонкие согласные на конце слова оглушаются: ДУБ → [дуп].',
        },
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Section 11: ОРФОЭПИЧЕСКИЕ НОРМЫ
  // ─────────────────────────────────────────────────────────────
  11: {
    id: 'block1-sec11-orthoepy',
    steps: [
      {
        kind: 'toggle_lab',
        id: 'sec11-discover',
        act: 'discovery',
        metaphor: 'studio',
        prompt: {
          uz: 'ЧТО so‘zi yozilganidek o‘qiladimi yoki boshqachami? Tinglab solishtiring:',
          ru: 'Читается ли слово ЧТО так, как пишется? Послушайте и сравните:',
        },
        toggleLabel: { uz: 'Yozilishi ↔ Adabiy talaffuz', ru: 'Написание ↔ Норма речи' },
        beforeState: {
          word: 'ЧТО',
          phonetic: 'harfma-harf',
          badge: { uz: 'Yozuvda «ЧТ» turibdi', ru: 'На письме сочетание «ЧТ»' },
        },
        afterState: {
          word: 'ЧТО',
          phonetic: '[што]',
          badge: { uz: 'Jonli adabiy nutqda [шт] eshitiladi', ru: 'В литературной речи звучит [шт]' },
        },
        options: [
          { id: 'shto', label: { uz: 'Adabiy me’yor — [што] deb aytish', ru: 'Литературная норма — произносить [што]' } },
          { id: 'chto', label: { uz: 'Har doim qat’iy [что] deyish shart', ru: 'Всегда обязательно говорить [что]' } },
        ],
        correctOptionId: 'shto',
        whyTitle: { uz: 'Orfoepiya — to‘g‘ri talaffuz me’yori', ru: 'Орфоэпия — норма произношения' },
        why: {
          uz: 'Rus tilida «что», «чтобы» so‘zlari adabiy tilda [што], [штобы] tarzida talaffuz qilinadi.',
          ru: 'В словах «что», «чтобы» орфоэпической нормой является произношение [шт].',
        },
      },
      {
        kind: 'rule_card',
        id: 'sec11-rule',
        act: 'rule',
        metaphor: 'studio',
        title: { uz: 'Asosiy orfoepik me’yorlar', ru: 'Главные орфоэпические нормы' },
        subtitle: {
          uz: 'Imtihonlarda eng ko‘p tekshiriladigan talaffuz qoidalari:',
          ru: 'Самые частые нормы на экзаменах:',
        },
        rules: [
          {
            formula: 'ЧН → [шн]',
            meaning: { uz: 'Конечно, скучно, яичница so‘zlarida [шн] o‘qiladi', ru: 'В словах конечно, скучно, яичница звучит [шн]' },
            example: 'КОНЕЧНО',
            tone: 'blue',
          },
          {
            formula: 'ЧТ → [шт]',
            meaning: { uz: 'Что, чтобы, ничто so‘zlarida [шт] o‘qiladi', ru: 'В словах что, чтобы звучит [шт]' },
            example: 'ЧТОБЫ',
            tone: 'emerald',
          },
          {
            formula: 'Свёкла, краси́вее, балова́ть',
            meaning: { uz: 'Urg‘u me’yoriga qat’iy rioya qilinadi', ru: 'Строгая норма ударения в трудных словах' },
            example: 'СВЁКЛА',
            tone: 'amber',
          },
        ],
      },
      {
        kind: 'blank_fill',
        id: 'sec11-practice-konechno',
        act: 'practice',
        prompt: {
          uz: 'КОНЕЧНО so‘zida «ЧН» birikmasi adabiy tilda qanday aytiladi?',
          ru: 'Как произносится сочетание «ЧН» в слове КОНЕЧНО по норме?',
        },
        beforeBlank: '[кан’э',
        afterBlank: 'а]',
        meaningCue: { uz: 'Ma’nosi: albatta', ru: 'Значение: разумеется' },
        speakWord: 'конечно',
        choices: [
          { id: 'shn', label: 'шн' },
          { id: 'chn', label: 'чн' },
        ],
        correctChoiceId: 'shn',
        whyTitle: { uz: 'КОНЕЧНО → [кан’эшна]', ru: 'КОНЕЧНО → [кан’эшна]' },
        why: {
          uz: '«Конечно» so‘zida ЧН doim [шн] tarzida talaffuz qilinadi — bu qat’iy adabiy me’yor.',
          ru: 'В слове «конечно» произношение [шн] является обязательной нормой.',
        },
      },
      {
        kind: 'letter_tap',
        id: 'sec11-practice-svekla',
        act: 'practice',
        mode: 'single',
        prompt: {
          uz: 'СВЁКЛА so‘zida urg‘u qaysi harfga tushadi?',
          ru: 'На какую букву падает ударение в слове СВЁКЛА?',
        },
        word: 'СВЁКЛА',
        speakText: 'свёкла',
        correctIndices: [2],
        whyTitle: { uz: 'To‘g‘ri: свёкла', ru: 'Правильно: свёкла' },
        why: {
          uz: 'Ё harfi rus tilida doim urg‘uli: свёкла («свекла́» — qo‘pol orfoepik xato).',
          ru: 'Буква Ё всегда ударная: свёкла («свекла́» — грубая ошибка).',
        },
      },
    ],
  },
}
