import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entities/orders.enity';
import { OrderItem } from 'src/entities/order_items.enity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
  ) {}

  findAll(): Promise<Order[]> {
    return this.ordersRepository.find({ relations: ['user'] });
  }

  async findOne(id: number): Promise<Order> {
    if (!id || isNaN(id)) {
      throw new BadRequestException(`Invalid order ID: ${id}`);
    }

    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }
    return order;
  }

  findByUserId(userId: number): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { user: { id: userId } },
      relations: ['user', 'items', 'items.product'],
    });
  }

  async create(orderData: Partial<Order>, userId: number): Promise<Order> {
    const orderItemsWithUser: Partial<OrderItem>[] =
      orderData.items?.map(
        (item): Partial<OrderItem> => ({
          ...item,
          user_id: userId,
        }),
      ) || [];

    const newOrder = this.ordersRepository.create({
      ...orderData,
      items: orderItemsWithUser,
      user_id: userId,
    });

    return this.ordersRepository.save(newOrder);
  }
  async remove(id: number): Promise<void> {
    if (!id || isNaN(id)) {
      throw new NotFoundException(`Invalid order ID: ${id}`);
    }

    const order = await this.ordersRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }

    await this.ordersRepository.delete(id);
  }

  async createCart(userId: number): Promise<Order> {
    const randomCode = `CART_${Math.floor(100000 + Math.random() * 900000)}`;

    const cart = this.ordersRepository.create({
      code: randomCode,
      status: 'cart',
      user: { id: userId },
    });

    return this.ordersRepository.save(cart);
  }
  async update(id: number, updateData: Partial<Order>): Promise<Order> {
    const order = await this.ordersRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    const updatedOrder = Object.assign(order, updateData);
    return await this.ordersRepository.save(updatedOrder);
  }
}
