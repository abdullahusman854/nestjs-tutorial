import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBookMarkDto } from './dto/create-bookmark.dto';
import { EditBookMarkDto } from './dto/edit-bookmark.dto';

@Injectable()
export class BookmarksService {
    constructor(private prismaService: PrismaService) { }

    async getBookmarks(userId: number) {
        const bookmarks = await this.prismaService.bookmark.findMany({
            where: {
                id: userId
            }
        })
        return bookmarks
    }

    async createBookmark(userId: number, dto: CreateBookMarkDto) {
        const bookmark = await this.prismaService.bookmark.create({
            data: {
                userId,
                ...dto
            }
        })
        return bookmark
    }

    async getBookmarkbyId(userId: number, bookmarkId: number) {
        const bookmark = await this.prismaService.bookmark.findUnique({
            where: {
                id: bookmarkId,
                userId
            }
        })
        if (!bookmark){
            throw new NotFoundException(`Bookmark with ID ${bookmarkId} not found`)
        }
        return bookmark
    }

    async editBookmark(userId: number, bookmarkId: number, dto: EditBookMarkDto) {
        const bookmark = await this.prismaService.bookmark.update({
            where: {
                id: bookmarkId,
                userId
            },
            data: {
                ...dto
            }
        })

        return bookmark
    }

    async deleteBookmark(userId: number, bookmarkId: number) {
        return await this.prismaService.bookmark.delete({
            where: {
                id: bookmarkId,
                userId
            }
        })
    }
}
