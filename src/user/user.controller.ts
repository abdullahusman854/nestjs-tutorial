import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import type { User } from '@prisma/client';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { EditUserDto } from './dto/edit-user.dto';
import { UserService } from './user.service';
import { SessionGuard } from 'src/auth/guard/session.guard';
import { AccessTokenGuard } from 'src/auth/guard/access-token.guard';

@Controller('users')
// @UseGuards(SessionGuard)
@UseGuards(AccessTokenGuard)
export class UserController {
    constructor (private userService: UserService){}
    
    @Get("me")
    getMe(@GetUser() user: User){
        return user
    }

    @Patch()
    editUser(@GetUser('id') userId: number, @Body() dto: EditUserDto){
        return this.userService.editUser(userId, dto)
    }
}
