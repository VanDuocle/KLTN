// import { Controller, Get, Post, Param, Body, Delete } from '@nestjs/common';
// import { CategoryService } from '../categories/categories.service';
// import { Category } from '../entities/categories.enity';

// @Controller('categories')
// export class CategoryController {
//   constructor(private readonly categoryService: CategoryService) {}

//   @Get()
//   getAll(): Promise<Category[]> {
//     return this.categoryService.findAll();
//   }

//   @Get(':id')
//   getOne(@Param('id') id: number): Promise<Category> {
//     return this.categoryService.findOne(id);
//   }

//   @Post()
//   create(@Body() data: Partial<Category>): Promise<Category> {
//     return this.categoryService.create(data);
//   }

//   @Delete(':id')
//   delete(@Param('id') id: number): Promise<void> {
//     return this.categoryService.remove(id);
//   }
// }
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  UploadedFile,
  UseInterceptors,
  Put,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoryService } from '../categories/categories.service';
import { Category } from '../entities/categories.enity';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  getAll(): Promise<Category[]> {
    return this.categoryService.findAll();
  }

  @Get(':id')
  getOne(@Param('id') id: number): Promise<Category> {
    return this.categoryService.findOne(id);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('thumbnail', {
      storage: diskStorage({
        destination: './uploads/categories', // thư mục lưu hình ảnh
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `category-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  async create(
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<Category> {
    const data = {
      name: body.name,
      thumbnail: file ? file.filename : undefined,
    };

    return this.categoryService.create(data);
  }

  @Put(':id')
  @UseInterceptors(
    FileInterceptor('thumbnail', {
      storage: diskStorage({
        destination: './uploads/categories',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `category-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  async update(
    @Param('id') id: number,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<Category> {
    const data = {
      name: body.name,
      thumbnail: file ? file.filename : body.thumbnail, // giữ lại ảnh cũ nếu không upload mới
    };
    return this.categoryService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: number): Promise<void> {
    return this.categoryService.remove(id);
  }
}

