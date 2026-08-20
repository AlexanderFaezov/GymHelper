import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ExerciseDifficulty,
  FitnessGoal,
  ProgramType,
} from '@prisma/client';
import { CreateProgramDayDto } from './create-program.dto';

export class UpdateProgramDto {
  @IsOptional()
  @IsString()
  name?: string;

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
  daysPerWeek?: number;

  @IsOptional()
  @IsNumber()
  durationWeeks?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProgramDayDto)
  days?: CreateProgramDayDto[];
}
