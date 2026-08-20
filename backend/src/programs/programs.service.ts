import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';

@Injectable()
export class ProgramsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId?: string) {
    return this.prisma.program.findMany({
      where: {
        OR: [
          { isSystem: true },
          ...(userId ? [{ createdByUserId: userId }] : []),
        ],
      },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            _count: { select: { exercises: true } },
          },
        },
        _count: { select: { userPrograms: true } },
      },
      orderBy: [
        { isSystem: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  async findOne(id: string, userId?: string) {
    const program = await this.prisma.program.findUnique({
      where: { id },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            exercises: {
              orderBy: { orderIndex: 'asc' },
              include: {
                exercise: {
                  include: {
                    muscles: { include: { muscleGroup: true } },
                  },
                },
              },
            },
          },
        },
        userPrograms: userId ? {
          where: { userId, isActive: true },
        } : undefined,
      },
    });

    if (!program) throw new NotFoundException('Программа не найдена');
    if (!program.isSystem && program.createdByUserId !== userId) {
      throw new ForbiddenException('Нет доступа к этой программе');
    }

    return {
      ...program,
      isCurrentlyActive: Array.isArray(program.userPrograms) && program.userPrograms.length > 0,
    };
  }

  async create(dto: CreateProgramDto, userId: string, isSystem = false) {
    const { days, ...programData } = dto;

    return this.prisma.program.create({
      data: {
        ...programData,
        isSystem,
        createdByUserId: isSystem ? null : userId,
        days: {
          create: days.map((d) => ({
            name: d.name,
            dayNumber: d.dayNumber,
            dayOfWeek: d.dayOfWeek,
            exercises: {
              create: d.exercises.map((e, idx) => ({
                exerciseId: e.exerciseId,
                orderIndex: e.orderIndex ?? idx,
                targetSets: e.targetSets,
                targetReps: e.targetReps,
                targetWeight: e.targetWeight,
                restSeconds: e.restSeconds,
                groupType: e.groupType,
                groupId: e.groupId,
              })),
            },
          })),
        },
      },
      include: {
        days: {
          include: {
            exercises: {
              include: { exercise: true },
            },
          },
        },
      },
    });
  }

  async update(id: string, dto: UpdateProgramDto, userId: string, isAdmin = false) {
    const program = await this.prisma.program.findUnique({ where: { id } });

    if (!program) throw new NotFoundException('Программа не найдена');
    if (!isAdmin && program.createdByUserId !== userId) {
      throw new ForbiddenException('Нет прав на редактирование');
    }

    const { days, ...programData } = dto;

    if (days) {
      // Удаляем старые дни и упражнения, если передана новая структура
      await this.prisma.programDay.deleteMany({ where: { programId: id } });
    }

    return this.prisma.program.update({
      where: { id },
      data: {
        ...programData,
        days: days
          ? {
              create: days.map((d) => ({
                name: d.name,
                dayNumber: d.dayNumber,
                dayOfWeek: d.dayOfWeek,
                exercises: {
                  create: d.exercises.map((e, idx) => ({
                    exerciseId: e.exerciseId,
                    orderIndex: e.orderIndex ?? idx,
                    targetSets: e.targetSets,
                    targetReps: e.targetReps,
                    targetWeight: e.targetWeight,
                    restSeconds: e.restSeconds,
                    groupType: e.groupType,
                    groupId: e.groupId,
                  })),
                },
              })),
            }
          : undefined,
      },
      include: {
        days: {
          include: {
            exercises: {
              include: { exercise: true },
            },
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, isAdmin = false) {
    const program = await this.prisma.program.findUnique({ where: { id } });

    if (!program) throw new NotFoundException('Программа не найдена');
    if (!isAdmin && program.createdByUserId !== userId) {
      throw new ForbiddenException('Нет прав на удаление');
    }

    return this.prisma.program.delete({ where: { id } });
  }

  async activateProgram(programId: string, userId: string) {
    const program = await this.prisma.program.findUnique({ where: { id: programId } });
    if (!program) throw new NotFoundException('Программа не найдена');

    // Деактивируем все предыдущие активные программы пользователя
    await this.prisma.userProgram.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false, finishedAt: new Date() },
    });

    // Создаём / активируем новую запись
    return this.prisma.userProgram.create({
      data: {
        userId,
        programId,
        isActive: true,
        currentWeek: 1,
      },
      include: {
        program: {
          include: {
            days: {
              orderBy: { dayNumber: 'asc' },
              include: {
                exercises: {
                  include: { exercise: true },
                },
              },
            },
          },
        },
      },
    });
  }

  async getActiveProgram(userId: string) {
    const active = await this.prisma.userProgram.findFirst({
      where: { userId, isActive: true },
      include: {
        program: {
          include: {
            days: {
              orderBy: { dayNumber: 'asc' },
              include: {
                exercises: {
                  orderBy: { orderIndex: 'asc' },
                  include: {
                    exercise: {
                      include: {
                        muscles: { include: { muscleGroup: true } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    return active || null;
  }

  async getCalendar(userId: string) {
    const activeProgram = await this.getActiveProgram(userId);

    // Получим выполненные тренировки за последние 30 дней
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const completedWorkouts = await this.prisma.workout.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        startedAt: { gte: thirtyDaysAgo },
      },
      select: {
        id: true,
        name: true,
        startedAt: true,
        durationSeconds: true,
        totalVolume: true,
        programDayId: true,
      },
    });

    return {
      activeProgram: activeProgram?.program || null,
      currentWeek: activeProgram?.currentWeek || 1,
      completedWorkouts,
    };
  }
}
