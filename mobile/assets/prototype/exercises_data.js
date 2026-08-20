(function() {
  let _cachedExercises = null;
  function _loadDatabase() {
    if (!_cachedExercises) {
      _cachedExercises = [
  {
    "name": "Жим штанги лёжа на горизонтальной скамье",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Фундаментальное базовое упражнение для массы и силы грудных мышц, передней дельты и трицепса.",
    "technique": "1. Лягте на скамью, лопатки сведены и опущены, стопы плотно упираются в пол.\n2. Возьмитесь за гриф хватом шире плеч.\n3. На вдохе опустите штангу на середину груди.\n4. На выдохе мощно выжмите штангу вверх.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/bench_press_lyfta.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим штанги на наклонной скамье (30-45°)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Базовое движение с прицельным акцентом на верхнюю ключичную часть грудных мышц.",
    "technique": "1. Угол скамьи 30–45 градусов.\n2. Опускайте гриф к верхней части груди.\n3. Выжимайте вверх, сохраняя напряжение в верхней части пекторальных мышц.",
    "primary": [
      "chest-upper"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/incline_barbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим гантелей лёжа на горизонтальной скамье",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Позволяет работать с увеличенной амплитудой движения и независимой стабилизацией каждой руки.",
    "technique": "1. Гантели на уровне груди, ладони направлены вперёд.\n2. Выжимайте гантели вверх по дуге, сводя их в верхней точке.\n3. Контролируемо опускайте с глубоким растяжением грудных.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/flat_dumbbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим гантелей на наклонной скамье (30-45°)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Лучшее упражнение для формирования плотного верха груди без излишней нагрузки на плечевые суставы.",
    "technique": "1. Скамья под углом 30–45°.\n2. Опускайте гантели по сторонам от груди.\n3. Выжимайте вверх до касания в пике сокращения.",
    "primary": [
      "chest-upper"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/incline_dumbbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим гантелей на скамье с обратным наклоном",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Изолированная проработка нижней (абдоминальной) части грудных мышц.",
    "technique": "1. Скамья с наклоном вниз 15–30°.\n2. Выжимайте гантели от низа груди вертикально вверх.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "triceps",
      "front-delts"
    ],
    "image": "assets/decline_dumbbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "pectoralis-minor",
      "trapezius-lower"
    ]
  },
  {
    "name": "Жим штанги на скамье с обратным наклоном",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Базовое движение для подрезки и толщины нижней границы груди.",
    "technique": "1. Закрепите ноги за валики скамьи.\n2. Опускайте гриф точно к нижней линии грудных мышц.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "triceps",
      "front-delts"
    ],
    "image": "assets/decline_barbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "pectoralis-minor",
      "trapezius-lower"
    ]
  },
  {
    "name": "Жим в тренажёре Хаммер (Hammer Strength)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Безопасный изолированный жим по фиксированной конвергентной траектории.",
    "technique": "1. Отрегулируйте сиденье по высоте так, чтобы рукояти были на линии груди.\n2. Мощно выжимайте рукояти вперед, сводя локти.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/hammer_chest_press.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим в тренажере Смита на горизонтальной скамье",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Позволяет максимально сфокусироваться на сокращении груди без необходимости балансировки веса.",
    "technique": "1. Установите скамью точно по центру грифа Смита.\n2. Опускайте гриф к соскам и жмите вверх.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/bench_press_lyfta.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим в тренажере Смита на наклонной скамье",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Прицельная работа над верхом грудных мышц с возможностью дропсетов и работы до отказа.",
    "technique": "1. Угол скамьи 30 градусов.\n2. Опускайте гриф под ключицы, жмите до пикового сокращения.",
    "primary": [
      "chest-upper"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/incline_barbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Разведение гантелей лёжа на горизонтальной скамье",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изолированное растягивающее движение для ширины грудных мышц.",
    "technique": "1. Руки чуть согнуты в локтях на протяжении всего движения.\n2. Разводите гантели в стороны до уровня груди, чувствуя растяжение.\n3. Сводите обратно силой грудных.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor"
    ],
    "image": "assets/flat_dumbbell_flyes.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus"
    ]
  },
  {
    "name": "Разведение гантелей на наклонной скамье",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Растяжка и детализация верхней части груди.",
    "technique": "1. Скамья под углом 30–45 градусов.\n2. Разводите руки широко в стороны и плавно сводите вверху.",
    "primary": [
      "chest-upper"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor"
    ],
    "image": "assets/flat_dumbbell_flyes.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus"
    ]
  },
  {
    "name": "Сведение рук в тренажере Бабочка (Pec-Deck)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Идеальная изоляция для пикового сокращения и глубокого разделения грудных мышц.",
    "technique": "1. Спина плотно прижата к спинке, локти на уровне плеч.\n2. Сводите рукояти вместе с фиксацией на 1 секунду в пике.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor"
    ],
    "image": "assets/pec_deck_fly.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus"
    ]
  },
  {
    "name": "Сведение рук в кроссовере через верхние блоки",
    "equipment": "CABLE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Постоянное напряжение тросов для прорисовки низа и внутренней части груди.",
    "technique": "1. Шаг вперёд, корпус слегка наклонен.\n2. Сводите рукояти вниз и вперед перед тазом.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "image": "assets/cable_crossover.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Сведение рук в кроссовере через нижние блоки",
    "equipment": "CABLE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Формирование верха грудных мышц и четкого рельефа ключичной зоны.",
    "technique": "1. Рукояти внизу по бокам.\n2. Поднимайте и сводите руки вверх до уровня подбородка.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "image": "assets/cable_crossover.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Сведение рук в кроссовере на уровне груди",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Сведение на среднем блоке для накачки центральной части груди.",
    "technique": "1. Блоки на высоте плеч.\n2. Сводите руки прямо перед собой, обнимая воображаемое дерево.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor"
    ],
    "image": "assets/cable_crossover.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus"
    ]
  },
  {
    "name": "Отжимания на брусьях с акцентом на грудь",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Мощное базовое упражнение с собственным весом для нижнего и наружного пучка груди.",
    "technique": "1. Наклоните корпус вперёд под 30 градусов, локти слегка разведены.\n2. Опускайтесь до прямого угла в локтях и выжимайте тело вверх.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "triceps",
      "front-delts"
    ],
    "image": "assets/chest_dips.jpg",
    "tertiary": [
      "serratus",
      "pectoralis-minor",
      "trapezius-lower",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Отжимания от пола классические",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Универсальное базовое упражнение для груди и мышц кора в любых условиях.",
    "technique": "1. Руки шире плеч, тело в одну прямую линию.\n2. Касайтесь грудью пола и выжимайте корпус вверх.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/classic_pushups.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Отжимания с ногами на возвышении (Decline Push-ups)",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Смещает нагрузку на верхнюю часть груди и передние дельты.",
    "technique": "1. Ноги на скамье или тумбе, руки на полу.\n2. Опускайтесь до касания грудью пола.",
    "primary": [
      "chest-upper"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/decline_pushups.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Отжимания широким хватом с паузой внизу",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Увеличенная изоляция грудных мышц за счет выключения трицепса.",
    "technique": "1. Постановка рук максимально широкая.\n2. Опускайтесь плавно с фиксацией на 2 секунды в нижней точке.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "triceps",
      "front-delts"
    ],
    "image": "assets/classic_pushups.jpg",
    "tertiary": [
      "serratus",
      "pectoralis-minor",
      "trapezius-lower",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Пулловер с гантелью лёжа на скамье",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Расширение грудной клетки, растяжка грудных мышц и передней зубчатой мышцы.",
    "technique": "1. Лягте поперек скамьи, держа гантель двумя руками над грудью.\n2. На вдохе опускайте гантель за голову по дуге, растягивая грудь.",
    "primary": [
      "chest",
      "lats"
    ],
    "secondary": [
      "triceps-long",
      "teres-major",
      "front-delts",
      "triceps"
    ],
    "image": "assets/dumbbell_pullover.jpg",
    "tertiary": [
      "serratus",
      "rhomboids",
      "pectoralis-minor",
      "abs",
      "rear-delts",
      "forearms"
    ]
  },
  {
    "name": "Жим Свенда с блином стоя (Svend Press)",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изометрическое сжатие диска ладонями для максимального кровенаполнения центра груди.",
    "technique": "1. Зажмите блин между ладонями на уровне груди.\n2. С силой сжимая блин, выпрямляйте руки вперёд и возвращайте назад.",
    "primary": [
      "front-delts",
      "side-delts"
    ],
    "secondary": [
      "triceps",
      "serratus",
      "trapezius-upper"
    ],
    "tertiary": [
      "chest-upper",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Жим гантелей лёжа нейтральным хватом (ладони внутрь)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Снижает нагрузку на плечевые ротаторы и акцентирует центральную часть грудных.",
    "technique": "1. Гантели параллельны друг другу.\n2. Локти двигаются близко к корпусу.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "image": "assets/flat_dumbbell_bench_press.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим штанги узким хватом для груди и трицепса",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Мощный многосуставной жим для внутренней части груди и массы трицепса.",
    "technique": "1. Хват на ширине плеч (расстояние между кистями 25–30 см).\n2. Опускайте гриф на низ груди, прижимая локти.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "front-delts",
      "chest-lower"
    ],
    "image": "assets/bench_press_lyfta.jpg",
    "tertiary": [
      "chest-upper",
      "serratus",
      "infraspinatus",
      "abs",
      "lower-back",
      "forearms"
    ]
  },
  {
    "name": "Отжимания на брусьях с дополнительным весом",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Тяжелое силовое упражнение для продвинутых атлетов с поясом и блином.",
    "technique": "1. Пояс с отягощением на талии.\n2. Подконтрольный наклон корпуса и мощный подъем.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "triceps",
      "front-delts"
    ],
    "image": "assets/chest_dips.jpg",
    "tertiary": [
      "serratus",
      "pectoralis-minor",
      "trapezius-lower",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Сведение рук в тренажере лежа (Кроссовер на скамье)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изолированное сведение на горизонтальной скамье с непрерывным натяжением тросов.",
    "technique": "1. Лягте на скамью между двумя нижними блоками.\n2. Сводите рукояти над серединой груди.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "image": "assets/cable_crossover.jpg",
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Становая тяга классическая",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Главное фундаментальное движение для развития разгибателей спины, трапеций и общей силы тела.",
    "technique": "1. Ноги на ширине плеч, голени вплотную к грифу.\n2. Спина прямая, таз отведен назад.\n3. Срывайте штангу ногами и разгибайте корпус, держа гриф вплотную к телу.",
    "primary": [
      "glutes",
      "hamstrings",
      "lower-back"
    ],
    "secondary": [
      "quads",
      "adductor-magnus",
      "trapezius-upper",
      "trapezius-middle"
    ],
    "image": "assets/deadlift_barbell.jpg",
    "tertiary": [
      "lats",
      "rhomboids",
      "forearms",
      "abs",
      "obliques",
      "rear-delts",
      "triceps-long",
      "calves"
    ]
  },
  {
    "name": "Подтягивания широким хватом к груди",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Лучшее упражнение для создания широкой V-образной спины и крыльев.",
    "technique": "1. Хват прямой, шире плеч.\n2. Тяните грудную клетку к перекладине, сводя лопатки и опуская локти к бокам.",
    "primary": [
      "lats"
    ],
    "secondary": [
      "teres-major",
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "rear-delts",
      "biceps",
      "brachialis"
    ],
    "image": "assets/wide_pullups.jpg",
    "tertiary": [
      "brachioradialis",
      "infraspinatus",
      "teres-minor",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Подтягивания обратным хватом (хват снизу)",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Отлично включает низ широчайших мышц спины и мощно нагружает бицепс.",
    "technique": "1. Ладони направлены на себя, хват на ширине плеч.\n2. Подтягивайтесь до касания подбородком перекладины.",
    "primary": [
      "lats",
      "biceps"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "brachialis"
    ],
    "image": "assets/chin_ups.jpg",
    "tertiary": [
      "forearms",
      "brachioradialis",
      "abs"
    ]
  },
  {
    "name": "Подтягивания нейтральным (параллельным) хватом",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Анатомически комфортный хват для плечевых суставов с глубоким включением широчайших.",
    "technique": "1. Ладони смотрят друг на друга.\n2. Тянитесь грудью к ручкам, акцентируя сведение лопаток.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "image": "assets/wide_pullups.jpg",
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга штанги в наклоне к поясу прямым хватом",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Базовое движение для толщины и плотности всей средней части спины.",
    "technique": "1. Наклон корпуса 45°, колени чуть согнуты, спина идеально прямая.\n2. Тяните гриф к низу живота, прижимая локти к бокам.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "image": "assets/barbell_bent_row.jpg",
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга штанги в наклоне обратным хватом (хват Ятса)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Смещает акцент на нижние волокна широчайших мышц спины.",
    "technique": "1. Ладони от себя (снизу).\n2. Тяните гриф строго к поясу, заводя локти далеко за спину.",
    "primary": [
      "lats",
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis",
      "rhomboids",
      "trapezius-middle"
    ],
    "image": "assets/barbell_bent_row.jpg",
    "tertiary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга гантели одной рукой в наклоне с упором о скамью",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Позволяет работать с максимальной амплитудой и устранять дисбаланс левой и правой стороны.",
    "technique": "1. Колено и рука на скамье, спина параллельна полу.\n2. Тяните гантель к тазобедренному суставу, чувствуя сокращение широчайшей.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга двух гантелей в наклоне одновременно",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Свободная траектория движения гантелей для проработки ромбовидных и широчайших мышц.",
    "technique": "1. Наклон корпуса вперед, нейтральный хват гантелей.\n2. Тяните обе гантели к поясу с паузой в пике.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга Т-грифа с упором в грудь (T-Bar Row)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Исключает осевую нагрузку на поясницу, концентрируя 100% усилия на спине.",
    "technique": "1. Грудь прижата к подушке тренажера.\n2. Тяните рукояти на себя, сводя лопатки.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга верхнего блока к груди широким хватом",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Превосходная альтернатива подтягиваниям с легкой регулировкой рабочего веса.",
    "technique": "1. Сядьте в тренажер, зафиксируйте бедра валиками.\n2. Тяните рукоять к ключицам, отклоняя корпус назад не более чем на 10°.",
    "primary": [
      "lats"
    ],
    "secondary": [
      "teres-major",
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "rear-delts",
      "biceps",
      "brachialis"
    ],
    "image": "assets/lat_pulldown.jpg",
    "tertiary": [
      "brachioradialis",
      "infraspinatus",
      "teres-minor",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга верхнего блока за голову",
    "equipment": "CABLE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Изолированное включение ромбовидных и верхних пучков широчайших мышц.",
    "technique": "1. Хват широкий.\n2. Тяните рукоять строго к основанию шеи без рывков.",
    "primary": [
      "lats"
    ],
    "secondary": [
      "teres-major",
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "rear-delts",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "infraspinatus",
      "teres-minor",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга верхнего блока параллельным хватом",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Увеличенная амплитуда тяги к нижней части груди.",
    "technique": "1. Используйте V-образную рукоять.\n2. Тяните к середине груди, прогибаясь в пояснице.",
    "primary": [
      "lats"
    ],
    "secondary": [
      "teres-major",
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "rear-delts",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "infraspinatus",
      "teres-minor",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга горизонтального блока к поясу (Seated Cable Row)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Базовое блочное движение для создания плотной и массивной середины спины.",
    "technique": "1. Спина ровная, колени слегка согнуты.\n2. Тяните рукоять к низу живота, максимально сводя лопатки в конечной точке.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ],
    "image": "assets/seated_cable_row.jpg"
  },
  {
    "name": "Тяга горизонтального блока широким хватом",
    "equipment": "CABLE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Прицельная работа на ромбовидные мышцы, задние дельты и трапеции.",
    "technique": "1. Широкая прямая рукоять, тяните к солнечному сплетению с разведенными локтями.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Пулловер на верхнем блоке стоя прямыми руками (Straight-Arm Pulldown)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Чистая изоляция широчайших мышц без участия бицепса.",
    "technique": "1. Руки прямые (чуть мягкие в локтях).\n2. По широкой дуге опускайте рукоять к передней поверхности бедер.",
    "primary": [
      "lats"
    ],
    "secondary": [
      "teres-major",
      "rear-delts",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "abs",
      "rhomboids",
      "serratus",
      "forearms",
      "lower-back",
      "triceps-long"
    ],
    "image": "assets/straight_arm_pulldown.jpg"
  },
  {
    "name": "Гиперэкстензия на наклонной скамье (45°)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Укрепление разгибателей поясницы, защита позвоночника и подтяжка ягодиц.",
    "technique": "1. Отрегулируйте подушку ниже гребня подвздошной кости.\n2. Плавно опускайтесь вниз и разгибайтесь до прямой линии с ногами.",
    "primary": [
      "lower-back",
      "glutes"
    ],
    "secondary": [
      "hamstrings",
      "adductor-magnus",
      "biceps"
    ],
    "tertiary": [
      "trapezius-middle",
      "rhomboids",
      "rear-delts",
      "forearms",
      "triceps-long",
      "abs",
      "calves"
    ],
    "image": "assets/hyperextension_45.jpg"
  },
  {
    "name": "Гиперэкстензия с дополнительным отягощением (блин на груди)",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Силовая проработка поясничных столбов для стабильности в приседе и тяге.",
    "technique": "1. Прижмите блин к груди скрещенными руками.\n2. Разгибайте корпус без рывков.",
    "primary": [
      "lower-back",
      "glutes"
    ],
    "secondary": [
      "hamstrings",
      "adductor-magnus",
      "biceps"
    ],
    "tertiary": [
      "trapezius-middle",
      "rhomboids",
      "rear-delts",
      "forearms",
      "triceps-long",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Шраги со штангой стоя",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Классическое упражнение для набора массы верхней части трапециевидных мышц.",
    "technique": "1. Держите штангу на прямых руках перед собой.\n2. Поднимайте плечи строго вверх к ушам без вращения в суставах.",
    "primary": [
      "trapezius-upper"
    ],
    "secondary": [
      "rhomboids"
    ],
    "tertiary": [
      "forearms",
      "lower-back",
      "rear-delts",
      "abs"
    ],
    "image": "assets/barbell_shrugs.jpg"
  },
  {
    "name": "Шраги с гантелями стоя",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Комфортное положение рук по бокам для глубокого пикового сокращения трапеций.",
    "technique": "1. Гантели по бокам бедер.\n2. Тяните плечи к ушам с задержкой в верхней точке на 1–2 секунды.",
    "primary": [
      "trapezius-upper"
    ],
    "secondary": [
      "rhomboids"
    ],
    "tertiary": [
      "forearms",
      "lower-back",
      "rear-delts",
      "abs"
    ]
  },
  {
    "name": "Шраги со штангой за спиной (Шраги Ли Хейни)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Акцентирует среднюю и верхнюю часть трапеций, улучшая осанку.",
    "technique": "1. Штанга удерживается сзади под ягодицами.\n2. Поднимайте плечи вверх и слегка назад.",
    "primary": [
      "trapezius-upper"
    ],
    "secondary": [
      "rhomboids"
    ],
    "tertiary": [
      "forearms",
      "lower-back",
      "rear-delts",
      "abs"
    ]
  },
  {
    "name": "Тяга Ли Хейни в тренажере Смита",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Изолированный подъем плеч и локтей назад за спиной.",
    "technique": "1. Стойте спиной к грифу Смита.\n2. Сгибая локти, поднимайте гриф вдоль ягодиц к пояснице.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Тяга штанги к поясу на наклонной скамье лицом вниз",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Исключает читинг и чистит технику тяги для средней части спины.",
    "technique": "1. Лягте грудью на наклонную скамью (30°).\n2. Тяните гриф снизу к краю скамьи.",
    "primary": [
      "rear-delts",
      "infraspinatus"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "teres-minor",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "supraspinatus",
      "side-delts",
      "forearms",
      "lower-back",
      "trapezius-upper",
      "abs"
    ]
  },
  {
    "name": "Тяга гантелей к поясу на наклонной скамье лицом вниз",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изолированная проработка ромбовидных мышц и средней трапеции.",
    "technique": "1. Упор грудью в наклонную скамью.\n2. Сводите лопатки, разводя локти в стороны-назад.",
    "primary": [
      "rear-delts",
      "infraspinatus"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "teres-minor",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "supraspinatus",
      "side-delts",
      "forearms",
      "lower-back",
      "trapezius-upper",
      "abs"
    ]
  },
  {
    "name": "Тяга троса к лицу с канатной рукоятью (Face Pull)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Золотой стандарт для здоровья плечевого сустава, задней дельты и трапеций.",
    "technique": "1. Блок на уровне глаз, канатная рукоять.\n2. Тяните концы каната к глазам/ушам, разводя локти в стороны и наружу.",
    "primary": [
      "rear-delts",
      "infraspinatus"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "teres-minor",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "supraspinatus",
      "side-delts",
      "forearms",
      "lower-back",
      "trapezius-upper",
      "abs"
    ]
  },
  {
    "name": "Рычажная тяга в тренажере на одну руку (Hammer Lat Row)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Биомеханически выверенная дугообразная траектория для широчайших.",
    "technique": "1. Упор свободной рукой в подушку.\n2. Тяните рычаг к тазу, удерживая локоть близко к корпусу.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Становая тяга сумо",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Широкая постановка ног смещает нагрузку на приводящие мышцы и низ спины.",
    "technique": "1. Ноги широко, носки развернуты под 45°.\n2. Спина вертикальна, срыв за счет мощного толчка ногами.",
    "primary": [
      "glutes",
      "adductor-magnus",
      "quads"
    ],
    "secondary": [
      "hamstrings",
      "lower-back"
    ],
    "tertiary": [
      "trapezius-upper",
      "trapezius-middle",
      "forearms",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Румынская тяга с гантелями для спины и ягодиц",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Комфортное вытяжение задней цепи со свободным положением снарядов.",
    "technique": "1. Опускайте гантели вдоль голеней, отводя таз назад до натяжения бицепса бедра.",
    "primary": [
      "hamstrings",
      "glutes"
    ],
    "secondary": [
      "lower-back",
      "adductor-magnus"
    ],
    "tertiary": [
      "forearms",
      "trapezius-upper",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Лодочка (Superman) на коврике",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Безопасное статико-динамическое укрепление мышц вдоль позвоночника.",
    "technique": "1. Лежа на животе, одновременно поднимайте прямые руки и ноги.\n2. Задержитесь в верхней точке на 2–3 секунды.",
    "primary": [
      "lower-back",
      "glutes"
    ],
    "secondary": [
      "hamstrings",
      "trapezius-middle",
      "biceps"
    ],
    "tertiary": [
      "rhomboids",
      "rear-delts",
      "forearms",
      "triceps-long",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Подтягивания на низкой перекладине (Австралийские подтягивания)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Идеальное подводящее упражнение для начинающих для укрепления спины.",
    "technique": "1. Пятки на полу, тело натянуто под грифом под углом 45°.\n2. Подтягивайте грудь к грифу.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Доброе утро (Good Morning) со штангой на плечах",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Мощный наклон со штангой для укрепления поясничных столбов и бицепса бедра.",
    "technique": "1. Штанга на трапециях, колени слегка согнуты.\n2. Наклоняйте корпус вперед за счет отведения таза назад до параллели с полом.",
    "primary": [
      "hamstrings",
      "glutes"
    ],
    "secondary": [
      "lower-back"
    ],
    "tertiary": [
      "abs",
      "trapezius-upper",
      "calves"
    ]
  },
  {
    "name": "Приседания со штангой на спине (классические)",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Король всех упражнений для гипертрофии квадрицепсов, ягодиц и общей анаболической стимуляции.",
    "technique": "1. Штанга на верхней части трапеций, ноги на ширине плеч.\n2. На вдохе опускайтесь до параллели бедра с полом.\n3. Колени двигаются по направлению носков, мощный подъем на выдохе.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "image": "assets/barbell_back_squat.jpg",
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Фронтальные приседания со штангой на груди",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Смещает 100% акцент на переднюю поверхность бедра (квадрицепс) и требует вертикальной спины.",
    "technique": "1. Гриф лежит на передних дельтах, локти подняты высоко вперед.\n2. Приседайте строго вертикально вниз.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Приседания в тренажере Смита",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Возможность вынести стопы вперед для акцента на ягодицы или квадрицепсы без потери равновесия.",
    "technique": "1. Отрегулируйте положение стоп.\n2. Приседайте с опорой на гриф тренажера Смита.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Гакк-приседания в тренажере (Hack Squat)",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Изолированная накачка латеральной и медиальной капли квадрицепса с поддержкой спины.",
    "technique": "1. Спина и плечи плотно прижаты к опоре.\n2. Опускайтесь глубоко до угла 90 градусов в коленях.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings"
    ],
    "tertiary": [
      "calves",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Жим ногами в наклонном тренажере (45°)",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Базовое движение для работы с субмаксимальными весами без осевой нагрузки на позвоночник.",
    "technique": "1. Поясница и таз плотно прижаты к сиденью.\n2. Опускайте платформу до прямого угла в коленях, не отрывая таз.\n3. Не блокируйте колени вверху.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings"
    ],
    "tertiary": [
      "calves",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Выпады со штангой на плечах (шагающие)",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Унилатеральное базовое движение для формы ягодиц и баланса ног.",
    "technique": "1. Шаг вперед, заднее колено почти касается пола под углом 90°.\n2. Отталкивайтесь передней пяткой.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "gluteus-medius",
      "adductor-magnus",
      "hamstrings"
    ],
    "tertiary": [
      "calves",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Выпады с гантелями на месте (статические)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Изолированная проработка каждой ноги с гантелями в руках.",
    "technique": "1. Гантели по бокам.\n2. Опускайтесь вертикально вниз, удерживая корпус ровным.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "gluteus-medius",
      "adductor-magnus",
      "hamstrings"
    ],
    "tertiary": [
      "calves",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Болгарские сплит-приседания с гантелями (нога на скамье)",
    "equipment": "DUMBBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Лучшее изолирующее упражнение для ягодичной складки и квадрицепса.",
    "technique": "1. Задняя нога носком лежит на скамье сзади.\n2. Приседайте на передней ноге, слегка наклонив корпус для акцента на ягодицу.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "gluteus-medius",
      "adductor-magnus",
      "hamstrings"
    ],
    "tertiary": [
      "calves",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Румынская становая тяга со штангой (Romanian Deadlift)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Главное упражнение для гипертрофии бицепса бедра и верхнего свода ягодиц.",
    "technique": "1. Колени слегка согнуты и зафиксированы.\n2. Отводите таз назад, ведя гриф вдоль бедер до середины голени.",
    "primary": [
      "hamstrings",
      "glutes"
    ],
    "secondary": [
      "lower-back",
      "adductor-magnus"
    ],
    "image": "assets/deadlift_barbell.jpg",
    "tertiary": [
      "forearms",
      "trapezius-middle",
      "lats",
      "rhomboids",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Мертвая тяга на прямых ногах с гантелями",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Глубокая растяжка и изоляция задней поверхности бедра.",
    "technique": "1. Гантели скользят вдоль передней поверхности ног.\n2. Таз уходит назад, спина прямая.",
    "primary": [
      "hamstrings",
      "glutes"
    ],
    "secondary": [
      "lower-back",
      "adductor-magnus"
    ],
    "tertiary": [
      "forearms",
      "trapezius-upper",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Сгибания ног лёжа в тренажере",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изоляция двуглавой мышцы бедра по всей длине амплитуды.",
    "technique": "1. Валик тренажера лежит на ахилловом сухожилии.\n2. Сгибайте ноги, стараясь коснуться валиком ягодиц.",
    "primary": [
      "hamstrings"
    ],
    "secondary": [
      "calves"
    ],
    "tertiary": [
      "glutes",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Сгибания ног сидя в тренажере",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "За счет согнутого тазобедренного сустава обеспечивает максимальное пиковое сокращение хамстрингов.",
    "technique": "1. Прижмите бедра верхним фиксатором.\n2. Сгибайте голени под сиденье с фиксацией внизу.",
    "primary": [
      "hamstrings"
    ],
    "secondary": [
      "calves"
    ],
    "tertiary": [
      "glutes",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Сгибание одной ноги стоя в тренажере",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Прицельная работа над отстающей стороной бицепса бедра.",
    "technique": "1. Опираясь на рукояти, сгибайте одну ногу вверх.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Разгибания ног сидя в тренажере",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изолированная детализация и прорисовка сепарации квадрицепсов (капли над коленом).",
    "technique": "1. Спина прижата, валик на нижней части голени.\n2. Разгибайте ноги до полного выпрямления с паузой в пике на 1 сек.",
    "primary": [
      "quads",
      "rectus-femoris"
    ],
    "secondary": [
      "calves"
    ],
    "tertiary": [
      "glutes",
      "soleus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Ягодичный мостик со штангой на скамье (Hip Thrust)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Абсолютный чемпион по активации большой ягодичной мышцы с максимальным весом.",
    "technique": "1. Верх спины опирается о скамью, штанга лежит на тазу с мягкой накладкой.\n2. Мощно выталкивайте таз вверх до горизонтальной линии с корпусом.",
    "primary": [
      "glutes"
    ],
    "secondary": [
      "hamstrings",
      "adductor-magnus"
    ],
    "tertiary": [
      "lower-back",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Ягодичный мостик в тренажере (Booty Builder)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Комфортная фиксация ремнем для максимальной концентрации на ягодицах.",
    "technique": "1. Застегните ремень на тазу.\n2. Толкайте платформу тазом вверх, прожимая ягодицы вверху.",
    "primary": [
      "glutes"
    ],
    "secondary": [
      "hamstrings",
      "adductor-magnus"
    ],
    "tertiary": [
      "lower-back",
      "abs",
      "calves"
    ]
  },
  {
    "name": "Сведение ног сидя в тренажере (Adductor Machine)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Развитие приводящих мышц внутренней поверхности бедра.",
    "technique": "1. Подушки на внутренней стороне коленей.\n2. Сводите ноги вместе с контролем в негативной фазе.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Разведение ног сидя в тренажере (Abductor Machine)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Прокачка средней и малой ягодичных мышц для округлости бедер.",
    "technique": "1. Сядьте ровно или слегка наклонитесь вперед.\n2. Разводите колени максимально широко в стороны.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Отведение ноги назад в кроссовере (Kick-back)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изоляция верхней части ягодичной мышцы тросом нижнего блока.",
    "technique": "1. Манжета на щиколотке.\n2. Отводите прямую ногу назад-вверх за счет сжатия ягодицы.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Отведение ноги в сторону в кроссовере",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Формирование бокового контура бедра и средней ягодичной мышцы.",
    "technique": "1. Стоя боком к блоку, отводите ногу строго в сторону.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Подъёмы на носки стоя в тренажере (Calf Raise)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Базовое движение для массы и высоты икроножных мышц (гастрокнемиус).",
    "technique": "1. Носки на краю платформы, колени прямые.\n2. Опускайте пятки максимально низко для растяжки и поднимайтесь на носки в пик.",
    "primary": [
      "calves"
    ],
    "secondary": [
      "soleus"
    ],
    "tertiary": [
      "tibialis"
    ]
  },
  {
    "name": "Подъёмы на носки сидя в тренажере",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "При согнутых коленях нагрузка смещается на камбаловидную мышцу (глубину икры).",
    "technique": "1. Валик на коленях.\n2. Работайте в полной амплитуде с паузой в растяжке.",
    "primary": [
      "soleus"
    ],
    "secondary": [
      "calves"
    ],
    "tertiary": [
      "tibialis"
    ]
  },
  {
    "name": "Подъёмы на носки в тренажере для жима ногами",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Позволяет безопасно грузить икры большим весом платформы.",
    "technique": "1. Носки на нижнем крае платформы.\n2. Толкайте платформу носками, не сгибая колени.",
    "primary": [
      "calves"
    ],
    "secondary": [
      "soleus"
    ],
    "tertiary": [
      "tibialis"
    ]
  },
  {
    "name": "Подъёмы на носок на одной ноге с гантелью",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Унилатеральная проработка голени на ступени или возвышении.",
    "technique": "1. Гантель в одноименной руке.\n2. Поднимайтесь максимально высоко на носке.",
    "primary": [
      "calves",
      "soleus"
    ],
    "secondary": [],
    "tertiary": [
      "forearms"
    ]
  },
  {
    "name": "Приседания Плие (Сумо) с гантелью / гирей",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Широкая постановка ног для внутренней поверхности бедер и ягодиц.",
    "technique": "1. Ноги шире плеч, носки развернуты под 45°.\n2. Держите гантель между ног, приседая глубоко вниз.",
    "primary": [
      "glutes",
      "adductor-magnus",
      "quads"
    ],
    "secondary": [
      "hamstrings",
      "calves"
    ],
    "tertiary": [
      "lower-back",
      "soleus",
      "abs"
    ]
  },
  {
    "name": "Кубковые приседания (Goblet Squat) с гантелью у груди",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Отличное стартовое упражнение для отработки идеальной глубины приседа.",
    "technique": "1. Держите гантель вертикально обеими руками у подбородка.\n2. Опускайтесь локтями между коленями.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Зашагивания на тумбу / скамью с гантелями (Step-ups)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Функциональное упражнение для выносливости и включения ягодиц.",
    "technique": "1. Шаг на тумбу, подъем за счет толчка рабочей ноги без помощи задней.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "hamstrings",
      "gluteus-medius",
      "calves"
    ],
    "tertiary": [
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Боковые выпады (Side Lunges) с гантелью",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Укрепление боковых стабилизаторов бедра и приводящих мышц.",
    "technique": "1. Широкий шаг в сторону, таз отводится назад.\n2. Противоположная нога остается прямой.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "gluteus-medius",
      "adductor-magnus",
      "hamstrings"
    ],
    "tertiary": [
      "calves",
      "soleus",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Сит-ап приседания у стены (Wall Sit — стульчик)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Статическая изометрия для укрепления связок колена и выносливости квадрицепса.",
    "technique": "1. Прижмитесь спиной к стене, бедра параллельны полу под углом 90°.\n2. Удерживайте позицию 30–60 секунд.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Приседания с выпрыгиванием (Jump Squat)",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "CARDIO",
    "description": "Плиометрика для развития взрывной силы ног и сжигания калорий.",
    "technique": "1. Из глубокого приседа мощно выпрыгивайте вверх.\n2. Мягко приземляйтесь обратно в присед.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Махи гирей между ног (Kettlebell Swings)",
    "equipment": "KETTLEBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "COMPOUND",
    "description": "Взрывной импульс таза для мощности ягодиц и задней цепи.",
    "technique": "1. Движение исключительно за счет толчка тазом вперед (hip hinge).",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Тяга саней (Sled Push / Prowler)",
    "equipment": "OTHER",
    "difficulty": "HARD",
    "exerciseType": "COMPOUND",
    "description": "Максимальная силовая выносливость всего низа тела.",
    "technique": "1. Упритесь руками в сани под 45°.\n2. Мощными шагами толкайте сани вперед.",
    "primary": [
      "lats",
      "rhomboids",
      "trapezius-middle"
    ],
    "secondary": [
      "rear-delts",
      "teres-major",
      "infraspinatus",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "lower-back",
      "triceps-long"
    ]
  },
  {
    "name": "Подъёмы носков на пятках (Tibialis Raise)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Укрепление передней большеберцовой мышцы для здоровья коленей и голеностопа.",
    "technique": "1. Прислонитесь спиной к стене, ноги на расстоянии 30 см.\n2. Поднимайте носки максимально высоко вверх на пятках.",
    "primary": [
      "calves",
      "soleus"
    ],
    "secondary": [],
    "tertiary": [
      "forearms",
      "quads"
    ]
  },
  {
    "name": "Приседания на одной ноге (Пистолетик / Pistol Squat)",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Вершина контроля баланса, гибкости и силы одной ноги с собственным весом.",
    "technique": "1. Вытяните одну ногу вперед.\n2. Плавно приседайте на опорной ноге до касания бедром голени.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Ходьба выпадами с гантелями",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Непрерывные шаги выпадами по залу для максимального пампа ягодиц.",
    "technique": "1. Непрерывный шаг вперед с плавным переходом в следующий выпад.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Армейский жим штанги стоя (Overhead Press)",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Главное базовое движение для силы и массы плечевого пояса и передних дельт.",
    "technique": "1. Штанга на ключицах, хват чуть шире плеч.\n2. На выдохе жмите штангу строго вертикально над головой, подавая корпус чуть вперед вверху.",
    "primary": [
      "front-delts",
      "side-delts"
    ],
    "secondary": [
      "triceps",
      "serratus",
      "trapezius-upper"
    ],
    "image": "assets/military_press.jpg",
    "tertiary": [
      "chest-upper",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Жим штанги сидя на скамье со спинкой",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Исключает помощь ног и читинг, концентрируя нагрузку на плечах.",
    "technique": "1. Спинка скамьи 80-90°.\n2. Опускайте гриф до подбородка и выжимайте вверх.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим гантелей сидя на скамье",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Позволяет разводить локти шире для идеального включения средней дельты.",
    "technique": "1. Гантели на уровне ушей, ладони вперед.\n2. Выжимайте вверх по мягкой дуге без стука гантелей.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим Арнольда с гантелями сидя",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Вращение кистей при жиме включает все 3 пучка дельтовидных мышц.",
    "technique": "1. Старт: ладони к себе перед лицом.\n2. При жиме разворачивайте локти и кисти наружу, выжимая гантели вверх.",
    "primary": [
      "front-delts",
      "side-delts"
    ],
    "secondary": [
      "triceps",
      "serratus",
      "trapezius-upper"
    ],
    "tertiary": [
      "chest-upper",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Махи (отведения) гантелей через стороны стоя",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Ключевое упражнение для визуальной ширины плеч и гипертрофии средней дельты.",
    "technique": "1. Корпус чуть наклонен вперед, локти слегка согнуты.\n2. Поднимайте гантели через стороны локтями вверх до уровня плеч.",
    "primary": [
      "side-delts"
    ],
    "secondary": [
      "supraspinatus",
      "trapezius-upper"
    ],
    "image": "assets/military_press.jpg",
    "tertiary": [
      "front-delts",
      "forearms",
      "serratus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Махи гантелей через стороны сидя на скамье",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Исключает раскачку корпусом для строгой изоляции средней дельты.",
    "technique": "1. Сидя на краю скамьи, поднимайте гантели через стороны.",
    "primary": [
      "side-delts"
    ],
    "secondary": [
      "supraspinatus",
      "trapezius-upper"
    ],
    "tertiary": [
      "front-delts",
      "forearms",
      "serratus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Отведения руки в сторону на нижнем блоке кроссовера",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Непрерывное натяжение троса обеспечивает нагрузку даже в нижней точке амплитуды.",
    "technique": "1. Трос проходит за спиной или спереди.\n2. Отводите руку в сторону до параллели с полом.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Подъём гантелей перед собой попеременно (Front Raise)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изоляция передней головки дельтовидной мышцы.",
    "technique": "1. Поднимайте гантель прямой рукой до уровня глаз без инерции.",
    "primary": [
      "front-delts"
    ],
    "secondary": [
      "side-delts",
      "chest-upper",
      "trapezius-upper"
    ],
    "tertiary": [
      "serratus",
      "forearms",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Подъём штанги / диска перед собой стоя",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Плотная проработка передней дельты и верхнего отдела груди.",
    "technique": "1. Держите диск по бокам на прямых руках.\n2. Поднимайте перед собой до уровня плеч.",
    "primary": [
      "front-delts"
    ],
    "secondary": [
      "side-delts",
      "chest-upper",
      "trapezius-upper"
    ],
    "tertiary": [
      "serratus",
      "forearms",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Махи гантелей в наклоне для задней дельты (Rear Delt Fly)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Главное упражнение со свободным весом для осанки и заднего пучка дельт.",
    "technique": "1. Корпус наклонен под 90° параллельно полу.\n2. Разводите гантели в стороны локтями вверх, как крылья.",
    "primary": [
      "rear-delts",
      "infraspinatus"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "teres-minor"
    ],
    "tertiary": [
      "side-delts",
      "forearms",
      "trapezius-upper",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Разведение рук в тренажере обратная бабочка (Reverse Pec-Deck)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Чистая и безопасная изоляция задней дельты по заданной траектории.",
    "technique": "1. Грудь прижата к подушке, руки параллельны полу.\n2. Разводите рукояти назад за счет задних дельт.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus"
    ]
  },
  {
    "name": "Тяга штанги к подбородку широким хватом (Протяжка)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Широкий хват снимает защемление плеча и акцентирует среднюю дельту.",
    "technique": "1. Хват шире плеч.\n2. Тяните гриф вдоль тела вверх, направляя локти выше кистей.",
    "primary": [
      "side-delts",
      "trapezius-upper"
    ],
    "secondary": [
      "front-delts",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "serratus",
      "rear-delts",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Тяга гантелей к подбородку стоя",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Свободная траектория кистей для здоровья плечевого сустава.",
    "technique": "1. Тяните гантели вдоль корпуса локтями вверх.",
    "primary": [
      "side-delts",
      "trapezius-upper"
    ],
    "secondary": [
      "front-delts",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "serratus",
      "rear-delts",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "Жим плечевой в тренажере Хаммер (Hammer Shoulder Press)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Безопасный жим на плечи без осевой нагрузки на позвоночник.",
    "technique": "1. Рукояти на уровне ушей.\n2. Выжимайте вверх до почти полного выпрямления рук.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Жим штанги из-за головы сидя/стоя",
    "equipment": "BARBELL",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Классическое движение старой школы бодибилдинга для задней и средней дельты.",
    "technique": "1. Опускайте гриф не ниже уровня ушей.\n2. Требует хорошей подвижности плеч.",
    "primary": [
      "front-delts",
      "side-delts"
    ],
    "secondary": [
      "triceps",
      "serratus",
      "trapezius-upper"
    ],
    "tertiary": [
      "chest-upper",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Круговые вращения плечами с блинами (Around the World)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Комплексная разминка и накачка всех пучков дельтовидных мышц.",
    "technique": "1. Лежа или стоя проводите гантели по полукругу от бедер над головой.",
    "primary": [
      "front-delts",
      "chest-upper"
    ],
    "secondary": [
      "triceps",
      "trapezius-upper",
      "serratus"
    ],
    "tertiary": [
      "abs",
      "obliques",
      "forearms",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Отведения рук назад в кроссовере крест-накрест без рукоятей",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Идеальное натяжение тросов для пиковой сепарации задней дельты.",
    "technique": "1. Держитесь за шарики тросов на высоте глаз перекрестно.\n2. Разводите руки назад и в стороны.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Жим штанги с пола на колени (Жим с упором в угол / Landmine Press)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Функциональный жим одной рукой по дуге для передней дельты и кора.",
    "technique": "1. Гриф закреплен в шарнире.\n2. Выжимайте один конец грифа вперед и вверх от плеча.",
    "primary": [
      "front-delts",
      "chest-upper"
    ],
    "secondary": [
      "triceps",
      "trapezius-upper",
      "serratus"
    ],
    "tertiary": [
      "abs",
      "obliques",
      "forearms",
      "lower-back",
      "pectoralis-minor"
    ]
  },
  {
    "name": "Махи гантели одной рукой лежа на боку на наклонной скамье",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Максимальный рычаг нагрузки в начальной точке подъема средней дельты.",
    "technique": "1. Лягте боком на скамью 30°.\n2. Поднимайте гантель от бедра вверх.",
    "primary": [
      "front-delts",
      "side-delts"
    ],
    "secondary": [
      "triceps",
      "serratus",
      "trapezius-upper"
    ],
    "tertiary": [
      "chest-upper",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Шраги над головой со штангой (Overhead Shrugs)",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Развитие верхней трапеции и стабилизаторов лопатки.",
    "technique": "1. Удерживайте штангу на прямых руках над головой.\n2. Пожимайте плечами вверх.",
    "primary": [
      "trapezius-upper"
    ],
    "secondary": [
      "rhomboids"
    ],
    "tertiary": [
      "forearms",
      "lower-back",
      "rear-delts",
      "abs"
    ]
  },
  {
    "name": "Тяга каната к подбородку на нижнем блоке",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Мягкая протяжка для средних дельт без излома в лучезапястных суставах.",
    "technique": "1. Канатная рукоять.\n2. Тяните концы каната к ключицам, разводя локти.",
    "primary": [
      "side-delts",
      "trapezius-upper"
    ],
    "secondary": [
      "front-delts",
      "biceps",
      "brachialis"
    ],
    "tertiary": [
      "brachioradialis",
      "forearms",
      "serratus",
      "rear-delts",
      "lower-back",
      "abs"
    ]
  },
  {
    "name": "W-подъемы гантелей лежа на животе на наклонной скамье",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Терапевтическое и силовое движение для ротаторной манжеты и задних дельт.",
    "technique": "1. Локти согнуты в форме буквы W.\n2. Вращайте предплечья вверх, сводя лопатки.",
    "primary": [
      "rear-delts",
      "infraspinatus"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "teres-minor"
    ],
    "tertiary": [
      "side-delts",
      "trapezius-upper",
      "forearms",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Y-подъемы на наклонной скамье (Y-Raises)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Формирование нижней трапеции и баланса плечевого сустава.",
    "technique": "1. Поднимайте руки с легкими гантелями под 45° в форме буквы Y.",
    "primary": [
      "rear-delts",
      "infraspinatus"
    ],
    "secondary": [
      "rhomboids",
      "trapezius-middle",
      "trapezius-lower",
      "teres-minor"
    ],
    "tertiary": [
      "side-delts",
      "trapezius-upper",
      "forearms",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Жим гирь двумя руками стоя",
    "equipment": "KETTLEBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Гиревой жим развивает силовой баланс и глубокие стабилизаторы плеча.",
    "technique": "1. Гири на груди.\n2. Жмите вверх, разворачивая рукояти.",
    "primary": [
      "front-delts",
      "side-delts"
    ],
    "secondary": [
      "triceps",
      "serratus",
      "trapezius-upper"
    ],
    "tertiary": [
      "chest-upper",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Отжимания в стойке на руках у стены (Handstand Push-ups)",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Элитное гимнастическое упражнение на плечи со своим весом.",
    "technique": "1. Стойка на руках у стены вниз головой.\n2. Опускайтесь головой к полу и мощно выжимайте тело вверх.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Подъём штанги на бицепс стоя (прямой гриф)",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Классическая база для общей массы и пика двуглавой мышцы плеча.",
    "technique": "1. Локти зафиксированы у ребер, хват на ширине плеч.\n2. Без раскачки поднимайте штангу к плечам, сжимая бицепс вверху.",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "image": "assets/barbell_bicep_curl.jpg",
    "tertiary": [
      "front-delts",
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Подъём штанги с EZ-грифом на бицепс стоя",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изогнутый гриф снимает вредную нагрузку с лучезапястных суставов.",
    "technique": "1. Хват за внутренние изгибы грифа.\n2. Поднимайте плавно с акцентом на короткую головку бицепса.",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "image": "assets/barbell_bicep_curl.jpg",
    "tertiary": [
      "front-delts",
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Сгибания рук с гантелями стоя с супинацией",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Разворот кисти наружу (супинация) включает главную анатомическую функцию бицепса.",
    "technique": "1. Старт: ладони к телу (нейтральный хват).\n2. При подъеме разворачивайте ладони вверх и наружу.",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "tertiary": [
      "front-delts",
      "forearms"
    ]
  },
  {
    "name": "Сгибания рук с гантелями сидя на наклонной скамье (Incline Curl)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Максимальное растяжение длинной головки бицепса за счет отведенных назад локтей.",
    "technique": "1. Скамья 45-60°.\n2. Руки свободно свисают назад, сгибайте локти без выноса вперед.",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "tertiary": [
      "front-delts",
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Молотковые сгибания с гантелями (Hammer Curls)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Развитие брахиалиса (плечевой мышцы) под бицепсом для визуальной толщины руки.",
    "technique": "1. Ладони смотрят друг на друга на протяжении всего движения.\n2. Поднимайте гантели вертикально.",
    "primary": [
      "brachioradialis",
      "brachialis"
    ],
    "secondary": [
      "biceps"
    ],
    "tertiary": [
      "forearms",
      "front-delts",
      "abs"
    ]
  },
  {
    "name": "Сгибания рук на скамье Скотта со штангой EZ",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Полная фиксация плеч исключает читинг и изолирует нижнюю часть бицепса.",
    "technique": "1. Подмышки плотно лежат на скосе скамьи Скотта.\n2. Опускайте до легкого угла в локтях (не переразгибать!).",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "tertiary": [
      "forearms"
    ]
  },
  {
    "name": "Концентрированные сгибания с гантелью сидя",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Классическое упражнение Арнольда для формирования пика бицепса.",
    "technique": "1. Упор локтем во внутреннюю поверхность бедра.\n2. Сгибайте руку строго к лицу с фиксацией в пике.",
    "primary": [
      "biceps",
      "brachialis"
    ],
    "secondary": [
      "brachioradialis"
    ],
    "tertiary": [
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Сгибания рук на нижнем блоке кроссовера",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Непрерывное блочное сопротивление по всей траектории.",
    "technique": "1. Прямая или канатная рукоять нижнего блока.\n2. Сгибайте руки к плечам.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "abs"
    ]
  },
  {
    "name": "Сгибания рук в кроссовере через верхние блоки (двойной бицепс)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Позирование «двойной бицепс» с весом блоков для красивого пика.",
    "technique": "1. Стойте строго по центру двух верхних блоков.\n2. Сгибайте руки к вискам.",
    "primary": [],
    "secondary": [
      "front-delts",
      "pectoralis-minor",
      "brachioradialis"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Сгибания рук со штангой обратным хватом (Reverse Curl)",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Мощный стимул для плечелучевой мышцы (брахиорадиалис) и верха предплечий.",
    "technique": "1. Хват сверху (ладони вниз).\n2. Поднимайте гриф к груди силой предплечий.",
    "primary": [
      "brachioradialis",
      "brachialis"
    ],
    "secondary": [
      "biceps"
    ],
    "tertiary": [
      "forearms",
      "front-delts",
      "abs"
    ]
  },
  {
    "name": "Французский жим со штангой EZ лёжа",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Базовое изолирующее движение для массы всех трех головок трицепса.",
    "technique": "1. Лягте на скамью, руки вертикально вверх.\n2. Сгибайте только локти, опуская гриф ко лбу или за голову.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs",
      "forearms"
    ]
  },
  {
    "name": "Французский жим с гантелями лёжа (нейтральный хват)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Позволяет опускать гантели глубже по сторонам от головы для максимальной растяжки.",
    "technique": "1. Гантели параллельны.\n2. Опускайте к ушам и выжимайте вверх силой трицепса.",
    "primary": [
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs",
      "forearms"
    ]
  },
  {
    "name": "Разгибания рук на верхнем блоке с канатной рукоятью",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Разведение концов каната внизу максимально прогружает латеральную головку.",
    "technique": "1. Локти прижаты к бокам.\n2. В нижней точке разводите кисти в стороны с пиковым сокращением.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "forearms",
      "infraspinatus"
    ]
  },
  {
    "name": "Разгибания рук на верхнем блоке с прямой / V-рукоятью",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Классический «трицепс на блоке» для работы с серьезными весами.",
    "technique": "1. Хват сверху.\n2. Разгибайте руки вниз до полного выпрямления.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "forearms",
      "infraspinatus"
    ]
  },
  {
    "name": "Разгибания руки из-за головы с гантелью сидя/стоя",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Прицельная изоляция длинной головки трицепса в растянутой позиции.",
    "technique": "1. Гантель двумя руками над головой.\n2. Опускайте за шею, сохраняя локти направленными вверх.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "forearms",
      "infraspinatus"
    ]
  },
  {
    "name": "Разгибание одной руки из-за головы на нижнем блоке",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Постоянное блочное натяжение по всей траектории движения длинной головки.",
    "technique": "1. Трос за спиной.\n2. Разгибайте руку вверх от затылка.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "front-delts",
      "forearms",
      "chest-lower",
      "abs"
    ]
  },
  {
    "name": "Разгибания руки назад в наклоне с гантелью (Kickback)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изоляция латерального пучка трицепса в точке максимального сокращения.",
    "technique": "1. Плечо параллельно полу.\n2. Разгибайте руку строго назад до прямой линии.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "forearms",
      "infraspinatus"
    ]
  },
  {
    "name": "Разгибание руки назад на блоке (Cable Kickback)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Блочный кикбек обеспечивает нагрузку в начале движения.",
    "technique": "1. Трос без рукояти.\n2. Разгибайте руку назад вдоль бедра.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "front-delts",
      "forearms",
      "chest-lower",
      "abs"
    ]
  },
  {
    "name": "Жим штанги узким хватом на трицепс",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Самое тяжелое многосуставное упражнение для общей массы рук.",
    "technique": "1. Хват на ширине 25–30 см.\n2. Локти двигаются вплотную к корпусу, опускание на солнечное сплетение.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "forearms",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Отжимания на брусьях с акцентом на трицепс",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Вертикальное положение корпуса переносит 80% веса на трицепсы.",
    "technique": "1. Корпус строго прямой, локти уходят назад.\n2. Опускайтесь до прямого угла.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "image": "assets/chest_dips.jpg",
    "tertiary": [
      "forearms",
      "infraspinatus",
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Обратные отжимания от скамьи с согнутыми/прямыми ногами",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Отличное добивающее упражнение с собственным весом.",
    "technique": "1. Руки на скамье сзади.\n2. Опускайте таз близко к скамье и мощно выжимайтесь вверх.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs"
    ]
  },
  {
    "name": "Алмазные отжимания от пола (Diamond Push-ups)",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Узкая постановка кистей в форме треугольника нагружает трицепс по максимуму.",
    "technique": "1. Большие и указательные пальцы соприкасаются под центром груди.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs"
    ]
  },
  {
    "name": "Сгибания запястий со штангой сидя на скамье (хват снизу)",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Масса внутренней стороны предплечья и сила хвата.",
    "technique": "1. Предплечья на скамье, кисти свисают.\n2. Сгибайте запястья вверх с паузой.",
    "primary": [
      "forearms"
    ],
    "secondary": [],
    "tertiary": [
      "biceps"
    ]
  },
  {
    "name": "Разгибания запястий со штангой сидя (хват сверху)",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Развитие внешней стороны предплечий и разгибателей пальцев.",
    "technique": "1. Ладони смотрят вниз.\n2. Разгибайте кисти вверх.",
    "primary": [
      "triceps"
    ],
    "secondary": [
      "triceps-long"
    ],
    "tertiary": [
      "forearms",
      "infraspinatus"
    ]
  },
  {
    "name": "Вис на перекладине на время (Dead Hang)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Декомпрессия позвоночника и развитие железного хвата пальцев.",
    "technique": "1. Висите на прямых руках максимальное время без раскачки.",
    "primary": [
      "forearms"
    ],
    "secondary": [
      "trapezius-upper",
      "biceps"
    ],
    "tertiary": [
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Прогулка фермера с тяжелыми гантелями / гирями",
    "equipment": "DUMBBELL",
    "difficulty": "HARD",
    "exerciseType": "COMPOUND",
    "description": "Комплексная проверка силы хвата, трапеций и стабилизаторов кора.",
    "technique": "1. Возьмите тяжелые гантели по бокам.\n2. Идите ровными шагами с прямой спиной 30–50 метров.",
    "primary": [
      "forearms"
    ],
    "secondary": [
      "trapezius-upper",
      "biceps"
    ],
    "tertiary": [
      "abs",
      "obliques",
      "quads",
      "calves"
    ]
  },
  {
    "name": "Сгибания пальцев со штангой стоя за спиной",
    "equipment": "BARBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Специфическая накачка глубоких сгибателей пальцев.",
    "technique": "1. Штанга удерживается за спиной кончиками пальцев.\n2. Сжимайте пальцы и поднимайте гриф кистями.",
    "primary": [
      "forearms"
    ],
    "secondary": [],
    "tertiary": [
      "biceps"
    ]
  },
  {
    "name": "Скручивания кистевого эспандера / ролика с весом (Wrist Roller)",
    "equipment": "OTHER",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Безумный пампинг предплечий вращением ролика на вытянутых руках.",
    "technique": "1. Вращайте рукоять, наматывая шнур с грузом вверх.",
    "primary": [
      "forearms"
    ],
    "secondary": [],
    "tertiary": [
      "biceps"
    ]
  },
  {
    "name": "Паучьи сгибания на бицепс (Spider Curl) на наклонной скамье",
    "equipment": "BARBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Наклон вперед полностью изолирует бицепс от инерции.",
    "technique": "1. Грудь на скамье 45°, руки свисают вертикально вниз.\n2. Сгибайте руки к лицу.",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "tertiary": [
      "front-delts",
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Сгибания рук Зоттмана с гантелями (Zottman Curl)",
    "equipment": "DUMBBELL",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Подъем супинированным хватом для бицепса, опускание пронированным для предплечий.",
    "technique": "1. Подъем: ладони вверх.\n2. Вверху разверните кисти ладонями вниз и опускайте обратно.",
    "primary": [
      "biceps"
    ],
    "secondary": [
      "brachialis",
      "brachioradialis"
    ],
    "tertiary": [
      "front-delts",
      "forearms",
      "abs"
    ]
  },
  {
    "name": "Скручивания на пресс на полу (Crunches)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Классическое базовое упражнение для прямой мышцы живота.",
    "technique": "1. Поясница прижата к полу, колени согнуты.\n2. Скручивайте верхнюю часть корпуса к тазу, округляя спину.",
    "primary": [
      "abs"
    ],
    "secondary": [
      "obliques"
    ],
    "tertiary": [
      "rectus-femoris",
      "transverse-abdominis",
      "neck"
    ]
  },
  {
    "name": "Скручивания на наклонной римской скамье (Decline Crunch)",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Увеличенная амплитуда и возможность работы с блином на груди.",
    "technique": "1. Зафиксируйте ноги в валиках.\n2. Опускайтесь назад без прогиба в пояснице и скручивайтесь вверх.",
    "primary": [
      "abs"
    ],
    "secondary": [
      "obliques"
    ],
    "tertiary": [
      "rectus-femoris",
      "transverse-abdominis",
      "neck"
    ]
  },
  {
    "name": "Подъёмы ног в висе на турнике",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Лучшее движение для нижнего отдела пресса и подвздошно-поясничной мышцы.",
    "technique": "1. Вис на перекладине.\n2. Поднимайте прямые ноги к перекладине за счет подкручивания таза вверх.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques"
    ]
  },
  {
    "name": "Подъёмы согнутых коленей в упоре на брусьях (Капитанский стул)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Упор на предплечья снимает нагрузку со спины и плеч.",
    "technique": "1. Прижмите поясницу к спинке тренажера.\n2. Подтягивайте колени к груди, подкручивая таз.",
    "primary": [
      "abs",
      "rectus-femoris"
    ],
    "secondary": [
      "obliques",
      "adductor-magnus"
    ],
    "tertiary": [
      "forearms",
      "lats",
      "chest",
      "transverse-abdominis"
    ]
  },
  {
    "name": "Молитва (Скручивания на верхнем блоке на коленях)",
    "equipment": "CABLE",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Позволяет прогрессивно увеличивать рабочий вес для гипертрофии кубиков пресса.",
    "technique": "1. На коленях спиной к блоку, канатная рукоять у лба.\n2. Скручивайтесь вниз локтями к бедрам исключительно силой пресса.",
    "primary": [
      "abs"
    ],
    "secondary": [
      "obliques"
    ],
    "tertiary": [
      "rectus-femoris",
      "transverse-abdominis",
      "neck"
    ]
  },
  {
    "name": "Планка классическая на предплечьях (Front Plank)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Статическое укрепление глубокой поперечной мышцы живота и всего мышечного корсета.",
    "technique": "1. Упор на предплечья и носки.\n2. Тело в одну струну, таз подкручен, живот втянут. Удерживать 30–90 сек.",
    "primary": [
      "abs",
      "transverse-abdominis"
    ],
    "secondary": [
      "obliques",
      "front-delts",
      "serratus"
    ],
    "tertiary": [
      "glutes",
      "quads",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Боковая планка (Side Plank)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изоляция косых мышц живота и квадратной мышцы поясницы.",
    "technique": "1. Упор на одно предплечье боком к полу.\n2. Тело прямое без провисания таза.",
    "primary": [
      "obliques"
    ],
    "secondary": [
      "abs",
      "transverse-abdominis"
    ],
    "tertiary": [
      "lower-back",
      "front-delts",
      "rectus-femoris"
    ]
  },
  {
    "name": "Русские скручивания с гантелью / диском (Russian Twist)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Динамическая ротация корпуса для косых мышц живота.",
    "technique": "1. Сидя на полу, отклоните корпус на 45°, ноги на весу.\n2. Поворачивайте корпус с весом из стороны в сторону.",
    "primary": [
      "obliques"
    ],
    "secondary": [
      "abs",
      "transverse-abdominis"
    ],
    "tertiary": [
      "lower-back",
      "front-delts",
      "rectus-femoris"
    ]
  },
  {
    "name": "Вакуум живота (Stomach Vacuum)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRETCHING",
    "description": "Укрепление поперечной мышцы живота для сужения талии и плоского живота.",
    "technique": "1. Сделайте глубокий выдох.\n2. Максимально втяните живот под ребра и задержите на 15–30 секунд.",
    "primary": [
      "abs",
      "transverse-abdominis"
    ],
    "secondary": [
      "obliques",
      "front-delts",
      "serratus"
    ],
    "tertiary": [
      "glutes",
      "quads",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Складывания (Книжка / V-ups) на полу",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Одновременный подъем корпуса и прямых ног для всей длины пресса.",
    "technique": "1. Из положения лежа одновременно поднимайте руки и ноги, касаясь пальцами стоп.",
    "primary": [
      "abs",
      "rectus-femoris"
    ],
    "secondary": [
      "obliques",
      "adductor-magnus"
    ],
    "tertiary": [
      "forearms",
      "lats",
      "chest",
      "transverse-abdominis"
    ]
  },
  {
    "name": "Велосипед (Bicycle Crunches) с касанием колена локтем",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Одно из лучших упражнений по электромиографической активации мышц пресса.",
    "technique": "1. Попеременно тянитесь противоположным локтем к сгибающемуся колену.",
    "primary": [
      "abs",
      "rectus-femoris"
    ],
    "secondary": [
      "obliques",
      "adductor-magnus"
    ],
    "tertiary": [
      "forearms",
      "lats",
      "chest",
      "transverse-abdominis"
    ]
  },
  {
    "name": "Прокатка с гимнастическим роликом (Ab Wheel Rollout)",
    "equipment": "OTHER",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Экстремальное эксцентрическое натяжение пресса по всей длине.",
    "technique": "1. С коленей катите ролик вперед, удерживая спину слегка округлой.\n2. Возвращайтесь силой пресса.",
    "primary": [
      "abs",
      "transverse-abdominis"
    ],
    "secondary": [
      "obliques",
      "front-delts",
      "serratus"
    ],
    "tertiary": [
      "glutes",
      "quads",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Обратные скручивания на полу (Reverse Crunches)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Подкручивание таза к груди без нагрузки на шейный отдел позвоночника.",
    "technique": "1. Лежа на спине, отрывайте таз от пола и тяните колени к груди.",
    "primary": [
      "abs"
    ],
    "secondary": [
      "obliques"
    ],
    "tertiary": [
      "rectus-femoris",
      "transverse-abdominis",
      "neck"
    ]
  },
  {
    "name": "Дровосек на блоке (Woodchopper)",
    "equipment": "CABLE",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Мощное диагональное вращательное движение для функциональной силы кора.",
    "technique": "1. Тяните рукоять по диагонали сверху-вниз с вращением корпуса.",
    "primary": [
      "obliques"
    ],
    "secondary": [
      "abs",
      "transverse-abdominis"
    ],
    "tertiary": [
      "lower-back",
      "front-delts",
      "rectus-femoris"
    ]
  },
  {
    "name": "Уголок в упоре на брусьях / стульях (L-Sit)",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "STRENGTH",
    "description": "Гимнастическая изометрия для пресса, квадрицепсов и плечевого пояса.",
    "technique": "1. Удерживайте прямые ноги параллельно полу в упоре на руках 10–30 сек.",
    "primary": [
      "abs",
      "rectus-femoris"
    ],
    "secondary": [
      "obliques",
      "adductor-magnus"
    ],
    "tertiary": [
      "forearms",
      "lats",
      "chest",
      "transverse-abdominis"
    ]
  },
  {
    "name": "Планка «Человек-паук» (Spiderman Plank)",
    "equipment": "BODYWEIGHT",
    "difficulty": "MEDIUM",
    "exerciseType": "STRENGTH",
    "description": "Подтягивание колена к локтю в планке для косых мышц.",
    "technique": "1. В планке на прямых руках подтягивайте колено через сторону к локтю.",
    "primary": [
      "abs",
      "transverse-abdominis"
    ],
    "secondary": [
      "obliques",
      "front-delts",
      "serratus"
    ],
    "tertiary": [
      "glutes",
      "quads",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Боковые наклоны с гантелью стоя (Side Bend)",
    "equipment": "DUMBBELL",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Изоляция боковых поверхностей талии.",
    "technique": "1. Гантель в одной руке.\n2. Наклоняйтесь строго в сторону и выпрямляйтесь силой косой мышцы.",
    "primary": [
      "obliques"
    ],
    "secondary": [
      "abs",
      "transverse-abdominis"
    ],
    "tertiary": [
      "lower-back",
      "front-delts",
      "rectus-femoris"
    ]
  },
  {
    "name": "Скручивания на фитболе (Swiss Ball Crunch)",
    "equipment": "OTHER",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Мяч увеличивает амплитуду разгибания спины назад в исходной точке.",
    "technique": "1. Поясница на фитболе.\n2. Растягивайтесь назад и скручивайтесь вперед.",
    "primary": [
      "abs"
    ],
    "secondary": [
      "obliques"
    ],
    "tertiary": [
      "rectus-femoris",
      "transverse-abdominis",
      "neck"
    ]
  },
  {
    "name": "Подъёмы корпуса на полу «Ситоп» (Sit-ups)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Полный подъем корпуса из положения лежа в положение сидя.",
    "technique": "1. Стопы зафиксированы.\n2. Поднимайте корпус полностью вверх до вертикали.",
    "primary": [
      "abs"
    ],
    "secondary": [
      "obliques"
    ],
    "tertiary": [
      "rectus-femoris",
      "transverse-abdominis",
      "neck"
    ]
  },
  {
    "name": "Планка с поочередным касанием плеч",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRENGTH",
    "description": "Антиротационная стабилизация кора.",
    "technique": "1. В планке касайтесь правой рукой левого плеча, удерживая таз неподвижным.",
    "primary": [
      "abs",
      "transverse-abdominis"
    ],
    "secondary": [
      "obliques",
      "front-delts",
      "serratus"
    ],
    "tertiary": [
      "glutes",
      "quads",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Бег на беговой дорожке",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Классическое аэробное кардио для жиросжигания и сердечно-сосудистой системы.",
    "technique": "Поддерживайте ровный пульс в целевой аэробной зоне.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Интервальный бег на беговой дорожке (HIIT)",
    "equipment": "MACHINE",
    "difficulty": "HARD",
    "exerciseType": "CARDIO",
    "description": "Чередование максимального спринта (30 сек) и спокойного шага (60 сек).",
    "technique": "Максимальное ускорение на пике с контролем частоты сердечных сокращений.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Гребной тренажёр (Rowing Machine)",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "CARDIO",
    "description": "Кардио высокой интенсивности, включающее 85% мышц тела.",
    "technique": "Толчок ногами -> наклон корпуса -> подтягивание рукояти к поясу.",
    "primary": [
      "lats",
      "quads"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "biceps",
      "trapezius-middle",
      "brachialis"
    ],
    "tertiary": [
      "lower-back",
      "forearms",
      "abs",
      "rear-delts",
      "triceps-long",
      "calves"
    ]
  },
  {
    "name": "Эллиптический тренажер (Орбитрек)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Кардио без ударной нагрузки на коленные суставы и позвоночник.",
    "technique": "Плавное вращение педалей с активной работой руками.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Велотренажер (Stationary Bike)",
    "equipment": "MACHINE",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Изолированное аэробное кардио для ног и выносливости.",
    "technique": "Отрегулируйте высоту седла, держите ровный каденс 80–90 об/мин.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Сайклинг (Спиннинг) на велотренажере",
    "equipment": "MACHINE",
    "difficulty": "HARD",
    "exerciseType": "CARDIO",
    "description": "Интенсивная групповая велогонка с чередованием посадки и положения стоя.",
    "technique": "Крутите педали с высоким сопротивлением маховика.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Степпер / Тренажер «Лестница» (StairMaster)",
    "equipment": "MACHINE",
    "difficulty": "MEDIUM",
    "exerciseType": "CARDIO",
    "description": "Лучший кардиотренажер для сжигания калорий и подтяжки ягодиц.",
    "technique": "Шагайте по ступеням без опоры весом на поручни.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Прыжки на скакалке (Jump Rope)",
    "equipment": "OTHER",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Координация, легкость в ногах, выносливость и сухость икроножных.",
    "technique": "Прыгайте на носках, вращая скакалку только кистями.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Двойные прыжки на скакалке (Double Unders)",
    "equipment": "OTHER",
    "difficulty": "HARD",
    "exerciseType": "CARDIO",
    "description": "Кроссфит-дисциплина: два оборота скакалки за один прыжок.",
    "technique": "Высокий прыжок и взрывное двойное вращение кистями.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Бёрпи (Burpee) классическое с отжиманием",
    "equipment": "BODYWEIGHT",
    "difficulty": "HARD",
    "exerciseType": "CARDIO",
    "description": "Взрывное многосуставное функциональное кардио.",
    "technique": "Присед -> упор лежа -> касание грудью пола -> прыжок под себя -> выпрыгивание вверх с хлопком.",
    "primary": [
      "chest",
      "chest-lower"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "infraspinatus",
      "pectoralis-minor",
      "abs"
    ]
  },
  {
    "name": "Боевые канаты (Battle Ropes) волны двумя руками",
    "equipment": "OTHER",
    "difficulty": "MEDIUM",
    "exerciseType": "CARDIO",
    "description": "Взрывная накачка плеч, спины, рук и кардио-выносливости.",
    "technique": "В полуприседе создавайте непрерывные мощные волны канатами.",
    "primary": [
      "front-delts",
      "lats"
    ],
    "secondary": [
      "triceps",
      "abs",
      "obliques",
      "biceps"
    ],
    "tertiary": [
      "forearms",
      "rear-delts",
      "triceps-long",
      "trapezius-upper",
      "lower-back"
    ]
  },
  {
    "name": "Удары тяжелым мячом об пол (Medicine Ball Slam)",
    "equipment": "OTHER",
    "difficulty": "MEDIUM",
    "exerciseType": "CARDIO",
    "description": "Взрывное движение всего тела на выброс энергии.",
    "technique": "Поднимите мяч над головой и с силой бросайте в пол, уходя в присед.",
    "primary": [
      "front-delts",
      "lats"
    ],
    "secondary": [
      "triceps",
      "abs",
      "obliques",
      "biceps"
    ],
    "tertiary": [
      "forearms",
      "rear-delts",
      "triceps-long",
      "trapezius-upper",
      "lower-back"
    ]
  },
  {
    "name": "Прыжки «Джампинг Джек» (Jumping Jacks)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Отличная разминка перед силовой сессией.",
    "technique": "Синхронные прыжки с разведением ног и хлопком над головой.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Альпинист (Mountain Climbers) в упоре лежа",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Динамический бег в планке для пресса и сжигания жира.",
    "technique": "В упоре лежа поочередно бегите коленями к груди в высоком темпе.",
    "primary": [
      "abs",
      "transverse-abdominis"
    ],
    "secondary": [
      "obliques",
      "front-delts",
      "serratus"
    ],
    "tertiary": [
      "glutes",
      "quads",
      "pectoralis-minor",
      "lower-back"
    ]
  },
  {
    "name": "Бег с высоким подниманием бедра на месте",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "CARDIO",
    "description": "Разминка стопы, тазобедренного сустава и подъем пульса.",
    "technique": "Бег на носках с подъемом бедер до параллели.",
    "primary": [
      "quads",
      "calves"
    ],
    "secondary": [
      "glutes",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "abs",
      "lower-back"
    ]
  },
  {
    "name": "Растяжка грудных мышц у стены / стойки",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRETCHING",
    "description": "Снятие зажатости плечевого пояса и улучшение осанки.",
    "technique": "Упритесь ладонью и предплечьем в стойку и плавно разворачивайте корпус в сторону.",
    "primary": [
      "chest"
    ],
    "secondary": [
      "front-delts",
      "triceps"
    ],
    "tertiary": [
      "serratus",
      "pectoralis-minor",
      "abs"
    ]
  },
  {
    "name": "Растяжка широчайших мышц спины на перекладине",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRETCHING",
    "description": "Глубокая тракция и удлинение волокон спины.",
    "technique": "Возьмитесь за вертикальную стойку и отведите таз назад.",
    "primary": [
      "lats"
    ],
    "secondary": [
      "teres-major",
      "biceps"
    ],
    "tertiary": [
      "rhomboids",
      "rear-delts",
      "forearms",
      "triceps-long"
    ]
  },
  {
    "name": "Растяжка бицепса бедра (Наклон к ногам сидя / стоя)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRETCHING",
    "description": "Увеличение гибкости задней поверхности ног.",
    "technique": "Наклоняйтесь к прямым ногам с ровной спиной, стремясь животом к бедрам.",
    "primary": [
      "quads",
      "glutes"
    ],
    "secondary": [
      "adductor-magnus",
      "hamstrings",
      "soleus"
    ],
    "tertiary": [
      "lower-back",
      "calves",
      "abs",
      "obliques",
      "forearms"
    ]
  },
  {
    "name": "Поза «Собака мордой вниз» (Down Dog)",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRETCHING",
    "description": "Комплексная растяжка всей задней мышечной цепи тела.",
    "technique": "Упор на ладони и стопы в форме треугольника, толкайте копчик вверх.",
    "primary": [
      "hamstrings",
      "calves"
    ],
    "secondary": [
      "lats",
      "lower-back"
    ],
    "tertiary": [
      "front-delts",
      "trapezius-upper",
      "abs"
    ]
  },
  {
    "name": "Растяжка квадрицепса стоя у стены",
    "equipment": "BODYWEIGHT",
    "difficulty": "EASY",
    "exerciseType": "STRETCHING",
    "description": "Снятие гипертонуса с передней поверхности бедра.",
    "technique": "Согните ногу назад, подтяните пятку к ягодице рукой.",
    "primary": [
      "quads",
      "rectus-femoris"
    ],
    "secondary": [],
    "tertiary": [
      "abs",
      "lower-back",
      "calves"
    ]
  },
  {
    "name": "Сходить за баклажкой пива (Beer Jug Farmer Walk)",
    "equipment": "OTHER",
    "difficulty": "HARD",
    "exerciseType": "CARDIO",
    "description": "Функциональное кардио повышенной мотивации. Фаза 1: прогулка налегке с ускоренным темпом шага. Фаза 2: прогулка фермера с отягощением 5 кг в каждой руке. Развивает выносливость, силу хвата, стабилизаторы кора и целеустремленность.",
    "technique": "1. Сохраняйте прямую осанку при подъеме баклажки с нижней полки магазина, используя силу ног, а не поясницы.\n2. Для сбалансированного развития косых мышц и широчайших рекомендуется брать две баклажки одинакового веса.\n3. На обратном пути удерживайте плечи расправленными, не раскачивайте снаряд и следите за ровным дыханием.",
    "primary": [
      "forearms"
    ],
    "secondary": [
      "trapezius-upper",
      "biceps"
    ],
    "tertiary": [
      "abs",
      "obliques"
    ]
  }
];
    }
    return _cachedExercises;
  }
  Object.defineProperty(window, 'ALL_EXERCISES', {
    get: function() {
      return _loadDatabase();
    },
    set: function(val) {
      _cachedExercises = val;
    },
    configurable: true,
    enumerable: true
  });
  window.getExercisesDatabase = _loadDatabase;
})();
