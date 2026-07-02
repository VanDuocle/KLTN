// import { Controller, Get, Param, Post, Body, Delete } from '@nestjs/common';
// import { ProductService } from './product.service';
// import { Product } from '../entities/product.enity';
// import { CreateProductDto } from '../auth/dto/create-product.dto';

// @Controller('products')
// export class ProductController {
//   constructor(private readonly productService: ProductService) {}

//   @Get()
//   getAll(): Promise<Product[]> {
//     return this.productService.findAll();
//   }

//   @Get(':id')
//   getOne(@Param('id') id: number): Promise<Product> {
//     return this.productService.findOne(id);
//   }

//   @Post()
//   create(@Body() createProductDto: CreateProductDto) {
//     return this.productService.create(createProductDto);
//   }

//   @Delete(':id')
//   delete(@Param('id') id: number): Promise<void> {
//     return this.productService.remove(id);
//   }

//   @Get('category/:categoryId')
//   findByCategory(@Param('categoryId') categoryId: number) {
//     return this.productService.findByCategory(+categoryId);
//   }
// }
import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Delete,
  UploadedFile,
  UseInterceptors,
  Put,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { Product } from '../entities/product.enity';
import { CreateProductDto } from '../auth/dto/create-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  getAll(): Promise<Product[]> {
    return this.productService.findAll();
  }

  // ✅ Đặt @Get('category/:categoryId') TRƯỚC để không bị @Get(':id') bắt nhầm
  @Get('category/:categoryId')
  findByCategory(@Param('categoryId') categoryId: number) {
    return this.productService.findByCategory(+categoryId);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('thumbnail', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    const host = 'http://localhost:3000';
    const imageUrl = file ? `${host}/uploads/${file.filename}` : '';

    const productData: CreateProductDto = {
      name: body.name,
      price: Number(body.price),
      description: body.description,
      category_id: Number(body.category_id),
      thumbnail: imageUrl,
      quantity: Number(body.quantity),
    };

    return this.productService.create(productData);
  }

  @Put(':id')
  @UseInterceptors(
    FileInterceptor('thumbnail', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async update(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    const host = 'http://localhost:3000';
    const imageUrl = file ? `${host}/uploads/${file.filename}` : body.thumbnail;

    const productData: Partial<Product> = {
      name: body.name,
      price: Number(body.price),
      description: body.description,
      category_id: Number(body.category_id),
      thumbnail: imageUrl,
      quantity: Number(body.quantity),
    };

    return this.productService.update(+id, productData);
  }

  @Delete(':id')
  delete(@Param('id') id: number): Promise<void> {
    return this.productService.remove(id);
  }

  // ✅ Đặt SAU cùng vì có `:id` — để không chiếm route khác
  @Get(':id')
  getOne(@Param('id') id: number): Promise<Product> {
    return this.productService.findOne(id);
  }
}
