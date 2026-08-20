import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { FitnessGoal, FitnessLevel, Gender } from '@prisma/client';

export class OnboardingDto {
  @IsEnum(FitnessGoal)
  fitnessGoal!: FitnessGoal;

  @IsEnum(FitnessLevel)
  fitnessLevel!: FitnessLevel;

  @IsString()
  trainingLocation!: string;

  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @IsOptional()
  @IsNumber()
  currentWeight?: number;

  @IsOptional()
  @IsNumber()
  height?: number;
}
