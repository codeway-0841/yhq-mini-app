import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Blocks,
  Grid3X3,
  SlidersHorizontal,
  ArrowLeftRight,
  Layers,
  MousePointerClick,
  ScanSearch,
  TextCursorInput,
  ToggleLeft,
  Puzzle,
  Link2,
  Gauge,
  Play,
  CheckSquare,
  Calculator,
  Share2,
  Code2,
  Scale,
  Crosshair,
  PieChart,
  CircleDot,
  Cpu,
  BarChart3,
  Compass,
  Sigma,
  Dices,
  MoveUpRight,
  Table2,
  Binary,
  Sparkles,
  Square,
} from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { goBack } from '../../shared/lib/navigation'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import {
  BrilliantInteractiveEngine,
  type InteractiveLessonSpec,
  type InteractiveStepSpec,
} from '../darslik-rustili'
import { CATALOG_WIDGET_DEMOS } from './catalogDemos'

interface WidgetDemoEntry {
  id: string
  badge: string
  titleUz: string
  titleRu: string
  descUz: string
  descRu: string
  icon: typeof Blocks
  step: InteractiveStepSpec
}

const WIDGET_DEMOS: readonly WidgetDemoEntry[] = [
  {
    id: 'physics_uniform_accel',
    badge: 'NEW · FIZIKA 1',
    titleUz: 'Tekis tezlanuvchan harakat',
    titleRu: 'Равноускоренное движение',
    descUz: 'Jonli harakat + x(t) grafigi va tezlik vektori laboratoriyasi',
    descRu: 'Живая симуляция + график x(t) и вектор скорости',
    icon: MoveUpRight,
    step: {
      kind: 'physics_motion',
      id: 'mvp-physics-uniform-accel',
      act: 'discovery',
      mode: 'uniform_accel',
      prompt: {
        uz: 'Avtomobil 4 soniyada aynan 40 m masofaga yetishi uchun tezlanishni sozlang:',
        ru: 'Подберите ускорение так, чтобы за 4 с машина прошла ровно 40 м:',
      },
      formulaHint: 'x = v₀t + ½at²',
      duration: 4,
      goal: {
        metric: 'distance',
        target: 40,
        tolerance: 1,
        unit: 'm',
        label: { uz: 'Yo‘l (4 s)', ru: 'Путь (4 с)' },
      },
      sliders: [
        {
          id: 'v0',
          label: { uz: 'Boshlang‘ich tezlik v₀', ru: 'Начальная скорость v₀' },
          unit: 'm/s',
          min: 0,
          max: 10,
          step: 1,
          initial: 2,
        },
        {
          id: 'a',
          label: { uz: 'Tezlanish a', ru: 'Ускорение a' },
          unit: 'm/s²',
          min: 0,
          max: 8,
          step: 1,
          initial: 1,
        },
      ],
      whyTitle: { uz: 'Kinematika aniq ishladi!', ru: 'Точный расчёт!' },
      why: {
        uz: 'Masalan v₀ = 2 m/s va a = 4 m/s² bo‘lsa: x = 2·4 + 0.5·4·16 = 8 + 32 = 40 m.',
        ru: 'Например, при v₀ = 2 м/с и a = 4 м/с²: x = 2·4 + 0.5·4·16 = 8 + 32 = 40 м.',
      },
    },
  },
  {
    id: 'physics_free_fall',
    badge: 'NEW · FIZIKA 2',
    titleUz: 'Erkin tushish laboratoriyasi',
    titleRu: 'Лаборатория свободного падения',
    descUz: 'Balandlik, g va kvadratik strob-izlar bilan tushish vaqti',
    descRu: 'Высота, g и стробоскоп-точки квадратичного падения',
    icon: Gauge,
    step: {
      kind: 'physics_motion',
      id: 'mvp-physics-free-fall',
      act: 'discovery',
      mode: 'free_fall',
      prompt: {
        uz: 'Jism g = 10 m/s² da yerga aynan 3 soniyada tushishi uchun balandlikni tanlang:',
        ru: 'Выберите высоту, чтобы при g = 10 м/с² тело упало ровно за 3 с:',
      },
      formulaHint: 'h = ½gt²',
      goal: {
        metric: 'impactTime',
        target: 3,
        tolerance: 0.1,
        unit: 's',
        label: { uz: 'Tushish vaqti', ru: 'Время падения' },
      },
      sliders: [
        {
          id: 'h0',
          label: { uz: 'Balandlik h₀', ru: 'Высота h₀' },
          unit: 'm',
          min: 5,
          max: 80,
          step: 5,
          initial: 20,
        },
        {
          id: 'g',
          label: { uz: 'Erkin tushish tezlanishi g', ru: 'Ускорение g' },
          unit: 'm/s²',
          min: 2,
          max: 20,
          step: 2,
          initial: 10,
        },
      ],
      whyTitle: { uz: 'Barakalla!', ru: 'Отлично!' },
      why: {
        uz: 'h = ½ · 10 · 3² = 45 m. Vaqt 2 marta oshsa, tushish balandligi 4 marta oshadi!',
        ru: 'h = ½ · 10 · 3² = 45 м. При росте времени вдвое высота растёт в 4 раза!',
      },
    },
  },
  {
    id: 'physics_projectile',
    badge: 'NEW · FIZIKA 3',
    titleUz: 'Burchak ostida otilgan jism',
    titleRu: 'Бросок под углом к горизонту',
    descUz: 'Parabola trayektoriyasi, burchak va nishonni urish simulyatori',
    descRu: 'Траектория параболы, угол броска и попадание в цель',
    icon: Crosshair,
    step: {
      kind: 'physics_motion',
      id: 'mvp-physics-projectile',
      act: 'practice',
      mode: 'projectile',
      prompt: {
        uz: 'Burchak va tezlikni sozlab, 40 m uzoqlikdagi nishonni uring (g = 10 m/s²):',
        ru: 'Настройте угол и скорость, чтобы попасть в цель на 40 м (g = 10 м/с²):',
      },
      formulaHint: 'R = v₀²sin(2α)/g',
      gravity: 10,
      goal: {
        metric: 'range',
        target: 40,
        tolerance: 1.5,
        unit: 'm',
        label: { uz: 'Uchish uzoqligi R', ru: 'Дальность R' },
      },
      sliders: [
        {
          id: 'v0',
          label: { uz: 'Tezlik v₀', ru: 'Скорость v₀' },
          unit: 'm/s',
          min: 10,
          max: 30,
          step: 2,
          initial: 20,
        },
        {
          id: 'angleDeg',
          label: { uz: 'Burchak α', ru: 'Угол α' },
          unit: '°',
          min: 15,
          max: 75,
          step: 5,
          initial: 20,
        },
      ],
      whyTitle: { uz: 'Nishonga aniq tegdi!', ru: 'Точно в цель!' },
      why: {
        uz: 'v₀ = 20 m/s va α = 45° da sin(90°) = 1 bo‘lib, maksimal uzoqlik R = 400/10 = 40 m chiqadi.',
        ru: 'При v₀ = 20 м/с и α = 45°: sin(90°) = 1 и дальность R = 400/10 = 40 м.',
      },
    },
  },
  {
    id: 'truth_toggle',
    badge: 'NEW · DEDUCTION',
    titleUz: 'Rost / Yolg‘on deduksiya',
    titleRu: 'Дедукция: Правда / Ложь',
    descUz: 'Mantiqiy bayonot kartalari — kim rost, kim yolg‘on gapiryapti?',
    descRu: 'Карточки высказываний — определите, кто прав, а кто лжёт',
    icon: CheckSquare,
    step: {
      kind: 'truth_toggle',
      id: 'mvp-truth-toggle',
      act: 'discovery',
      prompt: {
        uz: 'Qaysi ishtirokchi rost, qaysi biri yolg‘on gapiryapti?',
        ru: 'Определите, кто говорит правду, а кто лжёт:',
      },
      clues: [
        {
          uz: 'Faqat bitta ishtirokchi rost gapiradi.',
          ru: 'Только один участник говорит правду.',
        },
      ],
      cards: [
        {
          id: 'ali',
          speaker: { uz: 'Ali', ru: 'Али' },
          statement: {
            uz: 'Men ham, Vali ham yolg‘on gapiryapmiz.',
            ru: 'И я, и Вали оба лжём.',
          },
          correct: false,
        },
        {
          id: 'vali',
          speaker: { uz: 'Vali', ru: 'Вали' },
          statement: {
            uz: 'Ali yolg‘on gapiryapti.',
            ru: 'Али говорит неправду.',
          },
          correct: true,
        },
      ],
      whyTitle: { uz: 'To‘g‘ri deduksiya!', ru: 'Верная дедукция!' },
      why: {
        uz: 'Ali rost gapirsa, o‘zi yolg‘onchi bo‘lib qoladi (ziddiyat). Demak Ali yolg‘onchi, Vali esa rostgo‘y.',
        ru: 'Если Али прав, он сам лжёт — противоречие. Значит, Али лжёт, а Вали говорит правду.',
      },
    },
  },
  {
    id: 'order_slots',
    badge: 'NEW · DRAG & TAP',
    titleUz: 'Slotli tartiblash',
    titleRu: 'Порядок в слотах',
    descUz: 'Brilliant “Enter the code” — surib yoki bosib joylash',
    descRu: 'Brilliant «Enter the code» — перетаскивание и клик',
    icon: Blocks,
    step: {
      kind: 'order_slots',
      id: 'mvp-order-slots',
      act: 'discovery',
      prompt: {
        uz: 'Ishoralarga mos kodni tering:',
        ru: 'Соберите код по подсказкам:',
      },
      clues: [
        {
          text: { uz: '1 raqami 3 va 4 dan oldin.', ru: '1 стоит перед 3 и 4.' },
          check: (s) => {
            const i1 = s.indexOf('1')
            const i3 = s.indexOf('3')
            const i4 = s.indexOf('4')
            return i1 !== -1 && (i3 === -1 || i1 < i3) && (i4 === -1 || i1 < i4)
          },
        },
        {
          text: { uz: '2 raqami 4 dan keyin.', ru: '2 стоит после 4.' },
          check: (s) => {
            const i2 = s.indexOf('2')
            const i4 = s.indexOf('4')
            return i2 !== -1 && i4 !== -1 && i2 > i4
          },
        },
        {
          text: { uz: '3 raqami 2 dan keyin.', ru: '3 стоит после 2.' },
          check: (s) => {
            const i3 = s.indexOf('3')
            const i2 = s.indexOf('2')
            return i3 !== -1 && i2 !== -1 && i3 > i2
          },
        },
      ],
      tiles: [
        { id: '1', label: '1' },
        { id: '2', label: '2' },
        { id: '3', label: '3' },
        { id: '4', label: '4' },
      ],
      correctOrder: ['1', '4', '2', '3'],
      whyTitle: { uz: 'Ajoyib mantiq!', ru: 'Отличная логика!' },
      why: {
        uz: '1 eng oldinda, keyin 4, undan keyin 2 va oxirida 3: 1 → 4 → 2 → 3.',
        ru: '1 в начале, затем 4, после неё 2 и в конце 3: 1 → 4 → 2 → 3.',
      },
    },
  },
  {
    id: 'grid_toggle',
    badge: 'NEW · MATRIX',
    titleUz: 'Mantiqiy jadval',
    titleRu: 'Логическая сетка',
    descUz: 'Qator × ustun matritsasi (jins, kelishik, jadval)',
    descRu: 'Матрица строка × столбец (род, падеж, логика)',
    icon: Grid3X3,
    step: {
      kind: 'grid_toggle',
      id: 'mvp-grid-toggle',
      act: 'practice',
      prompt: {
        uz: 'Har bir so‘zning jinsini jadvalda belgilang:',
        ru: 'Отметьте род каждого слова в таблице:',
      },
      clues: [
        { uz: 'Undosh bilan tugagan so‘z — odatda M.r.', ru: 'Слово на согласный — обычно М.р.' },
        { uz: '-а / -я bilan tugagan so‘z — J.r.', ru: 'Слово на -а / -я — обычно Ж.р.' },
      ],
      mode: 'single_per_row',
      rows: [
        { id: 'dom', label: { uz: 'дом', ru: 'дом' } },
        { id: 'kniga', label: { uz: 'книга', ru: 'книга' } },
        { id: 'okno', label: { uz: 'окно', ru: 'окно' } },
      ],
      columns: [
        { id: 'm', label: { uz: 'M.r', ru: 'М.р' } },
        { id: 'f', label: { uz: 'J.r', ru: 'Ж.р' } },
        { id: 'n', label: { uz: 'Sr.r', ru: 'Ср.р' } },
      ],
      correctCells: ['dom:m', 'kniga:f', 'okno:n'],
      whyTitle: { uz: 'To‘liq mos!', ru: 'Точное совпадение!' },
      why: {
        uz: 'дом (M.r), книга (J.r), окно (Sr.r).',
        ru: 'дом (М.р), книга (Ж.р), окно (Ср.р).',
      },
    },
  },
  {
    id: 'number_line',
    badge: 'NEW · SNAP TRACK',
    titleUz: 'Shkala va nuqtalar',
    titleRu: 'Шкала с фиксацией',
    descUz: 'Aniq nuqtalarga yopishuvchi chiziq + jonli karta',
    descRu: 'Интерактивная шкала с точками и живой карточкой',
    icon: Gauge,
    step: {
      kind: 'number_line',
      id: 'mvp-number-line',
      act: 'discovery',
      prompt: {
        uz: '«Молоко» so‘zida urg‘u qaysi bo‘g‘inga tushadi?',
        ru: 'На какой слог падает ударение в слове «молоко»?',
      },
      stops: [
        {
          value: '1',
          title: 'МÓ-ло-ко',
          badge: '[мó-ла-ка]',
          caption: { uz: '1-bo‘g‘in urg‘uli', ru: 'Ударение на 1-й слог' },
          speakText: 'молоко',
        },
        {
          value: '2',
          title: 'мо-ЛÓ-ко',
          badge: '[ма-лó-ка]',
          caption: { uz: '2-bo‘g‘in urg‘uli', ru: 'Ударение на 2-й слог' },
          speakText: 'молоко',
        },
        {
          value: '3',
          title: 'мо-ло-КÓ',
          badge: '[ма-ла-кó]',
          caption: { uz: '3-bo‘g‘in urg‘uli', ru: 'Ударение на 3-й слог' },
          speakText: 'молоко',
        },
      ],
      initialIndex: 0,
      correctIndex: 2,
      whyTitle: { uz: 'To‘g‘ri urg‘u!', ru: 'Верное ударение!' },
      why: {
        uz: 'Rus tilida «мо-ло-кó» so‘zida urg‘u oxirgi 3-bo‘g‘inga tushadi.',
        ru: 'В слове «мо-ло-кó» ударение падает на 3-й слог.',
      },
    },
  },
  {
    id: 'toggle_lab',
    badge: 'LAB',
    titleUz: 'Holat almashtirgich',
    titleRu: 'Переключатель состояний',
    descUz: 'Oldin / keyin laboratoriya + kuzatuv savoli',
    descRu: 'Лаборатория до/после + вопрос на наблюдение',
    icon: ToggleLeft,
    step: {
      kind: 'toggle_lab',
      id: 'mvp-toggle-lab',
      act: 'discovery',
      metaphor: 'shield',
      prompt: {
        uz: 'Ъ belgisini olib tashlasak nima o‘zgaradi?',
        ru: 'Что изменится, если убрать твёрдый знак Ъ?',
      },
      toggleLabel: { uz: 'Ъ belgisini yoq / o‘chir', ru: 'Вкл / выкл знак Ъ' },
      beforeState: {
        word: 'СЪЕЛ',
        phonetic: '[сй’эл]',
        badge: { uz: 'yeb qo‘ydi', ru: 'съел (покушал)' },
      },
      afterState: {
        word: 'СЕЛ',
        phonetic: '[с’эл]',
        badge: { uz: 'o‘tirdi', ru: 'сел (присел)' },
      },
      options: [
        { id: 'merge', label: { uz: 'Talaffuz va so‘z ma’nosi o‘zgaradi', ru: 'Меняются и звучание, и смысл слова' } },
        { id: 'same', label: { uz: 'Hech narsa o‘zgarmaydi', ru: 'Ничего не меняется' } },
      ],
      correctOptionId: 'merge',
      whyTitle: { uz: 'Aniq kuzatuv!', ru: 'Точное наблюдение!' },
      why: {
        uz: 'Ъ ajratuvchi belgi bo‘lib, [й’] tovushini saqlaydi va ma’noni farqlaydi.',
        ru: 'Ъ разделяет согласный и гласный, сохраняя звук [й’] и смысл.',
      },
    },
  },
  {
    id: 'sorter',
    badge: 'SORT',
    titleUz: '2 kamerali saralash',
    titleRu: 'Сортировка в 2 камеры',
    descUz: 'Plitkalarni ikki toifaga tezkor ajratish',
    descRu: 'Быстрое распределение плиток по двум группам',
    icon: Layers,
    step: {
      kind: 'sorter',
      id: 'mvp-sorter',
      act: 'practice',
      prompt: {
        uz: 'Bo‘g‘inlarni ochiq va yopiq turlarga ajrating:',
        ru: 'Разделите слоги на открытые и закрытые:',
      },
      leftChamber: {
        label: { uz: 'Ochiq bo‘g‘in', ru: 'Открытый слог' },
        sub: { uz: 'Unli bilan tugaydi', ru: 'Оканчивается на гласный' },
        tone: 'blue',
      },
      rightChamber: {
        label: { uz: 'Yopiq bo‘g‘in', ru: 'Закрытый слог' },
        sub: { uz: 'Undosh bilan tugaydi', ru: 'Оканчивается на согласный' },
        tone: 'violet',
      },
      items: [
        { id: 'vo', label: 'ВО', target: 'left' },
        { id: 'dom', label: 'ДОМ', target: 'right' },
        { id: 'ma', label: 'МА', target: 'left' },
        { id: 'son', label: 'СОН', target: 'right' },
      ],
      whyTitle: { uz: 'Barakalla!', ru: 'Молодец!' },
      why: {
        uz: 'ВО, МА unli bilan (ochiq), ДОМ, СОН undosh bilan tugaydi (yopiq).',
        ru: 'ВО, МА — на гласный (открытые), ДОМ, СОН — на согласный (закрытые).',
      },
    },
  },
  {
    id: 'morpheme_build',
    badge: 'BUILDER',
    titleUz: 'Morfema konstruktori',
    titleRu: 'Конструктор морфем',
    descUz: 'So‘zni old qo‘shimcha + o‘zak + qo‘shimchadan yig‘ish',
    descRu: 'Сборка слова из приставки, корня и суффикса',
    icon: Puzzle,
    step: {
      kind: 'morpheme_build',
      id: 'mvp-morpheme',
      act: 'practice',
      prompt: {
        uz: '«ПОЕЗДКА» so‘zini qismlardan yig‘ing:',
        ru: 'Соберите слово «ПОЕЗДКА» по частям:',
      },
      meaningCue: { uz: 'sayohat / safar', ru: 'путешествие' },
      speakWord: 'поездка',
      slots: [
        { label: { uz: 'Old qo‘sh.', ru: 'Прист.' }, tone: 'blue' },
        { label: { uz: 'O‘zak', ru: 'Корень' }, tone: 'emerald' },
        { label: { uz: 'Suffiks', ru: 'Суфф.' }, tone: 'violet' },
        { label: { uz: 'Qo‘sh.', ru: 'Оконч.' }, tone: 'amber' },
      ],
      bank: [
        { id: 'k', label: '-к-' },
        { id: 'po', label: 'по-' },
        { id: 'a', label: '-а' },
        { id: 'ezd', label: '-езд-' },
      ],
      correctOrder: ['po', 'ezd', 'k', 'a'],
      whyTitle: { uz: 'So‘z tayyor!', ru: 'Слово собрано!' },
      why: {
        uz: 'по- (old qo‘shimcha) + -езд- (o‘zak) + -к- (suffiks) + -а (tugallama).',
        ru: 'по- (приставка) + -езд- (корень) + -к- (суффикс) + -а (окончание).',
      },
    },
  },
  {
    id: 'pair_match',
    badge: 'MATCH',
    titleUz: 'Juftlik ulash',
    titleRu: 'Сопоставление пар',
    descUz: 'Chap va o‘ng ustundagi mos juftliklarni bog‘lash',
    descRu: 'Связывание соответствующих пар слева и справа',
    icon: Link2,
    step: {
      kind: 'pair_match',
      id: 'mvp-pair-match',
      act: 'practice',
      prompt: {
        uz: 'So‘zlarni ma’nosi bilan juftlang:',
        ru: 'Соедините слова со значением:',
      },
      pairs: [
        { id: 'p1', left: 'книга', right: 'kitob', speakLeft: 'книга' },
        { id: 'p2', left: 'окно', right: 'deraza', speakLeft: 'окно' },
        { id: 'p3', left: 'дорога', right: 'yo‘l', speakLeft: 'дорога' },
      ],
      rightOrder: ['p3', 'p1', 'p2'],
      whyTitle: { uz: 'Barcha juftliklar to‘g‘ri!', ru: 'Все пары верны!' },
      why: {
        uz: 'книга = kitob, окно = deraza, дорога = yo‘l.',
        ru: 'книга = kitob, окно = deraza, дорога = yo‘l.',
      },
    },
  },
  {
    id: 'slider_lab',
    badge: 'SLIDER',
    titleUz: 'Slayder laboratoriya',
    titleRu: 'Слайдер-лаборатория',
    descUz: 'Slayderni surib talaffuz va ma’noni jonli ko‘rish',
    descRu: 'Живое изменение произношения и смысла ползунком',
    icon: SlidersHorizontal,
    step: {
      kind: 'slider_lab',
      id: 'mvp-slider-lab',
      act: 'discovery',
      prompt: {
        uz: '«Замок» so‘zida «qal’a» ma’nosini beradigan urg‘uni toping:',
        ru: 'Найдите ударение для значения «крепость» в слове «замок»:',
      },
      stops: [
        {
          label: '1-bo‘g‘in',
          word: 'ЗÁМОК',
          phonetic: '[зá-мак]',
          meaning: { uz: 'Qal’a / qasr', ru: 'Крепость / дворец' },
        },
        {
          label: '2-bo‘g‘in',
          word: 'ЗАМÓК',
          phonetic: '[за-мóк]',
          meaning: { uz: 'Qulf (eshik qulfi)', ru: 'Дверной замок' },
        },
      ],
      initialIndex: 1,
      correctIndex: 0,
      whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
      why: {
        uz: 'ЗÁМОК — qal’a, ЗАМÓК — qulf. Urg‘u ma’noni butunlay o‘zgartiradi.',
        ru: 'ЗÁМОК — крепость, ЗАМÓК — дверной замок.',
      },
    },
  },
  {
    id: 'sentence_pick',
    badge: 'TOKENS',
    titleUz: 'Gapdan token tanlash',
    titleRu: 'Выбор слов в предложении',
    descUz: 'Gap ichidan kerakli so‘z/bo‘laklarni bosib ajratish',
    descRu: 'Выделение нужных слов внутри предложения',
    icon: MousePointerClick,
    step: {
      kind: 'sentence_pick',
      id: 'mvp-sentence-pick',
      act: 'practice',
      mode: 'single',
      prompt: {
        uz: 'Gapdagi fe’lni (harakatni) bosing:',
        ru: 'Нажмите на глагол в предложении:',
      },
      tokens: ['Ученик', 'быстро', 'читает', 'книгу'],
      speakText: 'Ученик быстро читает книгу',
      correctIndices: [2],
      whyTitle: { uz: 'Aniq!', ru: 'Точно!' },
      why: {
        uz: '«читает» (o‘qiyapti) — harakat bildiruvchi fe’l.',
        ru: '«читает» — глагол, обозначает действие.',
      },
    },
  },
  {
    id: 'blank_fill',
    badge: 'BLANK',
    titleUz: 'Bo‘sh joyni to‘ldirish',
    titleRu: 'Заполнение пропуска',
    descUz: 'So‘z ichidagi bo‘sh katakka kerakli harfni qo‘yish',
    descRu: 'Вставка нужной буквы прямо в пропуск слова',
    icon: TextCursorInput,
    step: {
      kind: 'blank_fill',
      id: 'mvp-blank-fill',
      act: 'practice',
      prompt: {
        uz: 'To‘g‘ri harfni joylashtiring:',
        ru: 'Вставьте правильную букву:',
      },
      beforeBlank: 'Ж',
      afterBlank: 'ЗНЬ',
      meaningCue: { uz: 'hayot', ru: 'жизнь' },
      speakWord: 'жизнь',
      choices: [
        { id: 'i', label: 'И' },
        { id: 'y', label: 'Ы' },
      ],
      correctChoiceId: 'i',
      whyTitle: { uz: 'Qoida yodingizda!', ru: 'Правило сработало!' },
      why: {
        uz: 'ЖИ-ШИ har doim И bilan yoziladi.',
        ru: 'ЖИ-ШИ всегда пишется с буквой И.',
      },
    },
  },
  {
    id: 'letter_tap',
    badge: 'SLICER',
    titleUz: 'Bo‘g‘in kesgich',
    titleRu: 'Разделитель слогов',
    descUz: 'Harflar orasiga bosib so‘zni bo‘g‘inlarga bo‘lish',
    descRu: 'Деление слова на слоги нажатием между буквами',
    icon: ArrowLeftRight,
    step: {
      kind: 'letter_tap',
      id: 'mvp-letter-tap',
      act: 'discovery',
      mode: 'split',
      prompt: {
        uz: '«МОЛОКО» so‘zini 3 bo‘g‘inga ajrating:',
        ru: 'Разделите «МОЛОКО» на 3 слога:',
      },
      word: 'МОЛОКО',
      speakText: 'молоко',
      correctIndices: [1, 3],
      whyTitle: { uz: 'Zo‘r!', ru: 'Отлично!' },
      why: {
        uz: 'МО | ЛО | КО — 3 ta unli, 3 ta ochiq bo‘g‘in.',
        ru: 'МО | ЛО | КО — 3 гласных, 3 открытых слога.',
      },
    },
  },
  {
    id: 'choice_cards',
    badge: 'NEW · SITE CARDS',
    titleUz: '3D Tanlov kartalari',
    titleRu: '3D Карточки выбора',
    descUz: 'Saytdagi kabi bitta yoki ko‘p tanlovli 3D tugma-kartalar',
    descRu: '3D карточки одиночного и множественного выбора как на сайте',
    icon: CheckSquare,
    step: {
      kind: 'choice_cards',
      id: 'mvp-choice-cards',
      act: 'discovery',
      mode: 'multi',
      columns: 2,
      prompt: {
        uz: 'Qaysi harflar rus tilida unli tovush beradi?',
        ru: 'Какие буквы обозначают гласные звуки?',
      },
      options: [
        { id: 'a', label: { uz: 'А', ru: 'А' }, badge: 'unli' },
        { id: 'm', label: { uz: 'М', ru: 'М' }, badge: 'undosh' },
        { id: 'o', label: { uz: 'О', ru: 'О' }, badge: 'unli' },
        { id: 't', label: { uz: 'Т', ru: 'Т' }, badge: 'undosh' },
      ],
      correctIds: ['a', 'o'],
      whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
      why: {
        uz: 'А va О — unli harflar, М va Т esa undosh harflar.',
        ru: 'А и О — гласные буквы, а М и Т — согласные.',
      },
    },
  },
  {
    id: 'keypad_input',
    badge: 'NEW · KEYPAD',
    titleUz: 'Taktil raqam klaviaturasi',
    titleRu: 'Цифровая клавиатура',
    descUz: 'MathLive uslubidagi formula oynasi va 3D klaviatura',
    descRu: 'Поле формулы в стиле MathLive с 3D-клавиатурой',
    icon: Calculator,
    step: {
      kind: 'keypad_input',
      id: 'mvp-keypad-input',
      act: 'practice',
      prompt: {
        uz: 'Ifodaning qiymatini klaviaturada tering:',
        ru: 'Введите значение выражения на клавиатуре:',
      },
      expressionBefore: '12 + 8 × 2 =',
      correctAnswer: '28',
      whyTitle: { uz: 'Aniq hisob!', ru: 'Точный расчёт!' },
      why: {
        uz: 'Avval ko‘paytirish (8 × 2 = 16), keyin qo‘shish (12 + 16 = 28).',
        ru: 'Сначала умножение (8 × 2 = 16), затем сложение (12 + 16 = 28).',
      },
    },
  },
  {
    id: 'graph_nodes',
    badge: 'NEW · GRAPH',
    titleUz: 'Interaktiv graf tugunlari',
    titleRu: 'Интерактивный граф',
    descUz: 'SVG yo‘nalishli graf tugunlarini bosib tanlash',
    descRu: 'Выбор узлов на интерактивном направленном графе',
    icon: Share2,
    step: {
      kind: 'graph_nodes',
      id: 'mvp-graph-nodes',
      act: 'discovery',
      mode: 'single',
      prompt: {
        uz: 'A nuqtadan 2 qadamda yetib boriladigan yakuniy tugunni tanlang:',
        ru: 'Выберите конечный узел, достижимый из A за 2 шага:',
      },
      nodes: [
        { id: 'a', x: 65, y: 110, label: 'A', sublabel: { uz: 'Start', ru: 'Старт' } },
        { id: 'b', x: 170, y: 55, label: 'B' },
        { id: 'c', x: 170, y: 165, label: 'C' },
        { id: 'd', x: 275, y: 110, label: 'D', sublabel: { uz: 'Finish', ru: 'Финиш' } },
      ],
      edges: [
        { from: 'a', to: 'b', label: '1', directed: true },
        { from: 'a', to: 'c', label: '1', directed: true },
        { from: 'b', to: 'd', label: '2', directed: true },
      ],
      correctNodeIds: ['d'],
      whyTitle: { uz: 'Yo‘l topildi!', ru: 'Путь найден!' },
      why: {
        uz: 'A → B (1-qadam) → D (2-qadam) orqali D tuguniga chiqiladi.',
        ru: 'Путь проходит по рёбрам A → B → D за 2 шага.',
      },
    },
  },
  {
    id: 'code_blocks',
    badge: 'NEW · CODE BLOCKS',
    titleUz: 'Algoritm bloklari',
    titleRu: 'Блоки алгоритма',
    descUz: 'Qator raqamli va indentli kod qatorlarini tartibga solish',
    descRu: 'Сборка строк кода с отступами и нумерацией строк',
    icon: Code2,
    step: {
      kind: 'code_blocks',
      id: 'mvp-code-blocks',
      act: 'practice',
      prompt: {
        uz: 'Kvadrat topuvchi funksiyani to‘g‘ri tartibda tering:',
        ru: 'Соберите функцию вычисления квадрата по порядку:',
      },
      blocks: [
        { id: 'ret', code: 'return res', indent: 1 },
        { id: 'fn', code: 'function sq(n) {', indent: 0 },
        { id: 'calc', code: 'const res = n * n', indent: 1 },
        { id: 'end', code: '}', indent: 0 },
      ],
      correctOrder: ['fn', 'calc', 'ret', 'end'],
      whyTitle: { uz: 'Kod ishga tayyor!', ru: 'Код готов к запуску!' },
      why: {
        uz: 'Avval funksiya e’lon qilinadi, keyin hisoblanadi va natija qaytariladi.',
        ru: 'Сначала объявление функции, затем вычисление, return и закрывающая скобка.',
      },
    },
  },
  {
    id: 'balance_scale',
    badge: 'NEW · PHYSICS SCALE',
    titleUz: 'Fizik tarozi pallalari',
    titleRu: 'Физические весы',
    descUz: 'Og‘irlikka qarab spring fizikasi bilan og‘adigan tarozi',
    descRu: 'Весы с пружинной физикой наклона и набором гирь',
    icon: Scale,
    step: {
      kind: 'balance_scale',
      id: 'mvp-balance-scale',
      act: 'discovery',
      prompt: {
        uz: 'O‘ng pallada 7 kg bor. Chap pallaga toshlarni qo‘yib tarozini tenglang:',
        ru: 'Справа 7 кг. Положите гири на левую чашу, чтобы уравновесить весы:',
      },
      fixedRightWeight: 7,
      fixedRightLabel: '7 kg',
      chips: [
        { id: 'w2', label: '2 kg', weight: 2 },
        { id: 'w3', label: '3 kg', weight: 3 },
        { id: 'w5', label: '5 kg', weight: 5 },
      ],
      goal: { kind: 'balance' },
      whyTitle: { uz: 'Muvozanat tiklandi!', ru: 'Равновесие достигнуто!' },
      why: {
        uz: '2 kg + 5 kg = 7 kg — har ikkala palla tenglashdi.',
        ru: '2 кг + 5 кг = 7 кг — обе чаши в полном равновесии.',
      },
    },
  },
  {
    id: 'coordinate_plane',
    badge: 'NEW · COORDINATE',
    titleUz: 'Koordinata tekisligi',
    titleRu: 'Координатная плоскость',
    descUz: '(x, y) panjarada nuqtalar belgilash va chiziq chizish',
    descRu: 'Отметка точек (x, y) на сетке и построение линии',
    icon: Crosshair,
    step: {
      kind: 'coordinate_plane',
      id: 'mvp-coordinate-plane',
      act: 'discovery',
      min: -3,
      max: 3,
      connectLine: true,
      prompt: {
        uz: 'y = x to‘g‘ri chizig‘i uchun (1, 1) va (2, 2) nuqtalarni belgilang:',
        ru: 'Отметьте точки (1, 1) и (2, 2) для прямой y = x:',
      },
      hint: { uz: 'Panjaradagi kerakli kesishmalarni bosing', ru: 'Нажмите на нужные узлы сетки' },
      correctPoints: ['1,1', '2,2'],
      whyTitle: { uz: 'To‘g‘ri chiziq chizildi!', ru: 'Прямая построена!' },
      why: {
        uz: 'y = x funksiyasida har bir nuqtada x va y teng: (1, 1), (2, 2).',
        ru: 'Для функции y = x координаты равны: (1, 1) и (2, 2).',
      },
    },
  },
  {
    id: 'fraction_bar',
    badge: 'NEW · FRACTIONS',
    titleUz: 'Kasr va ulush paneli',
    titleRu: 'Полоса дробей и долей',
    descUz: 'Bo‘laklarni bo‘yab kasr va foizni jonli ko‘rish',
    descRu: 'Закрашивание долей с живым расчётом дроби и процентов',
    icon: PieChart,
    step: {
      kind: 'fraction_bar',
      id: 'mvp-fraction-bar',
      act: 'discovery',
      denominator: 8,
      layout: 'grid',
      gridCols: 4,
      showPercent: true,
      prompt: {
        uz: 'Shakldagi bo‘laklardan 3/4 (75%) qismini bo‘yang:',
        ru: 'Закрасьте 3/4 (75%) от всей фигуры:',
      },
      correctNumerator: 6,
      whyTitle: { uz: '6/8 = 3/4 = 75%!', ru: '6/8 = 3/4 = 75%!' },
      why: {
        uz: '8 ta teng bo‘lakning 6 tasi 3/4 (75%) ulushga teng.',
        ru: '6 частей из 8 равны дроби 3/4, то есть 75%.',
      },
    },
  },
  {
    id: 'venn_diagram',
    badge: 'NEW · VENN',
    titleUz: 'Venn diagrammasi',
    titleRu: 'Диаграмма Венна',
    descUz: 'To‘plamlar kesishmasi va mantiqiy sohalarni tanlash',
    descRu: 'Выбор областей пересечения и объединения множеств',
    icon: CircleDot,
    step: {
      kind: 'venn_diagram',
      id: 'mvp-venn-diagram',
      act: 'practice',
      prompt: {
        uz: 'Ham A, ham B to‘plamga kiruvchi (A ∩ B) sohani belgilang:',
        ru: 'Выберите область, входящую и в A, и в B (A ∩ B):',
      },
      leftLabel: { uz: 'A to‘plam', ru: 'Множ. A' },
      rightLabel: { uz: 'B to‘plam', ru: 'Множ. B' },
      showOutside: true,
      correctRegions: ['both'],
      whyTitle: { uz: 'Kesishma topildi!', ru: 'Пересечение найдено!' },
      why: {
        uz: 'A ∩ B — ikkala aylana ustma-ust tushadigan markaziy soha.',
        ru: 'A ∩ B — центральная область перекрытия обоих кругов.',
      },
    },
  },
  {
    id: 'logic_circuit',
    badge: 'NEW · CIRCUIT',
    titleUz: 'Mantiqiy sxema (AND/XOR)',
    titleRu: 'Логическая схема (AND/XOR)',
    descUz: 'Kirish kalitlarini (0/1) bosib mantiqiy lampani yoqish',
    descRu: 'Переключение входов 0/1 с живым сигналом до выхода',
    icon: Cpu,
    step: {
      kind: 'logic_circuit',
      id: 'mvp-logic-circuit',
      act: 'discovery',
      gate: 'AND',
      targetOutput: 1,
      prompt: {
        uz: 'AND elementi chiqishini 1 (yonish) holatiga keltiring:',
        ru: 'Сделайте так, чтобы на выходе элемента AND была 1:',
      },
      inputs: [
        { id: 'a', label: 'A', initial: 0 },
        { id: 'b', label: 'B', initial: 1 },
      ],
      whyTitle: { uz: 'Sxema yondi!', ru: 'Схема активирована!' },
      why: {
        uz: 'AND elementi faqat barcha kirishlar 1 bo‘lganda 1 qaytaradi (1 AND 1 = 1).',
        ru: 'Элемент AND даёт 1 только когда оба входа равны 1.',
      },
    },
  },
  {
    id: 'bar_chart',
    badge: 'NEW · HISTOGRAM',
    titleUz: 'Interaktiv ustunli grafik',
    titleRu: 'Интерактивная гистограмма',
    descUz: 'Ustun balandliklarini (+/−) sozlab taqsimot qurish',
    descRu: 'Настройка высот столбцов для построения распределения',
    icon: BarChart3,
    step: {
      kind: 'bar_chart',
      id: 'mvp-bar-chart',
      act: 'practice',
      maxValue: 5,
      prompt: {
        uz: 'Grafikni sozlang: Olma = 3, Banan = 5, Uzum = 2:',
        ru: 'Настройте график: Яблоко = 3, Банан = 5, Виноград = 2:',
      },
      bars: [
        { id: 'apple', label: 'Olma', initial: 1 },
        { id: 'banana', label: 'Banan', initial: 1 },
        { id: 'grape', label: 'Uzum', initial: 1 },
      ],
      correctValues: { apple: 3, banana: 5, grape: 2 },
      whyTitle: { uz: 'Grafik aniq!', ru: 'График построен!' },
      why: {
        uz: 'Har bir ustun berilgan chastota qiymatiga to‘liq mos keldi.',
        ru: 'Все столбцы соответствуют заданным значениям.',
      },
    },
  },
  {
    id: 'angle_dial',
    badge: 'NEW · PROTRACTOR',
    titleUz: 'Geometrik transportir',
    titleRu: 'Геометрический транспортир',
    descUz: 'Nurni aylantirib burchak gradusini jonli o‘lchash',
    descRu: 'Вращение луча и живое измерение угла в градусах',
    icon: Compass,
    step: {
      kind: 'angle_dial',
      id: 'mvp-angle-dial',
      act: 'discovery',
      minAngle: 0,
      maxAngle: 180,
      stepAngle: 15,
      initialAngle: 30,
      correctAngle: 90,
      prompt: {
        uz: 'Transportirda to‘g‘ri burchak (90°) hosil qiling:',
        ru: 'Выставьте на транспортире прямой угол (90°):',
      },
      whyTitle: { uz: '90° — to‘g‘ri burchak!', ru: '90° — прямой угол!' },
      why: {
        uz: 'Ikki nur o‘zaro perpendikulyar bo‘lganda 90° burchak hosil bo‘ladi.',
        ru: 'Перпендикулярные лучи образуют ровно 90°.',
      },
    },
  },
  {
    id: 'equation_builder',
    badge: 'NEW · FORMULA',
    titleUz: 'Formula konstruktori',
    titleRu: 'Конструктор формул',
    descUz: 'MathLive uslubida algebraik ifoda va tenglama yig‘ish',
    descRu: 'Сборка алгебраических выражений и уравнений из токенов',
    icon: Sigma,
    step: {
      kind: 'equation_builder',
      id: 'mvp-equation-builder',
      act: 'practice',
      prefix: 'y =',
      prompt: {
        uz: '«2x + 3» chiziqli ifodasini belgilardan yig‘ing:',
        ru: 'Соберите линейное выражение «2x + 3» из токенов:',
      },
      tokens: ['2', 'x', 'x²', '+', '−', '3', '5'],
      correctTokens: ['2', 'x', '+', '3'],
      whyTitle: { uz: 'Formula to‘g‘ri!', ru: 'Формула верна!' },
      why: {
        uz: 'y = 2x + 3 ko‘rinishidagi chiziqli funksiya to‘g‘ri yig‘ildi.',
        ru: 'Линейная функция y = 2x + 3 собрана верно.',
      },
    },
  },
  {
    id: 'probability_sim',
    badge: 'NEW · PROBABILITY',
    titleUz: 'Ehtimollik simulyatori',
    titleRu: 'Симулятор вероятности',
    descUz: 'Tajribalarni (+1× / +10×) yurgizib natija chastotasini kuzatish',
    descRu: 'Запуск испытаний (+1× / +10×) и наблюдение частот в реальном времени',
    icon: Dices,
    step: {
      kind: 'probability_sim',
      id: 'mvp-probability-sim',
      act: 'discovery',
      prompt: {
        uz: 'Zar tashlashni (+10×) sinab ko‘ring. Juft son tushish ehtimoli qancha?',
        ru: 'Запустите броски (+10×). Какова вероятность выпадения чётного числа?',
      },
      outcomes: [
        { id: 'even', label: 'Juft (2,4,6)', weight: 3, highlight: true },
        { id: 'odd', label: 'Toq (1,3,5)', weight: 3 },
      ],
      options: [
        { id: 'half', label: { uz: '50% (1/2)', ru: '50% (1/2)' } },
        { id: 'third', label: { uz: '33% (1/3)', ru: '33% (1/3)' } },
        { id: 'sixth', label: { uz: '17% (1/6)', ru: '17% (1/6)' } },
      ],
      correctOptionId: 'half',
      minTrials: 1,
      whyTitle: { uz: '3/6 = 50%!', ru: '3/6 = 50%!' },
      why: {
        uz: 'Zarda 3 ta juft va 3 ta toq tomon bor — ehtimollik teng 50%.',
        ru: 'На кубике 3 чётных и 3 нечётных грани — вероятность ровно 50%.',
      },
    },
  },
  {
    id: 'vector_plane',
    badge: 'NEW · VECTORS',
    titleUz: '2D Vektorlar maydoni',
    titleRu: '2D Поле векторов',
    descUz: 'Vektorlarni qo‘shish va yo‘nalishini (dx, dy) boshqarish',
    descRu: 'Сложение векторов и управление смещением (dx, dy)',
    icon: MoveUpRight,
    step: {
      kind: 'vector_plane',
      id: 'mvp-vector-plane',
      act: 'discovery',
      min: -3,
      max: 3,
      baseVector: { dx: 1, dy: 1, label: 'a' },
      initialVector: { dx: 0, dy: 0 },
      correctVector: { dx: 2, dy: 1 },
      prompt: {
        uz: 'Ko‘k vektorni (2, 1) ga sozlab yakuniy nuqtani (3, 2) ga olib boring:',
        ru: 'Настройте синий вектор на (2, 1), чтобы сумма дала (3, 2):',
      },
      whyTitle: { uz: '(1,1) + (2,1) = (3,2)!', ru: '(1,1) + (2,1) = (3,2)!' },
      why: {
        uz: 'Vektorlar qo‘shilganda x va y komponentlar alohida qo‘shiladi.',
        ru: 'При сложении векторов компоненты x и y складываются отдельно.',
      },
    },
  },
  {
    id: 'matrix_input',
    badge: 'NEW · MATRIX / TRUTH',
    titleUz: 'Matritsa / Haqiqat jadvali',
    titleRu: 'Матрица / Таблица истинности',
    descUz: 'Kataklarni tanlab 0/1 yoki sonlar bilan to‘ldirish',
    descRu: 'Заполнение ячеек матрицы или таблицы истинности',
    icon: Table2,
    step: {
      kind: 'matrix_input',
      id: 'mvp-matrix-input',
      act: 'practice',
      rows: 2,
      cols: 3,
      colLabels: ['A', 'B', 'A OR B'],
      fixedCells: {
        '0:0': '0',
        '0:1': '1',
        '1:0': '0',
        '1:1': '0',
      },
      palette: ['0', '1'],
      correctCells: {
        '0:2': '1',
        '1:2': '0',
      },
      prompt: {
        uz: 'OR elementi uchun haqiqat jadvalining oxirgi ustunini to‘ldiring:',
        ru: 'Заполните последний столбец таблицы истинности для OR:',
      },
      whyTitle: { uz: 'Jadval to‘g‘ri!', ru: 'Таблица верна!' },
      why: {
        uz: '0 OR 1 = 1, 0 OR 0 = 0.',
        ru: '0 OR 1 = 1, 0 OR 0 = 0.',
      },
    },
  },
  {
    id: 'binary_bits',
    badge: 'NEW · BINARY',
    titleUz: 'Ikkilik bitlar (8-4-2-1)',
    titleRu: 'Двоичные биты (8-4-2-1)',
    descUz: 'Bit kalitlarini yoqib o‘nlik sonni jonli yig‘ish',
    descRu: 'Переключение битов с живым переводом в десятичное число',
    icon: Binary,
    step: {
      kind: 'binary_bits',
      id: 'mvp-binary-bits',
      act: 'discovery',
      bitCount: 4,
      targetDecimal: 11,
      prompt: {
        uz: 'Bitlarni yoqib-o‘chirib 11 sonini hosil qiling:',
        ru: 'Соберите число 11 с помощью двоичных битов:',
      },
      whyTitle: { uz: '1011₂ = 11!', ru: '1011₂ = 11!' },
      why: {
        uz: '8 + 0 + 2 + 1 = 11, ya’ni ikkilik sanoq tizimida 1011.',
        ru: '8 + 0 + 2 + 1 = 11, в двоичной системе это 1011.',
      },
    },
  },
  {
    id: 'token_weights',
    badge: 'NEW · LLM AI',
    titleUz: 'LLM keyingi token (AI)',
    titleRu: 'LLM следующий токен (AI)',
    descUz: 'Neyrotarmoq ehtimollik shkalasi bilan keyingi so‘zni topish',
    descRu: 'Выбор наиболее вероятного следующего токена нейросети',
    icon: Sparkles,
    step: {
      kind: 'token_weights',
      id: 'mvp-token-weights',
      act: 'discovery',
      contextText: 'Quyosh sharqdan',
      prompt: {
        uz: 'Til modeli eng yuqori ehtimollik bilan qaysi so‘zni tanlaydi?',
        ru: 'Какое слово языковая модель выберет с наибольшей вероятностью?',
      },
      candidates: [
        { id: 'c1', token: 'chiqadi', probability: 78, note: { uz: 'Eng tabiiy davom', ru: 'Самое вероятное продолжение' } },
        { id: 'c2', token: 'yuguradi', probability: 14 },
        { id: 'c3', token: 'stol', probability: 8 },
      ],
      correctId: 'c1',
      whyTitle: { uz: '78% — «chiqadi»!', ru: '78% — «chiqadi»!' },
      why: {
        uz: 'LLM matndagi kontekstga qarab har bir keyingi tokenga ehtimollik beradi.',
        ru: 'LLM оценивает вероятности каждого следующего токена по контексту.',
      },
    },
  },
  {
    id: 'shape_area',
    badge: 'NEW · GEOMETRY',
    titleUz: 'Shakl va yuza laboratoriyasi',
    titleRu: 'Лаборатория площади фигур',
    descUz: 'Eni va bo‘yini o‘zgartirib to‘rtburchak/uchburchak yuzasini topish',
    descRu: 'Изменение сторон для живого расчёта площади фигуры',
    icon: Square,
    step: {
      kind: 'shape_area',
      id: 'mvp-shape-area',
      act: 'discovery',
      shape: 'triangle',
      minDim: 1,
      maxDim: 8,
      initialWidth: 2,
      initialHeight: 2,
      targetArea: 12,
      prompt: {
        uz: 'Uchburchak yuzasini 12 ga teng qiling (S = eni × bo‘yi ÷ 2):',
        ru: 'Сделайте площадь треугольника равной 12 (S = ширина × высота ÷ 2):',
      },
      whyTitle: { uz: 'Yuza = 12!', ru: 'Площадь = 12!' },
      why: {
        uz: 'Masalan, 6 × 4 ÷ 2 = 12 yoki 8 × 3 ÷ 2 = 12.',
        ru: 'Например, 6 × 4 ÷ 2 = 12 или 8 × 3 ÷ 2 = 12.',
      },
    },
  },
  {
    id: 'xray_count',
    badge: 'X-RAY',
    titleUz: 'Harf / tovush rentgeni',
    titleRu: 'Рентген букв и звуков',
    descUz: '2-qatorli raqam klaviaturasi bilan sanash',
    descRu: 'Подсчёт с двухрядной цифровой клавиатурой',
    icon: ScanSearch,
    step: {
      kind: 'xray_count',
      id: 'mvp-xray-count',
      act: 'practice',
      prompt: {
        uz: '«ЁЖ» so‘zida nechta harf va nechta tovush bor?',
        ru: 'Сколько букв и звуков в слове «ЁЖ»?',
      },
      word: 'ЁЖ',
      speakText: 'ёж',
      leftLabel: { uz: 'Harf', ru: 'Букв' },
      rightLabel: { uz: 'Tovush', ru: 'Звуков' },
      correctLeft: 2,
      correctRight: 3,
      whyTitle: { uz: 'Aniq rentgen!', ru: 'Точный рентген!' },
      why: {
        uz: 'Ё so‘z boshida 2 tovush [й’+о] beradi: 2 harf, 3 tovush.',
        ru: 'В начале слова Ё даёт 2 звука [й’+о]: 2 буквы, 3 звука.',
      },
    },
  },
  ...CATALOG_WIDGET_DEMOS,
]

export default function WidgetsMvpPage() {
  const navigate = useNavigate()
  const language = useAppStore((s) => s.settings.language)
  const isRu = language === 'ru'
  const [activeSpec, setActiveSpec] = useState<InteractiveLessonSpec | null>(null)

  const launchAll = () => {
    setActiveSpec({
      id: 'widgets-mvp-all',
      steps: [
        ...WIDGET_DEMOS.map((d) => d.step),
        {
          kind: 'summary',
          id: 'mvp-summary',
          act: 'practice',
          metaphor: 'studio',
          title: {
            uz: `Barcha ${WIDGET_DEMOS.length} ta widget dvigateli sinovdan o‘tdi!`,
            ru: `Все ${WIDGET_DEMOS.length} виджет-движков пройдены!`,
          },
          points: [
            {
              uz: 'OrderSlots, GridToggle, NumberLine, ChoiceCards, Keypad, Graph, CodeBlocks, BalanceScale — saytdagi barcha widget dvigatellari tayyor.',
              ru: 'OrderSlots, GridToggle, NumberLine, ChoiceCards, Keypad, Graph, CodeBlocks, BalanceScale — все движки сайта готовы.',
            },
            {
              uz: 'Har bir dvigatel istalgan dars va fanga JSON spetsifikatsiya bilan ulanadi.',
              ru: 'Каждый движок подключается к любому уроку через спецификацию.',
            },
          ],
        },
      ],
    })
  }

  const launchSingle = (demo: WidgetDemoEntry) => {
    setActiveSpec({
      id: `widgets-mvp-${demo.id}`,
      steps: [demo.step],
    })
  }

  if (activeSpec) {
    return (
      <BrilliantInteractiveEngine
        key={activeSpec.id}
        spec={activeSpec}
        onClose={() => setActiveSpec(null)}
        onStartPractice={() => setActiveSpec(null)}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-pcanvas">
      <PageHeader
        title={isRu ? 'Виджет-движки MVP' : 'Widget dvigatellari MVP'}
        size="lg"
        onBack={() => goBack(navigate)}
        className="mb-3"
      />

      <div className="mx-auto flex max-w-[680px] flex-col gap-4 px-4 pb-10">
        <div className="rounded-3xl bg-psurface p-4">
          <p className="text-[14px] font-semibold leading-snug text-pmuted">
            {isRu
              ? `${WIDGET_DEMOS.length} интерактивных движков уровня Brilliant.org. Запустите все подряд или откройте любой виджет отдельно.`
              : `${WIDGET_DEMOS.length} ta Brilliant.org darajasidagi interaktiv widget dvigateli. Hammasini ketma-ket sinang yoki istalganini alohida oching.`}
          </p>
          <div className="mt-3.5">
            <Button
              variant="primary"
              className="w-full"
              onClick={launchAll}
            >
              <Play size={16} className="mr-1.5 inline" />
              {isRu
                ? `Запустить все ${WIDGET_DEMOS.length} подряд`
                : `Barcha ${WIDGET_DEMOS.length} tasini ketma-ket sinash`}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {WIDGET_DEMOS.map((demo, idx) => {
            const Icon = demo.icon
            const isNew = demo.badge.startsWith('NEW')
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => launchSingle(demo)}
                className="flex cursor-pointer items-start gap-3 rounded-2xl border border-pline bg-pcard p-3.5 text-left transition-transform active:scale-[0.98]"
              >
                <span
                  className={
                    isNew
                      ? 'grid size-10 shrink-0 place-items-center rounded-xl bg-pprimary text-white'
                      : 'grid size-10 shrink-0 place-items-center rounded-xl bg-psurface text-pprimary'
                  }
                >
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold tracking-wide text-pprimary">
                      {idx + 1}. {demo.badge}
                    </span>
                  </span>
                  <span className="mt-0.5 block font-display text-[15px] font-extrabold leading-tight text-pfg">
                    {isRu ? demo.titleRu : demo.titleUz}
                  </span>
                  <span className="mt-1 block text-[12.5px] font-medium leading-snug text-pmuted">
                    {isRu ? demo.descRu : demo.descUz}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
