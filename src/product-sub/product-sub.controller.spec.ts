import { Test, TestingModule } from '@nestjs/testing';
import { ProductSubController } from './product-sub.controller';

describe('ProductSubController', () => {
  let controller: ProductSubController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductSubController],
    }).compile();

    controller = module.get<ProductSubController>(ProductSubController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
