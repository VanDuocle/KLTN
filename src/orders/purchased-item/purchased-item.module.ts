import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchasedItem } from '../../entities/purchased-item.entity'; // Đảm bảo đúng đường dẫn
import { PurchasedItemService } from './purchased-item.service';
import { PurchasedItemController } from './purchased-item.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PurchasedItem])], // Bắt buộc
  controllers: [PurchasedItemController],
  providers: [PurchasedItemService],
  exports: [TypeOrmModule], // Nếu module khác cần sử dụng
})
export class PurchasedItemModule {}
