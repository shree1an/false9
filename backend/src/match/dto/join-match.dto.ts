import { IsNumber, IsEnum, Min, Max } from 'class-validator';
import { Team } from '../../../generated/prisma/enums.js';

export class JoinMatchDto {
  @IsEnum(Team)
  team!: Team;

  @IsNumber()
  @Min(0)
  @Max(4)
  position!: number;
}
