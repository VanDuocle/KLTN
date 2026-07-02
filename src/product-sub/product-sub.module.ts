import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImage } from '../entities/product-image.entity';
import { ProductColor } from '../entities/product-color.entity';
import { ProductSize } from '../entities/product-size.entity';
import { ProductStock } from '../entities/product-stock.entity';
import { ProductSubService } from '../product-sub/product-sub.service';
import { ProductSubController } from './product-sub.controller';
import { ProductReview } from 'src/entities/product-review.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductImage,
      ProductColor,
      ProductSize,
      ProductStock,
      ProductReview,
    ]),
  ],
  providers: [ProductSubService],
  controllers: [ProductSubController],
})
export class ProductSubModule {}
