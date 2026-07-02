import { Test, TestingModule } from '@nestjs/testing';
import { ProductSubService } from './product-sub.service';

describe('ProductSubService', () => {
  let service: ProductSubService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductSubService],
    }).compile();

    service = module.get<ProductSubService>(ProductSubService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
