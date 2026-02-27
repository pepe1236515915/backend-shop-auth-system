import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
// ✅ 1. Import สำหรับจัดการไฟล์
import * as fs from 'fs';
import { join } from 'path';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  // --- สร้างสินค้า (Create) ---
  async create(createProductDto: CreateProductDto) {
    try {
      const createdProduct = new this.productModel(createProductDto);
      return await createdProduct.save();
    } catch (err) {
      throw new InternalServerErrorException('Create product failed');
    }
  }

  // --- ดึงข้อมูลทั้งหมด + ค้นหา (Read All with Search) ---
  async findAll(
    keyword?: string,
    minPrice?: string,
    maxPrice?: string,
    sort?: string,
  ): Promise<Product[]> {
    // A. สร้าง Object สำหรับ Filter
    const filter: any = {};

   // 1. ค้นหาด้วยชื่อ หรือ สี 
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } }, // ค้นหาในชื่อ
        { colors: { $regex: keyword, $options: 'i' } }, // ค้นหาในสี (เช่น Red, Blue)
      ];
    }

    // 2. ค้นหาช่วงราคา
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice); // ต้องแปลงเป็นตัวเลข
      if (maxPrice) filter.price.$lte = Number(maxPrice); // ต้องแปลงเป็นตัวเลข
    }

    // B. จัดการเรื่อง Sort (เรียงลำดับ)
    const sortOption: any = {};
    if (sort === 'desc') {
      sortOption.price = -1; // แพง -> ถูก
    } else {
      sortOption.price = 1; // ถูก -> แพง (Default)
    }

    // C. Query ข้อมูลพร้อม Filter และ Sort
    return this.productModel.find(filter).sort(sortOption).exec();
  }

  // --- ดึงข้อมูลรายตัว (Read One) ---
  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  // --- แก้ไขข้อมูล (Update) ---
  async update(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, updateProductDto, { new: true })
      .exec();

    if (!updatedProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return updatedProduct;
  }

  // --- ลบข้อมูล (Delete) ---
  // ✅ 2. แก้ไขฟังก์ชันนี้ให้ลบไฟล์รูปภาพด้วย และแก้ Error ตัวแดงตอน return
  async remove(id: string): Promise<Product> {
    // ขั้นตอน A: หาข้อมูลสินค้าก่อน เพื่อจะเอารูปภาพ (imageUrl)
    const product = await this.productModel.findById(id).exec();
    
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // ขั้นตอน B: ถ้ามีรูปภาพ ให้ลบไฟล์ออกจากโฟลเดอร์ uploads
    if (product.imageUrl) {
      // imageUrl เก็บค่าเช่น "products/ชื่อไฟล์.jpg"
      // เราต้องแปลงเป็น path เต็มๆ ในเครื่องคอมพิวเตอร์
      const filePath = join(process.cwd(), 'uploads', product.imageUrl);

      // สั่งลบไฟล์
      fs.unlink(filePath, (err) => {
        if (err) {
          console.error('Error deleting file:', err); 
        } else {
          console.log('File deleted successfully:', filePath);
        }
      });
    }

    // ขั้นตอน C: ลบข้อมูลออกจาก MongoDB
    // ✅ แก้ตรงนี้: รับค่าใส่ตัวแปร แล้ว cast type เพื่อแก้ error สีแดง
    const deletedProduct = await this.productModel.findByIdAndDelete(id).exec();
    return deletedProduct as Product;
  }
}