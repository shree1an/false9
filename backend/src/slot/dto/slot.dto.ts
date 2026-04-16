import { IsInt, IsString, IsOptional, IsNumber, Min, Max, Matches } from 'class-validator';

export class SlotDto {
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'startTime must be in HH:MM format' })
  startTime!: string;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'endTime must be in HH:MM format' })
  endTime!: string;

  @IsOptional()
  @IsNumber()
  price?: number;
}