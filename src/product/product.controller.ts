import { Controller, Get, Param, Post, Body, Delete } from '@nestjs/common';
import { ProductService } from './product.service';
import { Product } from '../entities/product.enity';
import { CreateProductDto } from '../auth/dto/create-product.dto';


@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  getAll(): Promise<Product[]> {
    return this.productService.findAll();
  }

  @Get(':id')
  getOne(@Param('id') id: number): Promise<Product> {
    return this.productService.findOne(id);
  }

  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Delete(':id')
  delete(@Param('id') id: number): Promise<void> {
    return this.productService.remove(id);
  }

  @Get('category/:categoryId')
  findByCategory(@Param('categoryId') categoryId: number) {
    return this.productService.findByCategory(+categoryId);
  }
  
}
