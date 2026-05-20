import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { getRequiredEnv } from '../config/env';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService) {
    const raw = getRequiredEnv(configService, 'DATABASE_URL');
    let connectionString = raw;

    if (
      typeof connectionString === 'string' &&
      connectionString.includes('sslmode=') &&
      !connectionString.includes('uselibpqcompat=')
    ) {
      connectionString += connectionString.includes('?') ? '&uselibpqcompat=true' : '?uselibpqcompat=true';
    }

    const adapter = new PrismaPg({
      connectionString,
    });

    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Prisma failed to connect to the database. Please verify DATABASE_URL and SSL settings.', error);
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
