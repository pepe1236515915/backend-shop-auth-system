import { Type, Transform } from 'class-transformer'; // ✅ 1. เพิ่ม Transform
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  Min,
  IsOptional,
  IsArray,
} from 'class-validator';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional() // เพิ่ม IsOptional เผื่อไม่ได้เลือกสี
  @IsArray()
  @IsString({ each: true })
  // ✅ 2. เพิ่มบรรทัดนี้: บังคับแปลงค่าให้เป็น Array เสมอ (แก้บั๊ก FormData)
  @Transform(({ value }) => {
    if (typeof value === 'string') return [value]; // ถ้ามาตัวเดียว จับใส่ก้ามปู
    if (!value) return []; // ถ้าไม่ส่งมาเลย ให้เป็นค่าว่าง
    return value; // ถ้าเป็น Array อยู่แล้วก็ปล่อยผ่าน
  })
  colors?: string[];
}