import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthDTO } from "./dto";
import type { Request, Response } from "express";
import { LocalGuard } from "./guard/local.guard";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { RefreshTokenGuard } from "./guard/refresh-token.guard";
import { AccessTokenGuard } from "./guard/access-token.guard";
import { GetUser } from "./decorator/get-user.decorator";

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Throttle({ default: { limit: 3, ttl: 60000 } })
    @UseGuards(ThrottlerGuard, LocalGuard)
    @Post('session/signin')
    async signin(@Req() req: Request) {
        console.log('Session ID:', req.sessionID);
        console.log('Session:', req.session);
        console.log('isAuthenticated:', req.isAuthenticated());
        return { message: 'Logged in successfully', user: req.user };
    }

    @Post('signup')
    async signup(@Body() dto: AuthDTO, @Res({ passthrough: true }) res: Response) {
        const { accessToken, refreshToken } = await this.authService.signup(dto)

        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return { accessToken };
    }

    @Post('jwt/signin')
    async login(@Body() dto: AuthDTO, @Res({ passthrough: true }) res: Response) {
        const { accessToken, refreshToken } = await this.authService.signin(dto)

        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return { accessToken };
    }

    @UseGuards(RefreshTokenGuard)
    @Post('refresh')
    async refresh(@GetUser() user, @Res({ passthrough: true }) res: Response) {
        const userId = user['sub'];
        const refreshToken = user['refreshToken'];

        const tokens = await this.authService.refreshTokens(userId, refreshToken);

        res.cookie('refresh_token', tokens.refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return { accessToken: tokens.accessToken };
    }

    @UseGuards(AccessTokenGuard)
    @Post('logout')
    async logout(@GetUser() user, @Res({ passthrough: true }) res: Response) {
        await this.authService.logout(user['sub']);
        res.clearCookie('refresh_token');
        return { message: 'Logged out' };
    }
}