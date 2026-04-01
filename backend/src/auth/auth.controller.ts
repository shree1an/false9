import {
    Controller,
    Post,
    Body,
    UseGuards,
    Request,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { RegisterArenaDto } from './dto/arena.dto.js';

import { JwtAuthGuard } from './jwt.auth-guard.js';
import { RolesGuard } from './roles.guard.js';
import { Roles } from './roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    // Register normal user
    @Post('register')
    async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto, Role.PLAYER);
    }

    @Post('register/arena-owner')
    async registerArenaOwner(@Body() dto: RegisterDto) {
    return this.authService.register(dto, Role.ARENA_OWNER);
    
    }

    // Login
    @Post('login')
    async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
    }

    // Register Arena
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ARENA_OWNER)
    @Post('register/arena')
    async registerArena(
    @Request() req,
    @Body() dto: RegisterArenaDto,
    ) {
    return this.authService.registerArena(
        req.user.userId,
        dto,
    );
    }
}