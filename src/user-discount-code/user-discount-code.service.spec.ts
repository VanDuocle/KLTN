import { Test, TestingModule } from '@nestjs/testing';
import { UserDiscountCodeService } from './user-discount-code.service';

describe('UserDiscountCodeService', () => {
  let service: UserDiscountCodeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserDiscountCodeService],
    }).compile();

    service = module.get<UserDiscountCodeService>(UserDiscountCodeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
