import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateWorkoutDto,
  AddExerciseDto,
  LogSetDto,
  FinishWorkoutDto,
  ReorderExercisesDto,
  QueryWorkoutHistoryDto,
} from './dto/workout.dto';
import { WorkoutStatus } from '@prisma/client';

@Injectable()
export class WorkoutsService {
  constructor(private readonly prisma: PrismaService) {}

  async startWorkout(userId: string, dto: CreateWorkoutDto) {
    // Проверим, есть ли уже незавершённая тренировка
    const activeWorkout = await this.prisma.workout.findFirst({
      where: {
        userId,
        status: WorkoutStatus.ACTIVE,
      },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            exercise: {
              include: {
                muscles: { include: { muscleGroup: true } },
              },
            },
            sets: { orderBy: { setNumber: 'asc' } },
          },
        },
      },
    });

    if (activeWorkout) {
      return activeWorkout;
    }

    let defaultName = dto.name;
    if (!defaultName) {
      const now = new Date();
      const hours = now.getHours();
      let timeOfDay = 'Утренняя';
      if (hours >= 12 && hours < 17) timeOfDay = 'Дневная';
      else if (hours >= 17 && hours < 23) timeOfDay = 'Вечерняя';
      else if (hours >= 23 || hours < 6) timeOfDay = 'Ночная';
      defaultName = `${timeOfDay} тренировка`;
    }

    // Если тренировка по программе, скопируем упражнения из дня программы
    let initialExercises: any = undefined;
    if (dto.programDayId) {
      const programDay = await this.prisma.programDay.findUnique({
        where: { id: dto.programDayId },
        include: {
          exercises: {
            orderBy: { orderIndex: 'asc' },
          },
        },
      });

      if (programDay && programDay.exercises.length > 0) {
        if (!dto.name) defaultName = programDay.name;
        initialExercises = {
          create: programDay.exercises.map((pe) => ({
            exerciseId: pe.exerciseId,
            orderIndex: pe.orderIndex,
            groupType: pe.groupType,
            groupId: pe.groupId,
            sets: {
              create: Array.from({ length: pe.targetSets }).map((_, idx) => ({
                setNumber: idx + 1,
                weight: pe.targetWeight,
                isCompleted: false,
              })),
            },
          })),
        };
      }
    }

    return this.prisma.workout.create({
      data: {
        userId,
        name: defaultName,
        programDayId: dto.programDayId,
        notes: dto.notes,
        status: WorkoutStatus.ACTIVE,
        exercises: initialExercises,
      },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            exercise: {
              include: {
                muscles: { include: { muscleGroup: true } },
              },
            },
            sets: { orderBy: { setNumber: 'asc' } },
          },
        },
      },
    });
  }

  async getActiveWorkout(userId: string) {
    const active = await this.prisma.workout.findFirst({
      where: {
        userId,
        status: WorkoutStatus.ACTIVE,
      },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            exercise: {
              include: {
                muscles: { include: { muscleGroup: true } },
              },
            },
            sets: { orderBy: { setNumber: 'asc' } },
          },
        },
      },
    });

    return active || null;
  }

  async addExercise(workoutId: string, userId: string, dto: AddExerciseDto) {
    const workout = await this.prisma.workout.findUnique({
      where: { id: workoutId },
      include: { exercises: true },
    });

    if (!workout) throw new NotFoundException('Тренировка не найдена');
    if (workout.userId !== userId) throw new ForbiddenException('Нет доступа');
    if (workout.status !== WorkoutStatus.ACTIVE) {
      throw new BadRequestException('Тренировка уже завершена');
    }

    const orderIndex = dto.orderIndex ?? workout.exercises.length;

    // Найдём предыдущие веса из последней завершённой тренировки для автозаполнения
    const lastHistory = await this.prisma.workoutExercise.findFirst({
      where: {
        exerciseId: dto.exerciseId,
        workout: { userId, status: WorkoutStatus.COMPLETED },
      },
      orderBy: { createdAt: 'desc' },
      include: { sets: { where: { isCompleted: true }, orderBy: { setNumber: 'asc' } } },
    });

    const initialSets = lastHistory && lastHistory.sets.length > 0
      ? lastHistory.sets.map((s, idx) => ({
          setNumber: idx + 1,
          weight: s.weight,
          reps: s.reps,
          isCompleted: false,
        }))
      : [{ setNumber: 1, isCompleted: false }];

    return this.prisma.workoutExercise.create({
      data: {
        workoutId,
        exerciseId: dto.exerciseId,
        orderIndex,
        groupType: dto.groupType,
        groupId: dto.groupId,
        notes: dto.notes,
        sets: {
          create: initialSets,
        },
      },
      include: {
        exercise: {
          include: {
            muscles: { include: { muscleGroup: true } },
          },
        },
        sets: { orderBy: { setNumber: 'asc' } },
      },
    });
  }

  async removeExercise(workoutId: string, workoutExerciseId: string, userId: string) {
    const workoutExercise = await this.prisma.workoutExercise.findUnique({
      where: { id: workoutExerciseId },
      include: { workout: true },
    });

    if (!workoutExercise) throw new NotFoundException('Упражнение в тренировке не найдено');
    if (workoutExercise.workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    return this.prisma.workoutExercise.delete({
      where: { id: workoutExerciseId },
    });
  }

  async reorderExercises(workoutId: string, userId: string, dto: ReorderExercisesDto) {
    const workout = await this.prisma.workout.findUnique({
      where: { id: workoutId },
    });

    if (!workout) throw new NotFoundException('Тренировка не найдена');
    if (workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    const updatePromises = dto.items.map((item) =>
      this.prisma.workoutExercise.update({
        where: { id: item.workoutExerciseId },
        data: { orderIndex: item.orderIndex },
      }),
    );

    await Promise.all(updatePromises);

    return this.getActiveWorkout(userId);
  }

  async logSet(
    workoutId: string,
    workoutExerciseId: string,
    userId: string,
    dto: LogSetDto,
  ) {
    const workoutExercise = await this.prisma.workoutExercise.findUnique({
      where: { id: workoutExerciseId },
      include: { workout: true },
    });

    if (!workoutExercise) throw new NotFoundException('Упражнение в тренировке не найдено');
    if (workoutExercise.workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    const existingSet = await this.prisma.workoutSet.findFirst({
      where: {
        workoutExerciseId,
        setNumber: dto.setNumber,
      },
    });

    const isCompleted = dto.isCompleted !== undefined ? dto.isCompleted : true;
    const completedAt = isCompleted ? new Date() : null;

    let savedSet;
    if (existingSet) {
      savedSet = await this.prisma.workoutSet.update({
        where: { id: existingSet.id },
        data: {
          weight: dto.weight,
          reps: dto.reps,
          durationSeconds: dto.durationSeconds,
          distance: dto.distance,
          isCompleted,
          setType: dto.setType,
          rpe: dto.rpe,
          notes: dto.notes,
          completedAt,
        },
      });
    } else {
      savedSet = await this.prisma.workoutSet.create({
        data: {
          workoutExerciseId,
          setNumber: dto.setNumber,
          weight: dto.weight,
          reps: dto.reps,
          durationSeconds: dto.durationSeconds,
          distance: dto.distance,
          isCompleted,
          setType: dto.setType,
          rpe: dto.rpe,
          notes: dto.notes,
          completedAt,
        },
      });
    }

    return savedSet;
  }

  async deleteSet(setId: string, userId: string) {
    const set = await this.prisma.workoutSet.findUnique({
      where: { id: setId },
      include: { workoutExercise: { include: { workout: true } } },
    });

    if (!set) throw new NotFoundException('Подход не найден');
    if (set.workoutExercise.workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    return this.prisma.workoutSet.delete({ where: { id: setId } });
  }

  async finishWorkout(workoutId: string, userId: string, dto: FinishWorkoutDto) {
    const workout = await this.prisma.workout.findUnique({
      where: { id: workoutId },
      include: {
        exercises: {
          include: {
            exercise: true,
            sets: { where: { isCompleted: true } },
          },
        },
      },
    });

    if (!workout) throw new NotFoundException('Тренировка не найдена');
    if (workout.userId !== userId) throw new ForbiddenException('Нет доступа');
    if (workout.status === WorkoutStatus.COMPLETED) {
      return workout;
    }

    const finishedAt = new Date();
    const durationSeconds = Math.round(
      (finishedAt.getTime() - workout.startedAt.getTime()) / 1000,
    );

    // Рассчитываем общий тоннаж и личные рекорды
    let totalVolume = 0;
    const newRecords: any[] = [];

    for (const we of workout.exercises) {
      for (const s of we.sets) {
        if (s.weight && s.reps) {
          totalVolume += s.weight * s.reps;

          // Формула Эпли: 1RM = Weight * (1 + Reps / 30)
          const estimated1RM = Math.round((s.weight * (1 + s.reps / 30)) * 10) / 10;

          // Проверяем личный рекорд
          const existingPr = await this.prisma.personalRecord.findFirst({
            where: {
              userId,
              exerciseId: we.exerciseId,
            },
            orderBy: { estimated1RM: 'desc' },
          });

          if (!existingPr || (existingPr.estimated1RM && estimated1RM > existingPr.estimated1RM)) {
            const pr = await this.prisma.personalRecord.create({
              data: {
                userId,
                exerciseId: we.exerciseId,
                workoutId,
                maxWeight: s.weight,
                maxReps: s.reps,
                estimated1RM,
                achievedAt: finishedAt,
              },
            });
            newRecords.push({
              exerciseId: we.exerciseId,
              exerciseName: we.exercise.name,
              weight: s.weight,
              reps: s.reps,
              estimated1RM,
            });
          }
        }
      }
    }

    const updated = await this.prisma.workout.update({
      where: { id: workoutId },
      data: {
        status: WorkoutStatus.COMPLETED,
        finishedAt,
        durationSeconds,
        totalVolume,
        notes: dto.notes ?? workout.notes,
      },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            exercise: true,
            sets: true,
          },
        },
      },
    });

    return {
      workout: updated,
      summary: {
        durationSeconds,
        totalVolume,
        totalSets: workout.exercises.reduce((sum, e) => sum + e.sets.length, 0),
        newPersonalRecords: newRecords,
      },
    };
  }

  async repeatWorkout(pastWorkoutId: string, userId: string) {
    const pastWorkout = await this.prisma.workout.findUnique({
      where: { id: pastWorkoutId },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            sets: { where: { isCompleted: true }, orderBy: { setNumber: 'asc' } },
          },
        },
      },
    });

    if (!pastWorkout) throw new NotFoundException('Прошлая тренировка не найдена');
    if (pastWorkout.userId !== userId) throw new ForbiddenException('Нет доступа');

    // Начинаем новую тренировку с теми же упражнениями и весами
    return this.prisma.workout.create({
      data: {
        userId,
        name: pastWorkout.name,
        programDayId: pastWorkout.programDayId,
        status: WorkoutStatus.ACTIVE,
        exercises: {
          create: pastWorkout.exercises.map((pe) => ({
            exerciseId: pe.exerciseId,
            orderIndex: pe.orderIndex,
            groupType: pe.groupType,
            groupId: pe.groupId,
            sets: {
              create: pe.sets.map((s) => ({
                setNumber: s.setNumber,
                weight: s.weight,
                reps: s.reps,
                setType: s.setType,
                isCompleted: false,
              })),
            },
          })),
        },
      },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            exercise: {
              include: {
                muscles: { include: { muscleGroup: true } },
              },
            },
            sets: { orderBy: { setNumber: 'asc' } },
          },
        },
      },
    });
  }

  async deleteWorkout(workoutId: string, userId: string) {
    const workout = await this.prisma.workout.findUnique({
      where: { id: workoutId },
    });

    if (!workout) throw new NotFoundException('Тренировка не найдена');
    if (workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    return this.prisma.workout.delete({
      where: { id: workoutId },
    });
  }

  async cancelWorkout(workoutId: string, userId: string) {
    const workout = await this.prisma.workout.findUnique({
      where: { id: workoutId },
    });

    if (!workout) throw new NotFoundException('Тренировка не найдена');
    if (workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    return this.prisma.workout.update({
      where: { id: workoutId },
      data: { status: WorkoutStatus.CANCELLED },
    });
  }

  async getHistory(userId: string, query: QueryWorkoutHistoryDto) {
    const { page = 1, limit = 20, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      userId,
      status: WorkoutStatus.COMPLETED,
    };

    if (startDate || endDate) {
      where.startedAt = {};
      if (startDate) where.startedAt.gte = new Date(startDate);
      if (endDate) where.startedAt.lte = new Date(endDate);
    }

    const [total, workouts] = await Promise.all([
      this.prisma.workout.count({ where }),
      this.prisma.workout.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startedAt: 'desc' },
        include: {
          exercises: {
            orderBy: { orderIndex: 'asc' },
            include: {
              exercise: true,
              sets: { where: { isCompleted: true } },
            },
          },
          personalRecords: {
            include: { exercise: true },
          },
        },
      }),
    ]);

    return {
      data: workouts,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getWorkoutById(id: string, userId: string) {
    const workout = await this.prisma.workout.findUnique({
      where: { id },
      include: {
        exercises: {
          orderBy: { orderIndex: 'asc' },
          include: {
            exercise: {
              include: {
                muscles: { include: { muscleGroup: true } },
              },
            },
            sets: { orderBy: { setNumber: 'asc' } },
          },
        },
        personalRecords: {
          include: { exercise: true },
        },
      },
    });

    if (!workout) throw new NotFoundException('Тренировка не найдена');
    if (workout.userId !== userId) throw new ForbiddenException('Нет доступа');

    return workout;
  }
}
