import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { WorkoutsService } from './workouts.service';
import {
  CreateWorkoutDto,
  AddExerciseDto,
  LogSetDto,
  FinishWorkoutDto,
  ReorderExercisesDto,
  QueryWorkoutHistoryDto,
} from './dto/workout.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('api/workouts')
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @Post()
  async startWorkout(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateWorkoutDto,
  ) {
    return this.workoutsService.startWorkout(userId, dto);
  }

  @Get('active')
  async getActiveWorkout(@CurrentUser('id') userId: string) {
    return this.workoutsService.getActiveWorkout(userId);
  }

  @Get('history')
  async getHistory(
    @CurrentUser('id') userId: string,
    @Query() query: QueryWorkoutHistoryDto,
  ) {
    return this.workoutsService.getHistory(userId, query);
  }

  @Get(':id')
  async getWorkoutById(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.workoutsService.getWorkoutById(id, userId);
  }

  @Post(':id/exercises')
  async addExercise(
    @Param('id') workoutId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AddExerciseDto,
  ) {
    return this.workoutsService.addExercise(workoutId, userId, dto);
  }

  @Delete(':workoutId/exercises/:workoutExerciseId')
  async removeExercise(
    @Param('workoutId') workoutId: string,
    @Param('workoutExerciseId') workoutExerciseId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.workoutsService.removeExercise(
      workoutId,
      workoutExerciseId,
      userId,
    );
  }

  @Patch(':id/reorder-exercises')
  async reorderExercises(
    @Param('id') workoutId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: ReorderExercisesDto,
  ) {
    return this.workoutsService.reorderExercises(workoutId, userId, dto);
  }

  @Post(':workoutId/exercises/:workoutExerciseId/sets')
  async logSet(
    @Param('workoutId') workoutId: string,
    @Param('workoutExerciseId') workoutExerciseId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: LogSetDto,
  ) {
    return this.workoutsService.logSet(
      workoutId,
      workoutExerciseId,
      userId,
      dto,
    );
  }

  @Delete('sets/:setId')
  async deleteSet(
    @Param('setId') setId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.workoutsService.deleteSet(setId, userId);
  }

  @Post(':id/finish')
  async finishWorkout(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: FinishWorkoutDto,
  ) {
    return this.workoutsService.finishWorkout(id, userId, dto);
  }

  @Post(':id/repeat')
  async repeatWorkout(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.workoutsService.repeatWorkout(id, userId);
  }

  @Delete(':id')
  async deleteWorkout(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.workoutsService.deleteWorkout(id, userId);
  }

  @Patch(':id/cancel')
  async cancelWorkout(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.workoutsService.cancelWorkout(id, userId);
  }
}
