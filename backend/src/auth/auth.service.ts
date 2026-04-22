import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js'
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto.js'
import { LoginDto } from './dto/login.dto.js'
import { RegisterArenaDto } from './dto/arena.dto.js';
import { UserService } from '../user/user.service.js';
import { Role } from '../../generated/prisma/enums.js';
import { NotificationService } from '../notification/notification.service.js';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
    private notificationService: NotificationService,
  ) {}

  private async validateRegistration(dto: RegisterDto) {
    const emailExists = await this.userService.getUserByEmail(dto.email);
    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const usernameExists = await this.userService.getUserByUsername(dto.userName);
    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }
  }

  // VALIDATE USER LOGIN
  private async validateLogin(dto: LoginDto) {
    const user = await this.userService.getUserByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  // RGISTER
  async register(dto: RegisterDto, role: Role) {
    await this.validateRegistration(dto);

    if (!dto.password) {
      throw new ConflictException('Password is required');
    }

    const hash = await bcrypt.hash(dto.password, 10);

    const user = await prisma.user.create({
      data: {
        email: dto.email,
        passwordHash: hash,
        userName: dto.userName,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: role,
      },
    });

    const token = this.jwtService.sign({
      userId: user.userId,
      role: user.role,
    });

    return {
      message: 'Registered successfully',
      access_token: token,
      token_type: 'Bearer',
      user: {
        id: user.userId,
        email: user.email,
        role: user.role,
      },
    };
  }

  // LOGIN
  async login(dto: LoginDto) {
    const user = await this.validateLogin(dto);

    const token = this.jwtService.sign({
      userId: user.userId,
      role: user.role,
    });

    return {
      access_token: token,
      token_type: 'Bearer',
      user: {
        id: user.userId,
        email: user.email,
        role: user.role,
        arenaId: user.arenaId ?? null,
      },
    };
  }

  // REGISTER ARENA
  async registerArena(ownerId: number, dto: RegisterArenaDto) {
    const owner = await prisma.user.findUnique({
      where: { userId: ownerId },
      select: {
        userId: true,
        role: true,
        arenaId: true,
      },
    });

    if (!owner) {
      throw new UnauthorizedException('User not found');
    }

    if (owner.role !== 'ARENA_OWNER') {
      throw new ForbiddenException('Only arena owners can register arenas');
    }

    if (owner.arenaId) {
      throw new ConflictException('Arena already registered for this owner');
    }

    const arena = await prisma.arena.create({
      data: {
        arenaName: dto.arenaName,
        location: dto.location,
        address: dto.address,
        description: dto.description,
        arenaPhone: dto.arenaPhone != null ? String(dto.arenaPhone) : null,
        amenities: dto.amenities ?? [],
      },
    });

    await prisma.user.update({
      where: { userId: ownerId },
      data: { arenaId: arena.arenaId },
    });

    const admins = await prisma.user.findMany({
      where: { role: Role.ADMIN },
      select: { userId: true },
    });
    for (const admin of admins) {
      await this.notificationService.createNotification(
        admin.userId,
        'ADMIN_ALERT',
        'New arena registration',
        `Arena "${arena.arenaName}" has been registered and may need verification.`,
      );
    }

    return {
      message: 'Arena registered successfully',
      arenaId: arena.arenaId,
    };
  }
}
