import { ForbiddenException, Injectable } from "@nestjs/common";
import { AuthDTO } from "./dto";
import * as argon from "argon2";
import { PrismaService } from "src/prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private jwtservice: JwtService, private config: ConfigService) { }

    async validateUser(dto: AuthDTO) {

        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        })

        if (!user) {
            throw new ForbiddenException("No User found!")
        }

        const pswMatched = await argon.verify(user.hash, dto.password)
        if (!pswMatched) {
            throw new ForbiddenException("Wrong Password")
        }

        const { hash, ...result } = user

        return result
    }

    async signin(dto: AuthDTO) {

        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        })

        if (!user) {
            throw new ForbiddenException("No User found!")
        }

        const pswMatched = await argon.verify(user.hash, dto.password)
        if (!pswMatched) {
            throw new ForbiddenException("Wrong Password")
        }

        const tokens = await this.generateTokens(user.id, user.email);
        await this.updateRefreshToken(user.id, tokens.refreshToken);

        return tokens;
    }

    async signup(dto: AuthDTO) {
        const hash = await argon.hash(dto.password);

        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                hash,
                firstName: dto.firstName,
                lastName: dto.lastName,
            },
            select: {
                id: true,
                email: true
            }
        })
        const tokens = await this.generateTokens(user.id, user.email);
        await this.updateRefreshToken(user.id, tokens.refreshToken);

        return tokens;
    }

    async refreshTokens(userId: number, refreshToken: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            }
        });

        if (!user || !user.refreshToken) {
            throw new ForbiddenException('Access Denied');
        }

        const tokenMatch = await argon.verify(user.refreshToken, refreshToken);
        if (!tokenMatch) throw new ForbiddenException('Access Denied');

        const tokens = await this.generateTokens(user.id, user.email);
        await this.updateRefreshToken(user.id, tokens.refreshToken);

        return tokens;
    }

    async logout(userId: number) {
        await this.prisma.user.update({
            where: {
                id: userId
            },
            data: {
                refreshToken: null
            }
        });
    }


    private async generateTokens(userId: number, email: string) {
        const payload = { sub: userId, email };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtservice.signAsync(payload, {
                secret: process.env.JWT_ACCESS_SECRET,
                expiresIn: '15m',
            }),
            this.jwtservice.signAsync(payload, {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '7d',
            }),
        ]);

        return { accessToken, refreshToken };
    }
    private async updateRefreshToken(userId: number, refreshToken: string) {
        const hashed = await argon.hash(refreshToken);
        await this.prisma.user.update({
            where: {
                id: userId
            },
            data: {
                refreshToken: hashed
            }
        });
    }
}