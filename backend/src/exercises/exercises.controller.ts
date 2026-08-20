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
import { ExercisesService } from './exercises.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { QueryExerciseDto } from './dto/query-exercise.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('api/exercises')
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Public()
  @Get('muscles')
  async getMuscleGroups() {
    return this.exercisesService.getMuscleGroups();
  }

  @Public()
  @Get()
  async findAll(
    @Query() query: QueryExerciseDto,
    @CurrentUser('id') userId?: string,
  ) {
    return this.exercisesService.findAll(query, userId);
  }

  @Get(':id/history')
  async getHistory(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.exercisesService.getExerciseHistory(id, userId);
  }

  @Get(':id/last')
  async getLastValues(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.exercisesService.getLastValues(id, userId);
  }

  @Public()
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.exercisesService.findOne(id, userId);
  }

  @Post()
  async create(
    @Body() dto: CreateExerciseDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    const isSystem = role === 'ADMIN';
    return this.exercisesService.create(dto, userId, isSystem);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateExerciseDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    const isAdmin = role === 'ADMIN';
    return this.exercisesService.update(id, dto, userId, isAdmin);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    const isAdmin = role === 'ADMIN';
    return this.exercisesService.remove(id, userId, isAdmin);
  }
}
