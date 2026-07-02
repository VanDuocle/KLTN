import { Test, TestingModule } from '@nestjs/testing';
import { UserDiscountCodeController } from './user-discount-code.controller';

describe('UserDiscountCodeController', () => {
  let controller: UserDiscountCodeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserDiscountCodeController],
    }).compile();

    controller = module.get<UserDiscountCodeController>(UserDiscountCodeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
