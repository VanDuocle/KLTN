// src/payments/payments.controller.ts
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  InternalServerErrorException,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { Payment } from '../entities/payment.entity';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  create(@Body() paymentData: Partial<Payment>) {
    return this.paymentsService.create(paymentData);
  }

  @Get()
  findAll() {
    return this.paymentsService.findAll();
  }
  @Get('search/:code')
  async searchByCode(@Param('code') code: string) {
    try {
      const result = await this.paymentsService.findByCode(code);
      return result;
    } catch (err) {
      console.error('Search Payment Error:', err);
      throw new InternalServerErrorException('Lỗi truy vấn thanh toán');
    }
}

}
