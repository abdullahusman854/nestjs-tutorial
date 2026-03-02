import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { SessionSerializer } from './serializer/session.serializer';
import { PassportModule } from '@nestjs/passport';
import { LocalStrategy } from './strategy/session.strategy';
import { RefreshTokenStrategy } from './strategy/refresh-token.strategy';
import { AccessTokenStrategy } from './strategy/access-token.strategy';

@Module({
  imports: [JwtModule.register({}), PassportModule.register({session: true})],
  providers: [AuthService, AccessTokenStrategy, RefreshTokenStrategy, LocalStrategy, SessionSerializer],
  controllers: [AuthController]
})
export class AuthModule {}
