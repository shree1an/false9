import { IsEmail, IsNotEmpty, MinLength, IsOptional, IsEnum } from "class-validator";
import { Role } from "../../../generated/prisma/enums.js";

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @MinLength(6)
  password!: string;

  @IsNotEmpty()
  userName!: string;

  @IsNotEmpty()
  firstName!: string;

  @IsNotEmpty()
  lastName!: string;

  @MinLength(10)
  phone!: string;

  @IsEnum(Role)
  role!: Role; 
}
