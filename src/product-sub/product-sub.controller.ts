import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Delete
} from '@nestjs/common';
import { ProductSubService } from '../product-sub/product-sub.service';
import { ProductImage } from '../entities/product-image.entity';
import { ProductColor } from '../entities/product-color.entity';
import { ProductSize } from '../entities/product-size.entity';
import { ProductStock } from '../entities/product-stock.entity';
import { ProductReview } from '../entities/product-review.entity';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { diskStorage } from 'multer';



@Controller('product-sub')
export class ProductSubController {
  constructor(private readonly service: ProductSubService) {}

  // @Post('image')
  // @UseInterceptors(
  //   FileInterceptor('image', {
  //     storage: diskStorage({
  //       destination: './uploads/product-images',
  //       filename: (req, file, callback) => {
  //         const uniqueSuffix =
  //           Date.now() + '-' + Math.round(Math.random() * 1e9);
  //         const ext = extname(file.originalname);
  //         callback(null, `product-child-${uniqueSuffix}${ext}`);
  //       },
  //     }),
  //   }),
  // )
  // createImage(
  //   @UploadedFile() file: Express.Multer.File,
  //   @Body() body: { productId: number }
  // ) {
  //   const imagePath = `/uploads/product-images/${file.filename}`;
  //   return this.service.addImage({
  //     url: imagePath,
  //     productId: body.productId,
  //   });
  // }
  @Post('image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/product-images',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `product-child-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  createImage(
    @UploadedFile() file: Express.Multer.File,
    @Body('productId') productId: number,
  ) {
    console.log('📥 [Backend] File nhận được:', file);
    console.log('📥 [Backend] productId nhận được:', productId);

    if (!file) {
      console.error('❌ Không nhận được file ảnh');
      throw new BadRequestException('Không có file được upload');
    }

    if (!productId) {
      console.error('❌ Không nhận được productId');
      throw new BadRequestException('Thiếu productId');
    }

    const imagePath = `/uploads/product-images/${file.filename}`;
    console.log('📁 [Backend] Đường dẫn ảnh lưu:', imagePath);

    return this.service.addImage({
      url: imagePath,
      productId,
    });
  }


  @Post('color')
  createColor(@Body() body: Partial<ProductColor>) {
    return this.service.addColor(body);
  }

  @Post('size')
  createSize(@Body() body: Partial<ProductSize>) {
    return this.service.addSize(body);
  }

  @Post('stock')
  createStock(@Body() body: Partial<ProductStock>) {
    return this.service.addStock(body);
  }

  @Get('images/:productId')
  findImages(@Param('productId') productId: number) {
    return this.service.findImagesByProduct(productId);
  }

  @Get('colors/:productId')
  findColors(@Param('productId') productId: number) {
    return this.service.findColorsByProduct(productId);
  }

  @Get('sizes/:productId')
  findSizes(@Param('productId') productId: number) {
    return this.service.findSizesByProduct(productId);
  }

  @Get('stocks/:productId')
  findStocks(@Param('productId') productId: number) {
    return this.service.findStocksByProduct(productId);
  }
  @Post('review')
  @UseGuards(AuthGuard('jwt'))
  async addReview(@Body() data: any, @Req() req: any) {
    const userId = req.user.id;
    return this.service.addReview({ ...data, userId });
}


  @Get('reviews/:productId')
  findReviews(@Param('productId') productId: number) {
    return this.service.findReviewsByProduct(productId);
  }
  @Get('all/:productId')
  async getAllProductSubData(@Param('productId') productId: number) {
    return this.service.getAllSubData(productId);

  }
  @Delete('product-images/:id')
  async deleteImage(@Param('id') id: number) {
    return this.service.deleteImage(+id);
  }
  @Delete('colors/:id')
  async deleteColor(@Param('id') id: number) {
    return this.service.deleteColor(+id);
  }

  @Delete('sizes/:id')
  async deleteSize(@Param('id') id: number) {
    return this.service.deleteSize(+id);
  }

    
}
