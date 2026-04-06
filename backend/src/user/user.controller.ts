import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UserService } from './user.service.js';
import { UserDto } from './dto/user.dto.js';
import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  // GET /user/me
  @Get('me')
  async getMe(@Req() req: any) {
    return this.userService.getMe(req.user.userId);
  }

  // PATCH /user/me
  @Patch('me')
  async updateMe(@Req() req: any, @Body() dto: UserDto) {
    return this.userService.updateMe(req.user.userId, dto);
  }


}