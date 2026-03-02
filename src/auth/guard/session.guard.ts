import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class SessionGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        
        if (!request.isAuthenticated()) {
            throw new UnauthorizedException('No active session. Please sign in.');
        }

        return true;
    }
}