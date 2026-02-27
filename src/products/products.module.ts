// src/products/products.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product, ProductSchema } from './entities/product.entity';
import { MulterModule } from '@nestjs/platform-express';
import { PRODUCT_STORAGE_FOLDER, PRODUCT_IMAGE } from './products.constants';
import { multerConfigFactory } from 'src/common/multer.config';

@Module({
  imports: [
    // นำเข้าโมดูลหรือสคีมา
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule { }