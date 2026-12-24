import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Blocks,
  Search,
  X,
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

type WidgetCategoryId = 'all' | 'math' | 'logic' | 'code'

interface WidgetDemoEntry {
  id: string
  category: Exclude<WidgetCategoryId, 'all'>
  badge: string
  titleUz: string
  titleRu: string
  descUz: string
  descRu: string
  icon: typeof Blocks
  step: InteractiveStepSpec
}

const WIDGET_CATEGORIES: readonly { id: WidgetCategoryId; uz: string; ru: string }[] = [
  { id: 'all', uz: 'Barchasi', ru: 'Все' },
  { id: 'logic', uz: 'Mantiq', ru: 'Логика' },
  { id: 'math', uz: 'Matematika', ru: 'Математика' },
  { id: 'code', uz: 'Dasturlash & AI', ru: 'Код и ИИ' },
]

/**
 * Faqat Brilliant.org uslubidagi sof, jiddiy interaktiv widgetlar (multik, fizika va rus tili demo'larisiz).
 */
const WIDGET_DEMOS: readonly WidgetDemoEntry[] = [
  {
    id: 'truth_toggle',
    category: 'logic',
    badge: 'DEDUCTION',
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
    category: 'logic',
    badge: 'LOGIC',
    titleUz: 'Slotli tartiblash',
    titleRu: 'Порядок в слотах',
    descUz: 'Ishoralarga qarab elementlarni to‘g‘ri tartibda joylashtirish',
    descRu: 'Расстановка элементов по порядку на основе подсказок',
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
    id: 'venn_diagram',
    category: 'logic',
    badge: 'VENN',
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
    id: 'keypad_input',
    category: 'math',
    badge: 'KEYPAD',
    titleUz: 'Raqamli klaviatura',
    titleRu: 'Цифровая клавиатура',
    descUz: 'Ifodaning aniq qiymatini klaviaturada kiritish',
    descRu: 'Ввод точного числового ответа с клавиатуры',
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
    id: 'balance_scale',
    category: 'math',
    badge: 'ALGEBRA',
    titleUz: 'Tenglama tarozisi',
    titleRu: 'Алгебраические весы',
    descUz: 'Toshlarni joylashtirib ikki pallani muvozanatga keltirish',
    descRu: 'Уравновешивание чаш с помощью набора гирь',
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
    category: 'math',
    badge: 'COORDINATE',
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
    category: 'math',
    badge: 'FRACTIONS',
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
    id: 'equation_builder',
    category: 'math',
    badge: 'FORMULA',
    titleUz: 'Formula konstruktori',
    titleRu: 'Конструктор формул',
    descUz: 'Algebraik ifoda va tenglamani belgilardan yig‘ish',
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
    id: 'angle_dial',
    category: 'math',
    badge: 'GEOMETRY',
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
    id: 'shape_area',
    category: 'math',
    badge: 'GEOMETRY',
    titleUz: 'Shakl va yuza',
    titleRu: 'Площадь фигур',
    descUz: 'Eni va bo‘yini o‘zgartirib uchburchak yuzasini hisoblash',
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
    id: 'bar_chart',
    category: 'math',
    badge: 'DATA',
    titleUz: 'Ustunli grafik',
    titleRu: 'Гистограмма',
    descUz: 'Ustun balandliklarini sozlab ma’lumotlar taqsimotini qurish',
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
    id: 'probability_sim',
    category: 'math',
    badge: 'PROBABILITY',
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
    id: 'graph_nodes',
    category: 'code',
    badge: 'GRAPH',
    titleUz: 'Graf tugunlari va yo‘l',
    titleRu: 'Интерактивный граф',
    descUz: 'Yo‘nalishli graf tugunlari bo‘ylab qisqa yo‘lni topish',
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
    category: 'code',
    badge: 'CODE',
    titleUz: 'Algoritm bloklari',
    titleRu: 'Блоки алгоритма',
    descUz: 'Funksiya bloklarini to‘g‘ri mantiqiy tartibda yig‘ish',
    descRu: 'Сборка блоков функции в правильной последовательности',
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
    id: 'logic_circuit',
    category: 'code',
    badge: 'CIRCUIT',
    titleUz: 'Mantiqiy sxema (AND/XOR)',
    titleRu: 'Логическая схема (AND/XOR)',
    descUz: 'Kirish kalitlarini (0/1) bosib mantiqiy chiqishni boshqarish',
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
    id: 'matrix_input',
    category: 'code',
    badge: 'TRUTH TABLE',
    titleUz: 'Haqiqat jadvali',
    titleRu: 'Таблица истинности',
    descUz: 'Kataklarni tanlab 0 va 1 qiymatlar bilan to‘ldirish',
    descRu: 'Заполнение ячеек таблицы истинности значениями 0 и 1',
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
    category: 'code',
    badge: 'BINARY',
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
    category: 'code',
    badge: 'AI / LLM',
    titleUz: 'LLM keyingi token',
    titleRu: 'LLM следующий токен',
    descUz: 'Til modeli ehtimollik shkalasi bilan keyingi so‘zni topish',
    descRu: 'Выбор наиболее вероятного следующего токена языковой модели',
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
]

export default function WidgetsMvpPage() {
  const navigate = useNavigate()
  const language = useAppStore((s) => s.settings.language)
  const isRu = language === 'ru'
  const [activeSpec, setActiveSpec] = useState<InteractiveLessonSpec | null>(null)
  const [category, setCategory] = useState<WidgetCategoryId>('all')
  const [query, setQuery] = useState('')

  const categoryCounts = useMemo(() => {
    const counts: Record<WidgetCategoryId, number> = {
      all: WIDGET_DEMOS.length,
      logic: 0,
      math: 0,
      code: 0,
    }
    for (const d of WIDGET_DEMOS) {
      counts[d.category] += 1
    }
    return counts
  }, [])

  const filteredDemos = useMemo(() => {
    const q = query.trim().toLowerCase()
    return WIDGET_DEMOS.filter((d) => {
      if (category !== 'all' && d.category !== category) return false
      if (!q) return true
      const haystack = `${d.titleUz} ${d.titleRu} ${d.descUz} ${d.descRu} ${d.badge}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [category, query])

  const launchFiltered = () => {
    const list = filteredDemos.length > 0 ? filteredDemos : WIDGET_DEMOS
    setActiveSpec({
      id: `widgets-mvp-${category}`,
      steps: [
        ...list.map((d) => d.step),
        {
          kind: 'summary',
          id: 'mvp-summary',
          act: 'practice',
          metaphor: 'studio',
          title: {
            uz: `Barcha ${list.length} ta mashq yakunlandi!`,
            ru: `Все ${list.length} заданий пройдены!`,
          },
          points: [
            {
              uz: 'Mantiq, matematika va dasturlash bo‘yicha asosiy interaktiv mashqlar muvaffaqiyatli o‘tildi.',
              ru: 'Основные интерактивные задания по логике, математике и программированию пройдены.',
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
    <div className="min-h-dvh bg-pcanvas select-none">
      <PageHeader
        title={isRu ? 'Интерактивная лаборатория' : 'Interaktiv laboratoriya'}
        subtitle={
          isRu
            ? `${WIDGET_DEMOS.length} интерактивных тренажёров`
            : `${WIDGET_DEMOS.length} ta interaktiv mashq`
        }
        size="lg"
        onBack={() => goBack(navigate)}
        className="mb-3"
      />

      <div className="mx-auto flex max-w-[680px] flex-col gap-3.5 px-4 pb-10">
        {/* Search input */}
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-pmuted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isRu ? 'Поиск тренажёров…' : 'Mashqlarni qidirish…'}
            aria-label={isRu ? 'Поиск тренажёров' : 'Mashqlarni qidirish'}
            className="h-11 w-full rounded-2xl bg-psurface pr-10 pl-10 text-sm font-medium text-pfg placeholder:text-pmuted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isRu ? 'Очистить поиск' : 'Qidiruvni tozalash'}
              className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-pmuted hover:text-pfg"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Category filter chips */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
          {WIDGET_CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-pprimary text-ponprimary'
                    : 'bg-psurface text-pmuted hover:text-pfg'
                }`}
              >
                {isRu ? cat.ru : cat.uz} ({categoryCounts[cat.id]})
              </button>
            )
          })}
        </div>

        {/* Quick action: Launch filtered set */}
        <Button
          variant="primary"
          className="w-full"
          onClick={launchFiltered}
          disabled={filteredDemos.length === 0}
        >
          <Play size={16} className="mr-1.5 inline" />
          {isRu
            ? `Запустить (${filteredDemos.length})`
            : `Ketma-ket sinash (${filteredDemos.length})`}
        </Button>

        {filteredDemos.length === 0 ? (
          <div className="rounded-2xl bg-pcard p-8 text-center">
            <p className="text-sm font-bold text-pfg">
              {isRu ? 'Ничего не найдено' : 'Hech narsa topilmadi'}
            </p>
            <p className="mt-1 text-xs text-pmuted">
              {isRu ? 'Попробуйте другой запрос или категорию.' : 'Boshqa so‘z yoki bo‘limni tanlab ko‘ring.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredDemos.map((demo, idx) => {
              const Icon = demo.icon
              const accentClass =
                demo.category === 'code'
                  ? 'bg-[rgb(var(--p-success-rgb)/0.14)] text-psuccess'
                  : 'bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary'
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => launchSingle(demo)}
                  className="flex cursor-pointer items-start gap-3 rounded-2xl bg-pcard p-3.5 text-left transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
                >
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${accentClass}`}>
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-extrabold tracking-wide text-pprimary">
                      {idx + 1}. {demo.badge}
                    </span>
                    <span className="mt-0.5 block font-display text-[15px] font-extrabold leading-tight text-pfg">
                      {isRu ? demo.titleRu : demo.titleUz}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[12px] font-medium leading-snug text-pmuted">
                      {isRu ? demo.descRu : demo.descUz}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
