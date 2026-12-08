import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { Usuario } from './usuario.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario]),
    ThrottlerModule.forRoot([{ limit: 5, ttl: 60_000 }]),
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret || Buffer.byteLength(secret.trim()) < 32) {
          throw new Error('Defina JWT_SECRET com pelo menos 32 bytes em backend/.env.');
        }
        return {
          secret,
          signOptions: {
            algorithm: 'HS256',
            expiresIn: '1h',
            issuer: 'estoque-seguro',
            audience: 'estoque-api',
          },
          verifyOptions: {
            algorithms: ['HS256'],
            issuer: 'estoque-seguro',
            audience: 'estoque-api',
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}
