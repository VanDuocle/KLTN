import { Injectable } from '@nestjs/common';
import { CreatePurchasedItemDto } from './dto/create-purchased-item.dto';
import { UpdatePurchasedItemDto } from './dto/update-purchased-item.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PurchasedItem } from '../../entities/purchased-item.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PurchasedItemService {
  constructor(
    @InjectRepository(PurchasedItem)
    private readonly purchasedItemRepository: Repository<PurchasedItem>, // <-- Sửa lại ở đây
  ) {}
  create(createPurchasedItemDto: CreatePurchasedItemDto) {
    return `This action adds a new purchasedItem with data: ${JSON.stringify(createPurchasedItemDto)}`;
  }
  async findByUserId(user_id: number): Promise<PurchasedItem[]> {
    return this.purchasedItemRepository.find({
      where: { user_id },
      order: { id: 'DESC' }, // sắp xếp giảm dần theo id
    });
  }

  findAll() {
    return `This action returns all purchasedItem`;
  }

  findOne(id: number) {
    return `This action returns a #${id} purchasedItem`;
  }

  update(id: number, updatePurchasedItemDto: UpdatePurchasedItemDto) {
    return `This action updates a #${id} purchasedItem with data: ${JSON.stringify(updatePurchasedItemDto)}`;
  }

  remove(id: number) {
    return `This action removes a #${id} purchasedItem`;
  }
  async createMany(
    items: Array<{
      product_id?: number;
      id?: number;
      product_name?: string;
      price: number;
      quantity: number;
      size?: string;
      color?: string;
      thumbnail?: string;
    }>,
    orderId: number,
    userId: number,
  ) {
    const entities = items.map((item) =>
      this.purchasedItemRepository.create({
        order_id: orderId,
        user_id: userId,
        product_name: item.product_name ?? '',
        price: item.price,
        quantity: item.quantity,
        size: item.size ?? '',
        color: item.color ?? '',
        total_price: item.price * item.quantity,
        thumbnail: item.thumbnail ?? null,
      }),
    );
    return await this.purchasedItemRepository.save(entities);
}
}