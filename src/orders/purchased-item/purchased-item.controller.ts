import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { PurchasedItemService } from './purchased-item.service';
import { CreatePurchasedItemDto } from './dto/create-purchased-item.dto';
import { UpdatePurchasedItemDto } from './dto/update-purchased-item.dto';

@Controller('purchased-item')
export class PurchasedItemController {
  constructor(private readonly purchasedItemService: PurchasedItemService) {}

  @Post()
  create(@Body() createPurchasedItemDto: CreatePurchasedItemDto) {
    return this.purchasedItemService.create(createPurchasedItemDto);
  }

  @Get()
  findAll() {
    return this.purchasedItemService.findAll();
  }
  @Get('user/:userId')
  findByUserId(@Param('userId') userId: number) {
    return this.purchasedItemService.findByUserId(userId);
}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.purchasedItemService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePurchasedItemDto: UpdatePurchasedItemDto,
  ) {
    return this.purchasedItemService.update(+id, updatePurchasedItemDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.purchasedItemService.remove(+id);
  }
  // purchased-item.controller.ts
  @Post('bulk')
  createBulk(@Body() data: { orderId: number; items: any[]; userId: number }) {
    return this.purchasedItemService.createMany(
      data.items,
      data.orderId,
      data.userId,
    );
  }

}
