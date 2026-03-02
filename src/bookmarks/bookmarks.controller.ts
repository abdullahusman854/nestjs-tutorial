import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { CreateBookMarkDto } from './dto/create-bookmark.dto';
import { EditBookMarkDto } from './dto/edit-bookmark.dto';
import { AccessTokenGuard } from 'src/auth/guard/access-token.guard';

@UseGuards(AccessTokenGuard)
@Controller('bookmarks')
export class BookmarksController {
    constructor(private bookmarksService: BookmarksService){}

    @Get()
    getBookmarks(@GetUser('id') userId: number){
        return this.bookmarksService.getBookmarks(userId)
    }

    @Post()
    createBookmark(@GetUser('id') userId: number, @Body() dto: CreateBookMarkDto){
        return this.bookmarksService.createBookmark(userId, dto)
    }

    @Get(':id')
    getBookmarkbyId(@GetUser('id') userId: number, @Param('id', ParseIntPipe) bookmarkId: number){
        return this.bookmarksService.getBookmarkbyId(userId, bookmarkId)
    }

    @Patch(':id')
    editBookmark(@GetUser('id') userId: number, @Param('id', ParseIntPipe) bookmarkId: number, @Body() dto: EditBookMarkDto){
        return this.bookmarksService.editBookmark(userId, bookmarkId, dto)
    }

    @Delete(':id')
    deleteBookmark(@GetUser('id') userId: number, @Param('id', ParseIntPipe) bookmarkId: number){
        return this.bookmarksService.deleteBookmark(userId, bookmarkId)
    }
}
