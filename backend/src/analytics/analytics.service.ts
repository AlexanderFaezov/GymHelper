import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBodyMetricDto } from './dto/body-metric.dto';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getBodyWeightHistory(userId: string) {
    const metrics = await this.prisma.bodyMetric.findMany({
      where: {
        userId,
        weight: { not: null },
      },
      orderBy: { date: 'asc' },
      select: {
        id: true,
        date: true,
        weight: true,
        bodyFatPercent: true,
      },
    });

    return metrics;
  }

  async getVolumeHistory(userId: string, period: 'week' | 'month' | 'year' = 'month') {
    const now = new Date();
    const startDate = new Date();

    if (period === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    }

    const workouts = await this.prisma.workout.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        startedAt: { gte: startDate },
      },
      orderBy: { startedAt: 'asc' },
      select: {
        id: true,
        name: true,
        startedAt: true,
        durationSeconds: true,
        totalVolume: true,
        _count: { select: { exercises: true } },
      },
    });

    const totalVolume = workouts.reduce((sum, w) => sum + (w.totalVolume || 0), 0);
    const averageVolume = workouts.length > 0 ? Math.round(totalVolume / workouts.length) : 0;

    return {
      period,
      totalVolume,
      averageVolume,
      workoutCount: workouts.length,
      workouts: workouts.map((w) => ({
        id: w.id,
        name: w.name,
        date: w.startedAt,
        volume: w.totalVolume || 0,
        durationMinutes: w.durationSeconds ? Math.round(w.durationSeconds / 60) : 0,
        exerciseCount: w._count.exercises,
      })),
    };
  }

  async getStrengthProgression(userId: string, exerciseId: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id: exerciseId },
      include: {
        muscles: { include: { muscleGroup: true } },
      },
    });

    if (!exercise) throw new NotFoundException('Упражнение не найдено');

    // Найдём все завершённые тренировки с этим упражнением
    const workoutExercises = await this.prisma.workoutExercise.findMany({
      where: {
        exerciseId,
        workout: {
          userId,
          status: 'COMPLETED',
        },
      },
      orderBy: { createdAt: 'asc' },
      include: {
        workout: { select: { startedAt: true } },
        sets: { where: { isCompleted: true }, orderBy: { setNumber: 'asc' } },
      },
    });

    const history = workoutExercises
      .map((we) => {
        let maxWeight = 0;
        let max1RM = 0;
        let totalVolume = 0;

        for (const s of we.sets) {
          if (s.weight && s.reps) {
            totalVolume += s.weight * s.reps;
            if (s.weight > maxWeight) maxWeight = s.weight;
            const oneRM = Math.round((s.weight * (1 + s.reps / 30)) * 10) / 10;
            if (oneRM > max1RM) max1RM = oneRM;
          }
        }

        return {
          workoutExerciseId: we.id,
          date: we.workout.startedAt,
          maxWeight,
          estimated1RM: max1RM,
          volume: totalVolume,
          setsCount: we.sets.length,
          sets: we.sets.map((s) => ({
            setNumber: s.setNumber,
            weight: s.weight,
            reps: s.reps,
          })),
        };
      })
      .filter((h) => h.setsCount > 0);

    const personalRecord = await this.prisma.personalRecord.findFirst({
      where: { userId, exerciseId },
      orderBy: { estimated1RM: 'desc' },
    });

    return {
      exercise: {
        id: exercise.id,
        name: exercise.name,
        equipment: exercise.equipment,
        muscles: exercise.muscles.map((m) => m.muscleGroup.name),
      },
      personalRecord: personalRecord
        ? {
            maxWeight: personalRecord.maxWeight,
            maxReps: personalRecord.maxReps,
            estimated1RM: personalRecord.estimated1RM,
            achievedAt: personalRecord.achievedAt,
          }
        : null,
      history,
    };
  }

  async getFrequencyAndStreak(userId: string) {
    const workouts = await this.prisma.workout.findMany({
      where: {
        userId,
        status: 'COMPLETED',
      },
      orderBy: { startedAt: 'desc' },
      select: { startedAt: true },
    });

    if (workouts.length === 0) {
      return {
        currentStreakDays: 0,
        totalWorkouts: 0,
        workoutsThisWeek: 0,
        workoutsThisMonth: 0,
      };
    }

    const now = new Date();
    const startOfWeek = new Date();
    startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // Понедельник
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const workoutsThisWeek = workouts.filter((w) => w.startedAt >= startOfWeek).length;
    const workoutsThisMonth = workouts.filter((w) => w.startedAt >= startOfMonth).length;

    // Рассчитываем стрик (серию дней)
    const uniqueDates = Array.from(
      new Set(
        workouts.map((w) => {
          const d = new Date(w.startedAt);
          return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
        }),
      ),
    ).map((ds) => new Date(ds));

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);

    // Проверяем тренировался ли сегодня или вчера
    const hasToday = uniqueDates.some(
      (d) => d.toDateString() === today.toDateString(),
    );

    if (!hasToday) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const exists = uniqueDates.some(
        (d) => d.toDateString() === checkDate.toDateString(),
      );
      if (exists) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      currentStreakDays: streak,
      totalWorkouts: workouts.length,
      workoutsThisWeek,
      workoutsThisMonth,
    };
  }

  async getMuscleDistribution(userId: string) {
    const workouts = await this.prisma.workout.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        startedAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // последние 30 дней
        },
      },
      include: {
        exercises: {
          include: {
            exercise: {
              include: {
                muscles: { include: { muscleGroup: true } },
              },
            },
            sets: { where: { isCompleted: true } },
          },
        },
      },
    });

    const muscleStats = new Map<string, { name: string; setsCount: number; volume: number }>();

    for (const w of workouts) {
      for (const we of w.exercises) {
        const setsCount = we.sets.length;
        const exerciseVolume = we.sets.reduce((sum, s) => sum + (s.weight || 0) * (s.reps || 0), 0);

        for (const m of we.exercise.muscles) {
          const key = m.muscleGroup.slug;
          const current = muscleStats.get(key) || {
            name: m.muscleGroup.name,
            setsCount: 0,
            volume: 0,
          };

          const factor = m.role === 'PRIMARY' ? 1.0 : 0.5;
          current.setsCount += Math.round(setsCount * factor);
          current.volume += Math.round(exerciseVolume * factor);
          muscleStats.set(key, current);
        }
      }
    }

    return Array.from(muscleStats.entries()).map(([slug, data]) => ({
      slug,
      name: data.name,
      setsCount: data.setsCount,
      volume: data.volume,
    }));
  }

  async getPersonalRecords(userId: string) {
    return this.prisma.personalRecord.findMany({
      where: { userId },
      orderBy: { achievedAt: 'desc' },
      include: {
        exercise: {
          include: {
            muscles: { include: { muscleGroup: true } },
          },
        },
        workout: {
          select: { name: true, startedAt: true },
        },
      },
    });
  }

  async createBodyMetric(userId: string, dto: CreateBodyMetricDto) {
    const metric = await this.prisma.bodyMetric.create({
      data: {
        userId,
        date: dto.date ? new Date(dto.date) : new Date(),
        weight: dto.weight,
        bodyFatPercent: dto.bodyFatPercent,
        chest: dto.chest,
        waist: dto.waist,
        hips: dto.hips,
        bicepsLeft: dto.bicepsLeft,
        bicepsRight: dto.bicepsRight,
        thighLeft: dto.thighLeft,
        thighRight: dto.thighRight,
        notes: dto.notes,
      },
    });

    if (dto.weight) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { currentWeight: dto.weight },
      });
    }

    return metric;
  }

  async getBodyMetrics(userId: string) {
    return this.prisma.bodyMetric.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  }

  async getDashboardSummary(userId: string) {
    const [frequency, weightHistory, volumeHistory, prs, muscleDistribution] =
      await Promise.all([
        this.getFrequencyAndStreak(userId),
        this.getBodyWeightHistory(userId),
        this.getVolumeHistory(userId, 'month'),
        this.getPersonalRecords(userId),
        this.getMuscleDistribution(userId),
      ]);

    const latestWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : null;

    return {
      streak: frequency.currentStreakDays,
      totalWorkouts: frequency.totalWorkouts,
      workoutsThisWeek: frequency.workoutsThisWeek,
      workoutsThisMonth: frequency.workoutsThisMonth,
      totalVolumeThisMonth: volumeHistory.totalVolume,
      currentWeight: latestWeight,
      personalRecordsCount: prs.length,
      topPersonalRecords: prs.slice(0, 5),
      muscleDistribution,
    };
  }
}
