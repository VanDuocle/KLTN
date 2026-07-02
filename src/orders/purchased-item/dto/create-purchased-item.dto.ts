export class CreatePurchasedItemDto {
  order_id: number;
  user_id: number;
  product_name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  total_price: number;
  thumbnail?: string | null;
}
