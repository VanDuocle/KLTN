import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.enity';
import { Category } from '../entities/categories.enity';
@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  // findAll(): Promise<Product[]> {
  //   return this.productRepository.find();
  // }
  async findAll(): Promise<Product[]> {
    return this.productRepository.find({
      order: {
        created_at: 'DESC', // ✅ Sản phẩm mới nhất hiển thị đầu tiên
      },
    });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return product;
  }

  async create(data: Partial<Product>): Promise<Product> {
    const product = this.productRepository.create(data);
    if (data.category_id) {
      product.category = { id: data.category_id } as Category;
    }
    return this.productRepository.save(product);
  }
  async update(id: number, data: Partial<Product>): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

  // Gán thủ công các trường cần cập nhật
    product.name = data.name ?? product.name;
    product.price = data.price ?? product.price;
    product.description = data.description ?? product.description;
    product.thumbnail = data.thumbnail ?? product.thumbnail;
    product.quantity = data.quantity ?? product.quantity;
    if (data.category_id) {
      product.category = { id: data.category_id } as Category;
    }

    return this.productRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    await this.productRepository.delete(id);
  }
  async findByCategory(categoryId: number): Promise<Product[]> {
    return this.productRepository.find({
      where: { category: { id: categoryId } },
      relations: ['category'],
      order: {
        created_at: 'DESC', // ✅ Sản phẩm mới nhất sẽ ở đầu danh sách
      },
    });
  }
}
