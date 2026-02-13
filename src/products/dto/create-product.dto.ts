// src/products/dto/create-product.dto.ts
import { IsNotEmpty, IsString, IsNumber, Min, IsOptional } from 'class-validator';
import { IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    @Type(() => Number) // แปลงจาก form-data (string) เป็น number
    price: number;

    @IsOptional()
    @IsString()
    description?: string;

    @IsArray()
    @IsString({ each: true }) // เช็คว่า "ทุกตัว" ใน array ต้องเป็น string
    @IsOptional()
    colors?: string[];
}
