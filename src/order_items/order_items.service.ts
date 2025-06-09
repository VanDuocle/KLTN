import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from '../entities/order_items.enity';
import { AddToCartDto } from 'src/auth/dto/add-to-cart.dto';

@Injectable()
export class OrderItemsService {
  constructor(
    @InjectRepository(OrderItem)
    private readonly orderItemsRepository: Repository<OrderItem>,
  ) {}

  findAll(): Promise<OrderItem[]> {
    return this.orderItemsRepository.find();
  }

  async findOne(id: number): Promise<OrderItem> {
    const item = await this.orderItemsRepository.findOneBy({ id });
    if (!item) {
      throw new NotFoundException(`OrderItem with id ${id} not found`);
    }
    return item;
  }

  create(data: Partial<OrderItem>): Promise<OrderItem> {
    const item = this.orderItemsRepository.create(data);
    return this.orderItemsRepository.save(item);
  }

  update(id: number, data: Partial<OrderItem>): Promise<any> {
    return this.orderItemsRepository.update(id, data);
  }

  remove(id: number): Promise<any> {
    return this.orderItemsRepository.delete(id);
  }

  async addToCart(dto: AddToCartDto): Promise<OrderItem> {
    const newItem = this.orderItemsRepository.create({
      user_id: dto.user_id,
      id: dto.product_id,
      quantity: dto.quantity,
      price: dto.price,
      size: dto.size,
      isOrdered: false,
    });
    return await this.orderItemsRepository.save(newItem);
  }
}
