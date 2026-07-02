// src/payments/payments.controller.ts
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  // InternalServerErrorException,
  NotFoundException,
  UseGuards,
  Req,
  Patch,
  BadRequestException,
  Query,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { Payment } from '../entities/payment.entity';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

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
    const result = await this.paymentsService.findByCode(code);
    if (!result) {
      throw new NotFoundException('Không tìm thấy thanh toán với mã này');
    }
    return result;
  }
 
  @UseGuards(JwtAuthGuard)
  @Get('my')
  getMyPayments(@Req() req) {
    return this.paymentsService.findAllByUserId(req.user.id);
  }
  @Patch(':id/status')
  updateStatus(@Param('id') id: number, @Body('status') status: string) {
     return this.paymentsService.updateStatus(id, status); // ✅ Đúng tên biến
}
@Patch('cancel/:code')
  async cancelPayment(@Param('code') code: string) {
    const payment = await this.paymentsService.findByCode(code);
    if (!payment) {
      throw new NotFoundException(`Không tìm thấy payment với mã ${code}`);
    }
    if (payment.paymentStatus === 'cancelled') {
      throw new BadRequestException('Payment đã bị hủy trước đó');
    }
    payment.paymentStatus = 'cancelled';
    await this.paymentsService.update(payment.id, payment);
    return { message: 'Hủy đơn thành công' };
  }

  @Get('dashboard')
  getDashboardStats() {
    return this.paymentsService.getDashboardStats();
  }

  @Get('dashboard/chart')
  getChartData() {
    return this.paymentsService.getChartData();
  }

  @Get('dashboard/doughnut')
  getDoughnutData() {
    return this.paymentsService.getDoughnutData();
  }
  @Get('top-customers')
  async getTopCustomers(@Query('limit') limit?: string) {
    const limitNumber = limit ? parseInt(limit, 10) : 5;
    const result = await this.paymentsService.getTopCustomers(limitNumber);
    return {
      status: 'success',
      data: result,
    };
  }

  // Lấy tỷ lệ đơn hàng thành công / thất bại
  @Get('order-success-fail-rate')
  async getOrderSuccessFailRate() {
    const result = await this.paymentsService.getOrderSuccessFailRate();
    return {
      status: 'success',
      data: result,
    };
  }

  // Lấy top sản phẩm bán chạy, có thể truyền limit query param, default = 5
  @Get('top-selling-products')
  async getTopSellingProducts(@Query('limit') limit?: string) {
    const limitNumber = limit ? parseInt(limit, 10) : 5;
    const result = await this.paymentsService.getTopSellingProducts(limitNumber);
    return {
      status: 'success',
      data: result,
    };
  }


}
