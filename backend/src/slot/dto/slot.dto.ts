// src/arena/dto/create-slot.dto.ts
import { IsNotEmpty, IsNumber, IsDateString } from 'class-validator';

export class SlotDto {
  @IsNumber()
  courtId!: number;

  @IsDateString()
  @IsNotEmpty()
  startTime!: string;

  @IsDateString()
  @IsNotEmpty()
  endTime!: string;

  @IsNumber()
  @IsNotEmpty()
  price?: number;
}