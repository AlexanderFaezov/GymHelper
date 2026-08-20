import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { OnboardingDto } from './dto/onboarding.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        role: true,
        gender: true,
        birthDate: true,
        fitnessLevel: true,
        fitnessGoal: true,
        trainingLocation: true,
        currentWeight: true,
        height: true,
        inviteCode: true,
        createdAt: true,
        _count: {
          select: {
            workouts: { where: { status: 'COMPLETED' } },
            personalRecords: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        displayName: dto.displayName,
        avatarUrl: dto.avatarUrl,
        gender: dto.gender,
        fitnessLevel: dto.fitnessLevel,
        fitnessGoal: dto.fitnessGoal,
        trainingLocation: dto.trainingLocation,
        currentWeight: dto.currentWeight,
        height: dto.height,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        fitnessLevel: true,
        fitnessGoal: true,
        trainingLocation: true,
        currentWeight: true,
        height: true,
      },
    });

    // Если указан вес, также сохраним запись в историю замеров
    if (dto.currentWeight) {
      await this.prisma.bodyMetric.create({
        data: {
          userId,
          weight: dto.currentWeight,
        },
      });
    }

    return updated;
  }

  async completeOnboarding(userId: string, dto: OnboardingDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        fitnessGoal: dto.fitnessGoal,
        fitnessLevel: dto.fitnessLevel,
        trainingLocation: dto.trainingLocation,
        gender: dto.gender,
        currentWeight: dto.currentWeight,
        height: dto.height,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        fitnessGoal: true,
        fitnessLevel: true,
        trainingLocation: true,
      },
    });
  }

  async getUserStats(userId: string) {
    const [completedWorkouts, totalPrs, workoutsThisMonth] = await Promise.all([
      this.prisma.workout.count({
        where: { userId, status: 'COMPLETED' },
      }),
      this.prisma.personalRecord.count({
        where: { userId },
      }),
      this.prisma.workout.findMany({
        where: {
          userId,
          status: 'COMPLETED',
          startedAt: {
            gte: new Date(new Date().setDate(1)), // с 1-го числа текущего месяца
          },
        },
        select: {
          totalVolume: true,
          durationSeconds: true,
        },
      }),
    ]);

    const totalVolumeThisMonth = workoutsThisMonth.reduce(
      (sum, w) => sum + (w.totalVolume || 0),
      0,
    );

    return {
      completedWorkoutsCount: completedWorkouts,
      personalRecordsCount: totalPrs,
      workoutsThisMonthCount: workoutsThisMonth.length,
      totalVolumeThisMonth,
    };
  }
}
