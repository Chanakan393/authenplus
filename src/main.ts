import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. เปิด CORS (เพื่อให้ Frontend ยิงเข้ามาได้)
  app.enableCors(); 

  // 2. Setup ValidationPipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // ตัด field แปลกปลอมทิ้งอัตโนมัติ
    forbidNonWhitelisted: true, // (Optional) แจ้ง Error ถ้ามี field แปลกปลอม
    transform: true, // แปลง payload เป็น class ตาม DTO
    transformOptions: { enableImplicitConversion: true },
  }));

  // 3. เปลี่ยน Port เป็น 3001 (เพื่อหนี Next.js ที่ใช้ 3000)
  // อย่าลืมแก้ใน Frontend ให้เป็น http://localhost:3001/products ด้วยนะครับ
  await app.listen(3001); 
  console.log('Backend is running on http://localhost:3001');
}
bootstrap();