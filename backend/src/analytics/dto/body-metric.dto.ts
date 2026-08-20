import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateBodyMetricDto {
  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsNumber()
  @Min(20)
  weight?: number;

  @IsOptional()
  @IsNumber()
  bodyFatPercent?: number;

  @IsOptional()
  @IsNumber()
  chest?: number;

  @IsOptional()
  @IsNumber()
  waist?: number;

  @IsOptional()
  @IsNumber()
  hips?: number;

  @IsOptional()
  @IsNumber()
  bicepsLeft?: number;

  @IsOptional()
  @IsNumber()
  bicepsRight?: number;

  @IsOptional()
  @IsNumber()
  thighLeft?: number;

  @IsOptional()
  @IsNumber()
  thighRight?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
