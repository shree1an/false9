import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import * as bcrypt from 'bcrypt';
import { Role } from '../../generated/prisma/client.js';

@Injectable()
export class AdminSeed implements OnApplicationBootstrap {
  async onApplicationBootstrap() {
    const adminEmail = 'Admin@false9.com';

    const existingAdmin = await prisma.user.findFirst({
      where: { role: Role.ADMIN },
    });

    if (existingAdmin) {
      console.log('Admin already exists');
      return;
    }

    const hash = await bcrypt.hash('admin123', 10);

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: hash,
        userName: 'admin',
        firstName: 'Super',
        lastName: 'Admin',
        phone: '9800000000',
        role: Role.ADMIN,
      },
    });

    console.log('Admin seeded successfully');
  }
}