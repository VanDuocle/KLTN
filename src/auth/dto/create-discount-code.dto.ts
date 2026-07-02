export class CreateDiscountCodeDto {
  code: string;
  description?: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  start_date: string; // hoặc Date nếu FE gửi dạng Date ISO
  end_date: string;
  usage_limit: number;
}
