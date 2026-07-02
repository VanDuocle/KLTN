import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserDiscountCode } from '../entities/user-discount-code.entity';
import { DiscountCode } from '../entities/discount-code.entity';
import { User } from '../entities/users.enity';

@Injectable()
export class UserDiscountCodeService {
  constructor(
    @InjectRepository(UserDiscountCode)
    private readonly userDiscountCodeRepo: Repository<UserDiscountCode>,

    @InjectRepository(DiscountCode)
    private readonly discountCodeRepo: Repository<DiscountCode>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async assignCodeToUser(userId: number, codeId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const code = await this.discountCodeRepo.findOne({ where: { id: codeId } });
    if (!code) throw new NotFoundException('Discount code not found');

    const userCode = this.userDiscountCodeRepo.create({
      user,
      discountCode: code,
      is_used: false,
    });

    return await this.userDiscountCodeRepo.save(userCode);
  }

  async getUserCodes(userId: number) {
    return await this.userDiscountCodeRepo.find({
      where: { user: { id: userId } },
      relations: ['discountCode'],
    });
  }
  async markCodeAsUsed(userId: number, codeId: number) {
    const userCode = await this.userDiscountCodeRepo.findOne({
      where: { user: { id: userId }, discountCode: { id: codeId } },
      relations: ['discountCode', 'user'],
    });
    if (!userCode) throw new NotFoundException('User discount code not found');

    if (userCode.is_used) {
      throw new Error('Mã giảm giá đã được sử dụng trước đó');
    }

    // Kiểm tra usage_limit
    if (userCode.discountCode.usage_limit <= 0) {
      throw new Error('Mã giảm giá đã hết lượt sử dụng');
    }

    // Giảm usage_limit
    userCode.discountCode.usage_limit -= 1;
    await this.discountCodeRepo.save(userCode.discountCode);

    // Đánh dấu đã dùng
    userCode.is_used = true;
    userCode.used_at = new Date();

    return await this.userDiscountCodeRepo.save(userCode);
  }

}
