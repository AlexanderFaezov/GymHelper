import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { GroupType, SetType } from '@prisma/client';

export class CreateWorkoutDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  programDayId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class AddExerciseDto {
  @IsString()
  @IsNotEmpty()
  exerciseId!: string;

  @IsOptional()
  @IsNumber()
  orderIndex?: number;

  @IsOptional()
  @IsEnum(GroupType)
  groupType?: GroupType;

  @IsOptional()
  @IsString()
  groupId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class ReorderExerciseItemDto {
  @IsString()
  workoutExerciseId!: string;

  @IsNumber()
  orderIndex!: number;
}

export class ReorderExercisesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReorderExerciseItemDto)
  items!: ReorderExerciseItemDto[];
}

export class LogSetDto {
  @IsNumber()
  @Min(1)
  setNumber!: number;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsNumber()
  reps?: number;

  @IsOptional()
  @IsNumber()
  durationSeconds?: number;

  @IsOptional()
  @IsNumber()
  distance?: number;

  @IsOptional()
  isCompleted?: boolean;

  @IsOptional()
  @IsEnum(SetType)
  setType?: SetType;

  @IsOptional()
  @IsNumber()
  rpe?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class FinishWorkoutDto {
  @IsOptional()
  @IsString()
  notes?: string;
}

export class QueryWorkoutHistoryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit: number = 20;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}
