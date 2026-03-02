import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateBookMarkDto{

    @IsNotEmpty()
    @IsString()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsNotEmpty()
    link: string;
}