import {
  PrismaClient,
  ExerciseDifficulty,
  ExerciseType,
  MuscleRole,
  ProgramType,
  FitnessGoal,
  FitnessLevel,
  UserRole,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { SEED_EXERCISES } from './exercises_data';

const adapter = new PrismaBetterSqlite3({ url: 'dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Начинаем полное наполнение базы данных FitPulse (150+ упражнений, 3 программы)...');

  // 1. Создаём группы мышц
  const muscleGroupDefs = [
    { name: 'Грудь', slug: 'chest' },
    { name: 'Спина (широчайшие)', slug: 'lats' },
    { name: 'Спина (ромбовидные и трапеции)', slug: 'upper-back' },
    { name: 'Спина (поясница / разгибатели)', slug: 'lower-back' },
    { name: 'Плечи (передняя дельта)', slug: 'front-delts' },
    { name: 'Плечи (средняя дельта)', slug: 'side-delts' },
    { name: 'Плечи (задняя дельта)', slug: 'rear-delts' },
    { name: 'Бицепс', slug: 'biceps' },
    { name: 'Трицепс', slug: 'triceps' },
    { name: 'Предплечья', slug: 'forearms' },
    { name: 'Квадрицепс (передняя часть бедра)', slug: 'quads' },
    { name: 'Бицепс бедра (задняя часть)', slug: 'hamstrings' },
    { name: 'Ягодицы', slug: 'glutes' },
    { name: 'Икры', slug: 'calves' },
    { name: 'Пресс (прямая мышца)', slug: 'abs' },
    { name: 'Косые мышцы живота', slug: 'obliques' },
    { name: 'Шея', slug: 'neck' },
    { name: 'Кардио / всё тело', slug: 'full-body' },
  ];

  const muscleMap = new Map<string, string>();

  for (const m of muscleGroupDefs) {
    const record = await prisma.muscleGroup.upsert({
      where: { slug: m.slug },
      update: { name: m.name },
      create: { name: m.name, slug: m.slug },
    });
    muscleMap.set(m.slug, record.id);
  }

  console.log(`✅ Настроено ${muscleMap.size} групп мышц`);

  // 2. Создаём Мастер-инвайт код и тестового пользователя
  await prisma.inviteCode.upsert({
    where: { code: 'FITPULSE-2026' },
    update: {},
    create: {
      code: 'FITPULSE-2026',
      createdBy: 'system',
    },
  });

  const passwordHash = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      displayName: 'FitPulse Главный Тренер',
      passwordHash,
      role: UserRole.ADMIN,
      inviteCode: 'ADMIN-MASTER',
      fitnessGoal: FitnessGoal.MUSCLE_GAIN,
      fitnessLevel: FitnessLevel.ADVANCED,
    },
  });

  console.log('✅ Создан администратор и мастер-инвайт код FITPULSE-2026');

  // 3. Загружаем все 165+ упражнений
  console.log(`⏳ Вставка ${SEED_EXERCISES.length} упражнений...`);

  // Получаем существующие упражнения
  const existingExercises = await prisma.exercise.findMany();
  const existingMap = new Map<string, string>();
  for (const e of existingExercises) {
    existingMap.set(e.name, e.id);
  }

  let createdCount = 0;
  let updatedCount = 0;

  for (const ex of SEED_EXERCISES) {
    const existingId = existingMap.get(ex.name);
    let exerciseId = '';

    if (!existingId) {
      const exercise = await prisma.exercise.create({
        data: {
          name: ex.name,
          equipment: ex.equipment,
          difficulty: ex.difficulty,
          exerciseType: ex.exerciseType,
          description: ex.description,
          technique: ex.technique,
          isSystem: true,
          createdByUserId: null,
          muscles: {
            create: [
              ...ex.primary.map((p) => ({
                muscleGroupId: muscleMap.get(p)!,
                role: MuscleRole.PRIMARY,
              })).filter((m) => m.muscleGroupId),
              ...ex.secondary.map((s) => ({
                muscleGroupId: muscleMap.get(s)!,
                role: MuscleRole.SECONDARY,
              })).filter((m) => m.muscleGroupId),
            ],
          },
        },
      });
      exerciseId = exercise.id;
      existingMap.set(ex.name, exerciseId);
      createdCount++;
    } else {
      exerciseId = existingId;
      await prisma.exercise.update({
        where: { id: existingId },
        data: {
          description: ex.description,
          technique: ex.technique,
          equipment: ex.equipment,
          difficulty: ex.difficulty,
        },
      });
      updatedCount++;
    }
  }

  const totalExercises = await prisma.exercise.count();
  console.log(`✅ База упражнений обновлена! Всего в системе: ${totalExercises} упражнений (новых: ${createdCount}, обновлено: ${updatedCount})`);

  // 4. Создаем 3 готовые проверенные программы тренировок
  const allExercises = await prisma.exercise.findMany();
  const getExId = (nameQuery: string): string => {
    const found = allExercises.find((e) => e.name.toLowerCase().includes(nameQuery.toLowerCase()));
    return found ? found.id : allExercises[0].id;
  };

  // Удаляем старые системные программы перед чистым пересозданием
  const oldPrograms = await prisma.program.findMany({ where: { isSystem: true } });
  for (const prog of oldPrograms) {
    const days = await prisma.programDay.findMany({ where: { programId: prog.id } });
    for (const d of days) {
      await prisma.programExercise.deleteMany({ where: { programDayId: d.id } });
    }
    await prisma.programDay.deleteMany({ where: { programId: prog.id } });
    await prisma.program.delete({ where: { id: prog.id } });
  }

  // ==================== ПРОГРАММА 1: PUSH / PULL / LEGS ====================
  await prisma.program.create({
    data: {
      name: 'Push / Pull / Legs (Жим / Тяга / Ноги)',
      description: 'Классическая золотая программа гипертрофии и набора мышечной массы. Разделяет тело на толкающие мышцы, тянущие мышцы и ноги.',
      programType: ProgramType.PPL,
      difficulty: ExerciseDifficulty.MEDIUM,
      goal: FitnessGoal.MUSCLE_GAIN,
      daysPerWeek: 3,
      durationWeeks: 8,
      isSystem: true,
      days: {
        create: [
          {
            name: 'День 1: Push (Грудь, Плечи, Трицепс)',
            dayNumber: 1,
            exercises: {
              create: [
                { exerciseId: getExId('Жим штанги лёжа на горизонтальной'), orderIndex: 0, targetSets: 4, targetReps: '8-10', restSeconds: 120 },
                { exerciseId: getExId('Жим гантелей на наклонной скамье (30-45°)'), orderIndex: 1, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Жим гантелей сидя на скамье'), orderIndex: 2, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Махи (отведения) гантелей через стороны стоя'), orderIndex: 3, targetSets: 4, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Разгибания рук на верхнем блоке с канатной рукоятью'), orderIndex: 4, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Французский жим со штангой EZ лёжа'), orderIndex: 5, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
              ],
            },
          },
          {
            name: 'День 2: Pull (Спина, Задняя дельта, Бицепс)',
            dayNumber: 2,
            exercises: {
              create: [
                { exerciseId: getExId('Становая тяга классическая'), orderIndex: 0, targetSets: 3, targetReps: '5-6', restSeconds: 180 },
                { exerciseId: getExId('Подтягивания широким хватом к груди'), orderIndex: 1, targetSets: 4, targetReps: '8-10', restSeconds: 120 },
                { exerciseId: getExId('Тяга штанги в наклоне к поясу прямым хватом'), orderIndex: 2, targetSets: 3, targetReps: '8-10', restSeconds: 90 },
                { exerciseId: getExId('Тяга троса к лицу с канатной рукоятью (Face Pull)'), orderIndex: 3, targetSets: 4, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Подъём штанги на бицепс стоя (прямой гриф)'), orderIndex: 4, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Молотковые сгибания с гантелями (Hammer Curls)'), orderIndex: 5, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
              ],
            },
          },
          {
            name: 'День 3: Legs (Квадрицепс, Бицепс бедра, Икры, Пресс)',
            dayNumber: 3,
            exercises: {
              create: [
                { exerciseId: getExId('Приседания со штангой на спине (классические)'), orderIndex: 0, targetSets: 4, targetReps: '6-8', restSeconds: 180 },
                { exerciseId: getExId('Румынская становая тяга со штангой'), orderIndex: 1, targetSets: 3, targetReps: '8-10', restSeconds: 120 },
                { exerciseId: getExId('Жим ногами в наклонном тренажере (45°)'), orderIndex: 2, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Сгибания ног лёжа в тренажере'), orderIndex: 3, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Подъёмы на носки стоя в тренажере'), orderIndex: 4, targetSets: 4, targetReps: '15-20', restSeconds: 60 },
                { exerciseId: getExId('Скручивания на пресс на полу'), orderIndex: 5, targetSets: 3, targetReps: '15-20', restSeconds: 45 },
              ],
            },
          },
        ],
      },
    },
  });

  // ==================== ПРОГРАММА 2: STRONGLIFTS 5×5 ====================
  await prisma.program.create({
    data: {
      name: 'StrongLifts 5×5 (Сила и база)',
      description: 'Знаменитая силовая программа на 3 дня в неделю с прогрессивной перегрузкой в 5 подходах по 5 повторений для максимального роста рабочих весов.',
      programType: ProgramType.FIVE_BY_FIVE,
      difficulty: ExerciseDifficulty.EASY,
      goal: FitnessGoal.STRENGTH,
      daysPerWeek: 3,
      durationWeeks: 12,
      isSystem: true,
      days: {
        create: [
          {
            name: 'Тренировка A',
            dayNumber: 1,
            exercises: {
              create: [
                { exerciseId: getExId('Приседания со штангой на спине'), orderIndex: 0, targetSets: 5, targetReps: '5', restSeconds: 180 },
                { exerciseId: getExId('Жим штанги лёжа на горизонтальной'), orderIndex: 1, targetSets: 5, targetReps: '5', restSeconds: 180 },
                { exerciseId: getExId('Тяга штанги в наклоне к поясу'), orderIndex: 2, targetSets: 5, targetReps: '5', restSeconds: 180 },
              ],
            },
          },
          {
            name: 'Тренировка B',
            dayNumber: 2,
            exercises: {
              create: [
                { exerciseId: getExId('Приседания со штангой на спине'), orderIndex: 0, targetSets: 5, targetReps: '5', restSeconds: 180 },
                { exerciseId: getExId('Армейский жим штанги стоя'), orderIndex: 1, targetSets: 5, targetReps: '5', restSeconds: 180 },
                { exerciseId: getExId('Становая тяга классическая'), orderIndex: 2, targetSets: 1, targetReps: '5', restSeconds: 240 },
              ],
            },
          },
        ],
      },
    },
  });

  // ==================== ПРОГРАММА 3: UPPER / LOWER (ВЕРХ / НИЗ 4 ДНЯ) ====================
  await prisma.program.create({
    data: {
      name: 'Верх / Низ (Upper / Lower 4-Day Split)',
      description: 'Идеальный 4-дневный сплит: сочетает тяжелые силовые дни для максимального рекрутирования волокон и дни гипертрофии с пампингом.',
      programType: ProgramType.SPLIT,
      difficulty: ExerciseDifficulty.MEDIUM,
      goal: FitnessGoal.MUSCLE_GAIN,
      daysPerWeek: 4,
      durationWeeks: 10,
      isSystem: true,
      days: {
        create: [
          {
            name: 'День 1: Верх A (Сила и плотность)',
            dayNumber: 1,
            exercises: {
              create: [
                { exerciseId: getExId('Жим штанги лёжа на горизонтальной'), orderIndex: 0, targetSets: 4, targetReps: '5-6', restSeconds: 150 },
                { exerciseId: getExId('Тяга штанги в наклоне к поясу'), orderIndex: 1, targetSets: 4, targetReps: '6-8', restSeconds: 120 },
                { exerciseId: getExId('Армейский жим штанги стоя'), orderIndex: 2, targetSets: 3, targetReps: '6-8', restSeconds: 120 },
                { exerciseId: getExId('Подтягивания нейтральным (параллельным) хватом'), orderIndex: 3, targetSets: 3, targetReps: '8-10', restSeconds: 90 },
                { exerciseId: getExId('Французский жим со штангой EZ лёжа'), orderIndex: 4, targetSets: 3, targetReps: '8-10', restSeconds: 90 },
                { exerciseId: getExId('Подъём штанги на бицепс стоя'), orderIndex: 5, targetSets: 3, targetReps: '8-10', restSeconds: 90 },
              ],
            },
          },
          {
            name: 'День 2: Низ A (Сила квадрицепсов и ягодиц)',
            dayNumber: 2,
            exercises: {
              create: [
                { exerciseId: getExId('Приседания со штангой на спине'), orderIndex: 0, targetSets: 4, targetReps: '5-6', restSeconds: 180 },
                { exerciseId: getExId('Румынская становая тяга со штангой'), orderIndex: 1, targetSets: 4, targetReps: '6-8', restSeconds: 150 },
                { exerciseId: getExId('Жим ногами в наклонном тренажере'), orderIndex: 2, targetSets: 3, targetReps: '8-10', restSeconds: 90 },
                { exerciseId: getExId('Подъёмы на носки стоя в тренажере'), orderIndex: 3, targetSets: 4, targetReps: '10-12', restSeconds: 60 },
                { exerciseId: getExId('Подъёмы ног в висе на турнике'), orderIndex: 4, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
              ],
            },
          },
          {
            name: 'День 3: Верх B (Гипертрофия и пампинг)',
            dayNumber: 3,
            exercises: {
              create: [
                { exerciseId: getExId('Жим гантелей на наклонной скамье (30-45°)'), orderIndex: 0, targetSets: 4, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Тяга верхнего блока к груди широким хватом'), orderIndex: 1, targetSets: 4, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Махи (отведения) гантелей через стороны стоя'), orderIndex: 2, targetSets: 4, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Сведение рук в кроссовере через верхние блоки'), orderIndex: 3, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Разгибания рук на верхнем блоке с канатной рукоятью'), orderIndex: 4, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Молотковые сгибания с гантелями'), orderIndex: 5, targetSets: 3, targetReps: '12-15', restSeconds: 60 },
              ],
            },
          },
          {
            name: 'День 4: Низ B (Гипертрофия задней цепи и изоляция)',
            dayNumber: 4,
            exercises: {
              create: [
                { exerciseId: getExId('Гакк-приседания в тренажере (Hack Squat)'), orderIndex: 0, targetSets: 4, targetReps: '10-12', restSeconds: 120 },
                { exerciseId: getExId('Сгибания ног лёжа в тренажере'), orderIndex: 1, targetSets: 4, targetReps: '12-15', restSeconds: 60 },
                { exerciseId: getExId('Болгарские сплит-приседания с гантелями'), orderIndex: 2, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Ягодичный мостик со штангой на скамье'), orderIndex: 3, targetSets: 3, targetReps: '10-12', restSeconds: 90 },
                { exerciseId: getExId('Подъёмы на носки сидя в тренажере'), orderIndex: 4, targetSets: 4, targetReps: '15-20', restSeconds: 60 },
                { exerciseId: getExId('Планка классическая на предплечьях'), orderIndex: 5, targetSets: 3, targetReps: '60с', restSeconds: 45 },
              ],
            },
          },
        ],
      },
    },
  });

  console.log('✅ Созданы 3 системные программы: Push-Pull-Legs, StrongLifts 5x5, Upper/Lower 4-Day Split!');
  console.log('🎉 Seed базы данных завершён на 100%!');
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при выполнении seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
