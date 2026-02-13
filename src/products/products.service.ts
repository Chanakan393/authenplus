import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/search-product.dto';
import { Product } from './entities/product.entity';
import { safeUnlinkByRelativePath } from '../common/utils/file.utils';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) { }

  // --- จุดที่แก้ไข: กำหนด URL ของ Server ---
  // ถ้าขึ้น Production ต้องเปลี่ยนตรงนี้เป็น Domain จริง หรือดึงจาก .env
  private readonly BASE_URL = 'http://localhost:3001/uploads'; 

  // ฟังก์ชันแปลง Path ให้เป็น URL เต็ม
  private toPublicImagePath(filePath: string): string {
    const normalized = filePath.replace(/\\/g, '/');
    
    // ตัดส่วน uploads/ ออก ให้เหลือแค่ products/xxx.jpg
    const fileName = normalized
      .replace(/^\.?\/?uploads\//, '')
      .replace(/^uploads\//, '');

    // ต่อ Base URL เข้าไปเลย -> http://localhost:3001/uploads/products/xxx.jpg
    return `${this.BASE_URL}/${fileName}`;
  }

  // --- สร้างสินค้า (Create) ---
  async create(dto: CreateProductDto, file?: Express.Multer.File) {
    const diskPath = file?.path?.replace(/\\/g, '/');
    const imageUrl = diskPath ? this.toPublicImagePath(diskPath) : undefined;

    try {
      return await this.productModel.create({
        ...dto,
        ...(imageUrl ? { imageUrl } : {}), // บันทึก URL เต็มลง DB
      });
    } catch (err) {
      if (diskPath) await safeUnlinkByRelativePath(diskPath);
      throw new InternalServerErrorException('Create product failed');
    }
  }

  // --- ค้นหา (Find All) ---
  async findAll(query: ProductQueryDto): Promise<Product[]> {
    const { keyword, minPrice, maxPrice, sort } = query;
    const filter: any = {};

    if (keyword) filter.name = { $regex: keyword, $options: 'i' };
    
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    let dbQuery = this.productModel.find(filter);

    if (sort === 'desc') dbQuery = dbQuery.sort({ price: -1 });
    else if (sort === 'asc') dbQuery = dbQuery.sort({ price: 1 });

    return dbQuery.exec();
  }

  // --- ดึงข้อมูลรายตัว ---
  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) throw new NotFoundException(`Product with ID ${id} not found`);
    return product;
  }

  // --- แก้ไข (Update) ---
  async update(id: string, updateProductDto: UpdateProductDto, file?: Express.Multer.File): Promise<Product> {
    const updateData: any = { ...updateProductDto };

    if (file) {
      const diskPath = file.path.replace(/\\/g, '/');
      updateData.imageUrl = this.toPublicImagePath(diskPath); // บันทึก URL เต็มใหม่ลง DB
    }

    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedProduct) throw new NotFoundException(`Product with ID ${id} not found`);
    return updatedProduct;
  }

  // --- ลบข้อมูล ---
  async remove(id: string): Promise<Product> {
    const deletedProduct = await this.productModel.findByIdAndDelete(id).exec();
    if (!deletedProduct) throw new NotFoundException(`Product with ID ${id} not found`);
    return deletedProduct;
  }
}