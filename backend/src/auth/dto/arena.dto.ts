import { IsNotEmpty, IsOptional, IsString, IsArray } from "class-validator";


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
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];
}