// import { Injectable } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { Category } from '../entities/categories.enity';

// @Injectable()
// export class CategoryService {
//   constructor(
//     @InjectRepository(Category)
//     private readonly categoryRepo: Repository<Category>,
//   ) {}

//   findAll(): Promise<Category[]> {
//     return this.categoryRepo.find();
//   }

//   async findOne(id: number): Promise<Category> {
//     const category = await this.categoryRepo.findOneBy({ id });
//     if (!category) {
//       throw new Error(`Category with id ${id} not found`);
//     }
//     return category;
//   }

//   create(data: Partial<Category>): Promise<Category> {
//     const category = this.categoryRepo.create(data);
//     return this.categoryRepo.save(category);
//   }

//   async remove(id: number): Promise<void> {
//     await this.categoryRepo.delete(id);
//   }
// }
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/categories.enity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async findAll(): Promise<Category[]> {
    return this.categoryRepo.find();
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepo.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return category;
  }

  async create(data: Partial<Category>): Promise<Category> {
    const category = this.categoryRepo.create(data);
    return this.categoryRepo.save(category);
  }

  async update(id: number, data: Partial<Category>): Promise<Category> {
    const existingCategory = await this.categoryRepo.findOneBy({ id });
    if (!existingCategory) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    const updatedCategory = Object.assign(existingCategory, data);
    return this.categoryRepo.save(updatedCategory);
  }

  async remove(id: number): Promise<void> {
    const result = await this.categoryRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
  }
}
