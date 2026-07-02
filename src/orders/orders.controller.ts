import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  UseGuards,
  Request,
  BadRequestException,
  Put,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order } from '../entities/orders.enity';
import { AuthGuard } from '@nestjs/passport';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  findAll(): Promise<Order[]> {
    return this.ordersService.findAll();
  }

  @Get('user/:userId')
  findByUser(@Param('userId') userId: number): Promise<Order[]> {
    return this.ordersService.findByUserId(+userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my')
  getMyOrders(@Request() req: { user: { id: number } }) {
    const userId = req.user.id;
    return this.ordersService.findByUserId(userId);
  }

  @Get(':id')
  async findOne(@Param('id') idParam: string): Promise<Order> {
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      throw new BadRequestException(`Invalid ID: ${idParam}`);
    }
    return this.ordersService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id') idParam: string): Promise<void> {
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      throw new BadRequestException(`Invalid ID: ${idParam}`);
    }
    return this.ordersService.remove(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(
    @Request() req: { user: { id: number } },
    @Body() order: Partial<Order>,
  ): Promise<Order> {
    const userId = req.user.id;
    return this.ordersService.create(order, userId);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  async update(
    @Param('id') idParam: string,
    @Body() updateData: Partial<Order>,
  ): Promise<Order> {
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      throw new BadRequestException(`Invalid ID: ${idParam}`);
    }
    return this.ordersService.update(id, updateData);
  }

}
