import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DiscountCode } from '../entities/discount-code.entity';
import { UserDiscountCode } from '../entities/user-discount-code.entity';
import { User } from '../entities/users.enity';
import { CreateDiscountCodeDto } from '../auth/dto/create-discount-code.dto';

@Injectable()
export class DiscountCodesService {
  constructor(
    @InjectRepository(DiscountCode)
    private readonly discountCodeRepository: Repository<DiscountCode>,

    @InjectRepository(UserDiscountCode)
    private readonly userDiscountCodeRepository: Repository<UserDiscountCode>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createCode(dto: CreateDiscountCodeDto, adminId: number) {
    if (!dto.code || !dto.start_date || !dto.end_date || !dto.discount_value) {
      throw new BadRequestException('Thiếu dữ liệu tạo mã giảm giá');
  }

    const newCode = this.discountCodeRepository.create({
      code: dto.code,
      description: dto.description || '',
      discount_type: dto.discount_type,
      discount_value: dto.discount_value, // nếu entity dùng discount_value
      start_date: dto.start_date,
      end_date: dto.end_date,
      usage_limit: dto.usage_limit || 1,
      created_by: adminId,
      created_at: new Date(),
    });

    return await this.discountCodeRepository.save(newCode);
}


  async assignToUser(codeId: number, userId: number) {
    const code = await this.discountCodeRepository.findOne({
      where: { id: codeId },
    });
    if (!code) throw new NotFoundException('Discount code not found');

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const assignedCount = await this.userDiscountCodeRepository.count({
      where: { discountCode: { id: codeId } },
    });

    if (assignedCount >= code.usage_limit) {
      throw new BadRequestException('Usage limit reached');
    }

    const userCode = this.userDiscountCodeRepository.create({
      user,
      discountCode: code,
    });
    return await this.userDiscountCodeRepository.save(userCode);
  }

  async getUserCodes(userId: number) {
    return await this.userDiscountCodeRepository.find({
      where: { user: { id: userId } },
      relations: ['discountCode'],
    });
  }

  async useCode(userId: number, codeStr: string) {
    const userCode = await this.userDiscountCodeRepository.findOne({
      where: {
        user: { id: userId },
        discountCode: { code: codeStr },
        is_used: false,
      },
      relations: ['discountCode'],
    });

    if (!userCode) {
      throw new NotFoundException('Code not found or already used');
    }

    const now = new Date();
    if (
      now < userCode.discountCode.start_date ||
      now > userCode.discountCode.end_date
    ) {
      throw new BadRequestException('Code expired or not active yet');
    }

    // Kiểm tra usage_limit
    if (userCode.discountCode.usage_limit <= 0) {
      throw new BadRequestException('Code usage limit reached');
    }

    // Giảm usage_limit
    userCode.discountCode.usage_limit -= 1;
    await this.discountCodeRepository.save(userCode.discountCode);

    // Đánh dấu đã dùng
    userCode.is_used = true;
    userCode.used_at = now;
    await this.userDiscountCodeRepository.save(userCode);

    return { message: 'Code applied', discount: userCode.discountCode };
  }

  async getAllCodes() {
    return await this.discountCodeRepository.find();
}
  async deleteCode(id: number) {
    const discount = await this.discountCodeRepository.findOne({ where: { id } });
    if (!discount) {
      throw new NotFoundException('Mã giảm giá không tồn tại');
    }
    return await this.discountCodeRepository.delete(id);
  }
  async updateCode(id: number, dto: CreateDiscountCodeDto) {
    const discount = await this.discountCodeRepository.findOne({
      where: { id },
    });
    if (!discount) throw new NotFoundException('Mã giảm giá không tồn tại');

    discount.code = dto.code;
    discount.description = dto.description || '';
    discount.discount_type = dto.discount_type;
    discount.discount_value = dto.discount_value;
    // discount.start_date = dto.start_date;
    // discount.end_date = dto.end_date;
    discount.usage_limit = dto.usage_limit;

    return await this.discountCodeRepository.save(discount);
  }

}
