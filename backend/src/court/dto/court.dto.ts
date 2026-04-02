import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CourtDto {
  @IsString()
  @IsNotEmpty()
  courtName!: string;

  @IsString()
  @IsOptional()
  courtType?: string;

  @IsNumber()
  arenaId!: number;
}