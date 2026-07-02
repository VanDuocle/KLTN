import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductImage } from '../entities/product-image.entity';
import { ProductColor } from '../entities/product-color.entity';
import { ProductSize } from '../entities/product-size.entity';
import { ProductStock } from '../entities/product-stock.entity';
import { ProductReview } from 'src/entities/product-review.entity';

@Injectable()
export class ProductSubService {
  constructor(
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
    @InjectRepository(ProductColor)
    private readonly colorRepo: Repository<ProductColor>,
    @InjectRepository(ProductSize)
    private readonly sizeRepo: Repository<ProductSize>,
    @InjectRepository(ProductStock)
    private readonly stockRepo: Repository<ProductStock>,
    @InjectRepository(ProductReview)
    private readonly reviewRepo: Repository<ProductReview>,
  ) {}


  async addImage(data: { url: string; productId: number }) {
    const image = new ProductImage();
    image.url = data.url;
    image.product = { id: data.productId } as any;
    return await this.imageRepo.save(image);
    }




  async addColor(data: any) {
    const color = new ProductColor();
        color.color = data.color;
        color.product = { id: data.productId } as any;
    return await this.colorRepo.save(color);
  }

  async addSize(data: any) {
    const size = new ProductSize();
    size.size = data.size; // ✅ phải là 'size', không phải 'name'
    size.product = { id: data.productId } as any;
    return await this.sizeRepo.save(size);
  }


  async addStock(data: any) {
    const stock = new ProductStock();
    stock.quantity = data.quantity;
    stock.product = { id: data.productId } as any;
    return this.stockRepo.save(stock);
  }


  // product-sub.service.ts
  async findImagesByProduct(productId: number) {
    return this.imageRepo.find({
      where: { product: { id: productId } },
      relations: ['product']
    });
  }

  async findColorsByProduct(productId: number) {
    return this.colorRepo.find({
      where: { product: { id: productId } },
      relations: ['product']
    });
  }

  async findSizesByProduct(productId: number) {
    return this.sizeRepo.find({
      where: { product: { id: productId } },
      relations: ['product']
    });
  }

  async findStocksByProduct(productId: number) {
    return this.stockRepo.find({
      where: { product: { id: productId } },
      relations: ['product']
    });
  } 
  // addReview(data: Partial<ProductReview>) {
  //   return this.reviewRepo.save(data);
  // }
  async addReview(data: any) {
    const review = new ProductReview();
    review.rating = data.rating;
    review.comment = data.comment;
    review.product = { id: data.productId } as any;
    review.user = { id: data.userId } as any;
    return await this.reviewRepo.save(review); // ✅ đúng tên biến
  }

  findReviewsByProduct(productId: number) {
    return this.reviewRepo.find({
      where: { product: { id: productId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }
  async getAllSubData(productId: number) {
    const images = await this.imageRepo.find({
      where: { product: { id: productId } },
    });
    const colors = await this.colorRepo.find({
      where: { product: { id: productId } },
    });
    const sizes = await this.sizeRepo.find({
      where: { product: { id: productId } },
    });
    const stocks = await this.stockRepo.find({
      where: { product: { id: productId } },
    });
    const reviews = await this.reviewRepo.find({
      where: { product: { id: productId } },
      relations: ['user'],
    });

    return { images, colors, sizes, stocks, reviews };
}
  async deleteColor(id: number) {
    return await this.colorRepo.delete(id);
}

  async deleteSize(id: number) {
    return await this.sizeRepo.delete(id);
  }
  async deleteImage(id: number) {
    const image = await this.imageRepo.findOne({ where: { id } });
    if (!image) {
      throw new NotFoundException(`Image with id ${id} not found`);
  }
    return await this.imageRepo.delete(id);
}


}