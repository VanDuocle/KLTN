import { Controller, Get, Post, Param, Body, Delete } from '@nestjs/common';
import { CategoryService } from '../categories/categories.service';
import { Category } from '../entities/categories.enity';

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
  create(@Body() data: Partial<Category>): Promise<Category> {
    return this.categoryService.create(data);
  }

  @Delete(':id')
  delete(@Param('id') id: number): Promise<void> {
    return this.categoryService.remove(id);
  }
}
