import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { CreateBodyMetricDto } from './dto/body-metric.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('api/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  async getSummary(@CurrentUser('id') userId: string) {
    return this.analyticsService.getDashboardSummary(userId);
  }

  @Get('body-weight')
  async getBodyWeight(@CurrentUser('id') userId: string) {
    return this.analyticsService.getBodyWeightHistory(userId);
  }

  @Get('volume')
  async getVolume(
    @CurrentUser('id') userId: string,
    @Query('period') period?: 'week' | 'month' | 'year',
  ) {
    return this.analyticsService.getVolumeHistory(userId, period || 'month');
  }

  @Get('strength/:exerciseId')
  async getStrength(
    @Param('exerciseId') exerciseId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.analyticsService.getStrengthProgression(userId, exerciseId);
  }

  @Get('frequency')
  async getFrequency(@CurrentUser('id') userId: string) {
    return this.analyticsService.getFrequencyAndStreak(userId);
  }

  @Get('muscle-distribution')
  async getMuscleDistribution(@CurrentUser('id') userId: string) {
    return this.analyticsService.getMuscleDistribution(userId);
  }

  @Get('personal-records')
  async getPersonalRecords(@CurrentUser('id') userId: string) {
    return this.analyticsService.getPersonalRecords(userId);
  }

  @Post('body-metrics')
  async createBodyMetric(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateBodyMetricDto,
  ) {
    return this.analyticsService.createBodyMetric(userId, dto);
  }

  @Get('body-metrics')
  async getBodyMetrics(@CurrentUser('id') userId: string) {
    return this.analyticsService.getBodyMetrics(userId);
  }
}
