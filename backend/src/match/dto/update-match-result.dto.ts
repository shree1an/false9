import { IsNumber, IsEnum, Min } from 'class-validator';
import { Team } from '../../../generated/prisma/enums.js';

export class UpdateMatchResultDto {
  @IsEnum(Team)
  winnerTeam!: Team;

  @IsNumber()
  @Min(0)
  scoreAlpha!: number;

  @IsNumber()
  @Min(0)
  scoreBravo!: number;
}
