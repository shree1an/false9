import { IsOptional, IsNumber, IsBoolean, Min, Max } from 'class-validator';

export class CreateMatchDto {
  
  userId?: number;

  @IsNumber()
  @Min(2)
  @Max(20)
  maxPlayers: number = 10;

  @IsOptional()
  @IsNumber()
  slotId?: number;

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isSquadMatch?: boolean = false;

  @IsOptional()
  @IsNumber()
  squadAId?: number;

  @IsOptional()
  @IsNumber()
  squadBId?: number;
}
