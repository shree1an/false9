import { IsNotEmpty, IsOptional, IsString, IsNumber } from "class-validator";


export class RegisterArenaDto {
  @IsString()
  @IsNotEmpty()
  arenaName!: string;

  @IsString()
  @IsNotEmpty()
  location!: string;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  arenaPhone!: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  description?: string;
}