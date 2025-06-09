import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
  ) {}

  async create(paymentData: Partial<Payment>) {
    const payment = this.paymentRepo.create(paymentData);
    return await this.paymentRepo.save(payment);
  }

  async findAll() {
    return await this.paymentRepo.find();
  }
  async findByCode(code: string) {
    const formattedCode = code.trim().toUpperCase();
    return await this.paymentRepo.findOne({
      where: { code: formattedCode },
      relations: ['order', 'order.order_items', 'order.order_items.product'],
    });
  }
}
