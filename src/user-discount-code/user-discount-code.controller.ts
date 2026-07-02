import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { UserDiscountCodeService } from './user-discount-code.service';

@Controller('user-discount-codes')
export class UserDiscountCodeController {
  constructor(
    private readonly userDiscountCodeService: UserDiscountCodeService,
  ) {}

  @Post('assign')
  async assignCode(
    @Body('userId', ParseIntPipe) userId: number,
    @Body('codeId', ParseIntPipe) codeId: number,
  ) {
    return await this.userDiscountCodeService.assignCodeToUser(userId, codeId);
  }

  @Get(':userId')
  async getUserCodes(@Param('userId', ParseIntPipe) userId: number) {
    return await this.userDiscountCodeService.getUserCodes(userId);
  }

  @Patch('use')
  async useCode(
    @Body('userId', ParseIntPipe) userId: number,
    @Body('codeId', ParseIntPipe) codeId: number,
  ) {
    return await this.userDiscountCodeService.markCodeAsUsed(userId, codeId);
  }
  
}
