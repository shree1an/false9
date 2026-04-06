import { IsString, IsOptional, MaxLength } from 'class-validator';

export class SquadDto {

  @IsString()
  @MaxLength(30)
  squadName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  squadDescription?: string;

  @IsOptional()
  @IsString()
  squadLogo!: string;

  @IsOptional()
  @IsString()
  location!: string;


}