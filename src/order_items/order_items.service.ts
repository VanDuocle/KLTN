// import { Injectable, NotFoundException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { OrderItem } from '../entities/order_items.enity';
// import { AddToCartDto } from 'src/auth/dto/add-to-cart.dto';

// @Injectable()
// export class OrderItemsService {
//   constructor(
//     @InjectRepository(OrderItem)
//     private readonly orderItemsRepository: Repository<OrderItem>,
//   ) {}

//   findAll(): Promise<OrderItem[]> {
//     return this.orderItemsRepository.find();
//   }

//   async findOne(id: number): Promise<OrderItem> {
//     const item = await this.orderItemsRepository.findOneBy({ id });
//     if (!item) {
//       throw new NotFoundException(`OrderItem with id ${id} not found`);
//     }
//     return item;
//   }

//   create(data: Partial<OrderItem>): Promise<OrderItem> {
//     const item = this.orderItemsRepository.create(data);
//     return this.orderItemsRepository.save(item);
//   }

//   update(id: number, data: Partial<OrderItem>): Promise<any> {
//     return this.orderItemsRepository.update(id, data);
//   }

//   remove(id: number): Promise<any> {
//     return this.orderItemsRepository.delete(id);
//   }

//   async addToCart(dto: AddToCartDto): Promise<OrderItem> {
//     const existingItem = await this.orderItemsRepository.findOne({
//       where: {
//         user_id: dto.user_id,
//         product_id: dto.product_id,
//         size: dto.size,
//         color: dto.color,
//         isOrdered: false, // giỏ hàng chưa đặt
//       },
//     });

//     if (existingItem) {
//       // Nếu đã có → cộng quantity
//       existingItem.quantity += dto.quantity;
//       return await this.orderItemsRepository.save(existingItem);
//     }

//   // Nếu chưa có → tạo mới
//     const newItem = this.orderItemsRepository.create({
//       user_id: dto.user_id,
//       product_id: dto.product_id,
//       quantity: dto.quantity,
//       price: dto.price,
//       size: dto.size,
//       color: dto.color,
//       isOrdered: false,
//     });

//     return await this.orderItemsRepository.save(newItem);
//   }

//   async removeAllByUser(userId: number): Promise<any> {
//     return this.orderItemsRepository.delete({ user_id: userId });
//   }
// }
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entities/orders.enity';
import { OrderItem } from '../entities/order_items.enity';
import { AddToCartDto } from 'src/auth/dto/add-to-cart.dto';

@Injectable()
export class OrderItemsService {
  constructor(
    @InjectRepository(OrderItem)
    private readonly orderItemsRepository: Repository<OrderItem>,

    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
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
  // 1. Lấy order đang pending của user
  let order = await this.orderRepository.findOne({
    where: { user_id: dto.user_id, status: 'pending' },
  });

  // 2. Nếu chưa có → tạo mới
  if (!order) {
    order = await this.orderRepository.save({
      user_id: dto.user_id,
      code: `ORD-${Date.now()}`,
      status: 'pending',
    });
  }

  // 3. Kiểm tra item đã tồn tại trong order chưa
  const existingItem = await this.orderItemsRepository.findOne({
    where: {
      order_id: order.id,
      product_id: dto.product_id,
      size: dto.size,
      color: dto.color,
    },
  });

  if (existingItem) {
    existingItem.quantity += dto.quantity;
    return await this.orderItemsRepository.save(existingItem);
  }

  // 4. Nếu chưa có → tạo mới
  const newItem = this.orderItemsRepository.create({
    order_id: order.id,
    user_id: dto.user_id,
    product_id: dto.product_id,
    quantity: dto.quantity,
    price: dto.price,
    size: dto.size,
    color: dto.color,
  });

  return await this.orderItemsRepository.save(newItem);
}


  async removeAllByUser(userId: number): Promise<any> {
    return this.orderItemsRepository.delete({ user_id: userId });
  }
}
