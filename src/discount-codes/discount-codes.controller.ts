import { Controller, Post, Body, Param, Get, Delete, Put } from '@nestjs/common';
import { DiscountCodesService } from './discount-codes.service';
import { CreateDiscountCodeDto } from '../auth/dto/create-discount-code.dto';


@Controller('discount-codes')
export class DiscountCodesController {
  constructor(private readonly discountCodesService: DiscountCodesService) {}

  // Admin tạo mã
  @Post('create/:adminId')
  create(
    @Param('adminId') adminId: string,
    @Body() dto: CreateDiscountCodeDto
  ) {
    return this.discountCodesService.createCode(dto, Number(adminId));
  }
  @Get('all')
  getAllCodes() {
    return this.discountCodesService.getAllCodes();
  }
  @Delete(':id')
  async delete(@Param('id') id: number) {
    return this.discountCodesService.deleteCode(id);
  }
  @Put(':id')
  update(@Param('id') id: number, @Body() dto: CreateDiscountCodeDto) {
    return this.discountCodesService.updateCode(id, dto);
  }


  // Admin phát mã cho user
  @Post('assign/:codeId/:userId')
  assign(@Param('codeId') codeId: number, @Param('userId') userId: number) {
    return this.discountCodesService.assignToUser(codeId, userId);
  }

  // User xem mã
  @Get('my/:userId')
  getMyCodes(@Param('userId') userId: number) {
    return this.discountCodesService.getUserCodes(userId);
  }

  // User dùng mã
  @Post('use/:userId')
  useCode(@Param('userId') userId: number, @Body() body: { code: string }) {
    return this.discountCodesService.useCode(userId, body.code);
  }
}
