import { IsOptional, IsString, IsArray, IsEnum } from 'class-validator';
import { Position } from '../../../generated/prisma/enums.js';

export class UserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  userName?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(Position, { each: true })
  position?: Position[];

  @IsOptional()
  @IsArray()
  skillTags?: string[];

  @IsOptional()
  @IsString()
  profileImage?: string;
}