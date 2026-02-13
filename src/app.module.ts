import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module'; // <-- เพิ่ม
import { UsersModule } from './users/users.module'; // <-- เพิ่ม

@Module({
  imports: [
    // โหลด Config ให้ใช้ได้ทั้งแอป
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
    // เชื่อมต่อ MongoDB (ใช้ Connection String เดียวกันได้เลย)
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        uri: config.get<string>('MONGO_URI'), 
      }),
    }),

    ProductsModule,
    AuthModule,  // <-- ลงทะเบียนโมดูล
    UsersModule, // <-- ลงทะเบียนโมดูล
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}