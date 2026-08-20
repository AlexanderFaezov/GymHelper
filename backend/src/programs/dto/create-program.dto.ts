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
import {
  DayOfWeek,
  ExerciseDifficulty,
  FitnessGoal,
  GroupType,
  ProgramType,
} from '@prisma/client';

export class CreateProgramExerciseDto {
  @IsString()
  @IsNotEmpty()
  exerciseId!: string;

  @IsOptional()
  @IsNumber()
  orderIndex?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  targetSets: number = 3;

  @IsOptional()
  @IsString()
  targetReps: string = '8-12';

  @IsOptional()
  @IsNumber()
  targetWeight?: number;

  @IsOptional()
  @IsNumber()
  restSeconds: number = 90;

  @IsOptional()
  @IsEnum(GroupType)
  groupType?: GroupType;

  @IsOptional()
  @IsString()
  groupId?: string;
}

export class CreateProgramDayDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNumber()
  dayNumber!: number;

  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProgramExerciseDto)
  exercises: CreateProgramExerciseDto[] = [];
}

export class CreateProgramDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(ProgramType)
  programType?: ProgramType;

  @IsOptional()
  @IsEnum(ExerciseDifficulty)
  difficulty?: ExerciseDifficulty;

  @IsOptional()
  @IsEnum(FitnessGoal)
  goal?: FitnessGoal;

  @IsOptional()
  @IsNumber()
  @Min(1)
  daysPerWeek: number = 3;

  @IsOptional()
  @IsNumber()
  durationWeeks?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProgramDayDto)
  days: CreateProgramDayDto[] = [];
}
