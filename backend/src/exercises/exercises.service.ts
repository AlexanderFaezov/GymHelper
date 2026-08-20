import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { QueryExerciseDto } from './dto/query-exercise.dto';

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryExerciseDto, currentUserId?: string) {
    const { search, muscleGroup, equipment, difficulty, exerciseType, page = 1, limit = 50 } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { isSystem: true },
        ...(currentUserId ? [{ createdByUserId: currentUserId }] : []),
      ],
    };

    if (search && search.trim() !== '') {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { name: { contains: search.trim() } },
            { description: { contains: search.trim() } },
          ],
        },
      ];
    }

    if (equipment) {
      where.equipment = equipment;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (exerciseType) {
      where.exerciseType = exerciseType;
    }

    if (muscleGroup) {
      where.muscles = {
        some: {
          muscleGroup: {
            OR: [
              { slug: muscleGroup.toLowerCase() },
              { name: { contains: muscleGroup } },
              { id: muscleGroup },
            ],
          },
        },
      };
    }

    const [total, exercises] = await Promise.all([
      this.prisma.exercise.count({ where }),
      this.prisma.exercise.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          muscles: {
            include: {
              muscleGroup: true,
            },
          },
        },
      }),
    ]);

    return {
      data: exercises,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId?: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id },
      include: {
        muscles: {
          include: {
            muscleGroup: true,
          },
        },
      },
    });

    if (!exercise) {
      throw new NotFoundException('Упражнение не найдено');
    }

    // Если есть пользователь, получим его личный рекорд по этому упражнению
    let personalRecord = null;
    if (userId) {
      personalRecord = await this.prisma.personalRecord.findFirst({
        where: {
          exerciseId: id,
          userId,
        },
        orderBy: {
          achievedAt: 'desc',
        },
      });
    }

    return {
      ...exercise,
      personalRecord,
    };
  }

  async create(dto: CreateExerciseDto, userId: string, isSystem = false) {
    const { muscles, ...exerciseData } = dto;

    return this.prisma.exercise.create({
      data: {
        ...exerciseData,
        isSystem,
        createdByUserId: isSystem ? null : userId,
        muscles: muscles && muscles.length > 0
          ? {
              create: muscles.map((m) => ({
                muscleGroupId: m.muscleGroupId,
                role: m.role,
              })),
            }
          : undefined,
      },
      include: {
        muscles: {
          include: {
            muscleGroup: true,
          },
        },
      },
    });
  }

  async update(id: string, dto: UpdateExerciseDto, userId: string, isAdmin = false) {
    const exercise = await this.prisma.exercise.findUnique({ where: { id } });

    if (!exercise) {
      throw new NotFoundException('Упражнение не найдено');
    }

    if (!isAdmin && exercise.createdByUserId !== userId) {
      throw new ForbiddenException('У вас нет прав на редактирование этого упражнения');
    }

    const { muscles, ...exerciseData } = dto;

    // Если обновляются мышцы, перезаписываем связи
    if (muscles) {
      await this.prisma.exerciseMuscle.deleteMany({
        where: { exerciseId: id },
      });
    }

    return this.prisma.exercise.update({
      where: { id },
      data: {
        ...exerciseData,
        muscles: muscles
          ? {
              create: muscles.map((m) => ({
                muscleGroupId: m.muscleGroupId,
                role: m.role,
              })),
            }
          : undefined,
      },
      include: {
        muscles: {
          include: {
            muscleGroup: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, isAdmin = false) {
    const exercise = await this.prisma.exercise.findUnique({ where: { id } });

    if (!exercise) {
      throw new NotFoundException('Упражнение не найдено');
    }

    if (!isAdmin && exercise.createdByUserId !== userId) {
      throw new ForbiddenException('У вас нет прав на удаление этого упражнения');
    }

    return this.prisma.exercise.delete({
      where: { id },
    });
  }

  async getMuscleGroups() {
    return this.prisma.muscleGroup.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async getExerciseHistory(exerciseId: string, userId: string) {
    return this.prisma.workoutExercise.findMany({
      where: {
        exerciseId,
        workout: {
          userId,
          status: 'COMPLETED',
        },
      },
      orderBy: {
        workout: {
          startedAt: 'desc',
        },
      },
      take: 10,
      include: {
        workout: {
          select: {
            id: true,
            name: true,
            startedAt: true,
            finishedAt: true,
          },
        },
        sets: {
          where: { isCompleted: true },
          orderBy: { setNumber: 'asc' },
        },
      },
    });
  }

  async getLastValues(exerciseId: string, userId: string) {
    const lastWorkoutExercise = await this.prisma.workoutExercise.findFirst({
      where: {
        exerciseId,
        workout: {
          userId,
          status: 'COMPLETED',
        },
      },
      orderBy: {
        workout: {
          startedAt: 'desc',
        },
      },
      include: {
        sets: {
          where: { isCompleted: true },
          orderBy: { setNumber: 'asc' },
        },
      },
    });

    if (!lastWorkoutExercise || lastWorkoutExercise.sets.length === 0) {
      return { sets: [] };
    }

    return {
      lastWorkoutDate: lastWorkoutExercise.createdAt,
      sets: lastWorkoutExercise.sets.map((s) => ({
        setNumber: s.setNumber,
        weight: s.weight,
        reps: s.reps,
        setType: s.setType,
      })),
    };
  }
}
