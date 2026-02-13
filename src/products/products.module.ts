import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
// *** แก้ตรงนี้: ชี้ไปที่ entities แทน schemas ตามโครงสร้างเดิมของคุณ ***
import { Product, ProductSchema } from './entities/product.entity'; 
import { MulterModule } from '@nestjs/platform-express';
import { multerConfigFactory } from '../common/utils/multer.config'; 
import { PRODUCT_STORAGE_FOLDER, PRODUCT_IMAGE } from './products.constants';
// *** Import AuthModule เข้ามาเพื่อให้รู้จัก Guards ***
import { AuthModule } from '../auth/auth.module'; 

@Module({
  imports: [
    AuthModule, // <-- ใส่ตรงนี้ เพื่อให้ Controller เรียกใช้ Guard ได้
    
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
    MulterModule.registerAsync(
      multerConfigFactory(PRODUCT_STORAGE_FOLDER, {
        maxSize: PRODUCT_IMAGE.MAX_SIZE,
        allowedMimeTypes: PRODUCT_IMAGE.ALLOWED_MIME_TYPES,
      })),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}