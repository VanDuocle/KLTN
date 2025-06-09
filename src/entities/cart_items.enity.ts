import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Cart } from '../entities/cart.enity';

@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Cart, (cart) => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id' })
  cart: Cart;

  @Column()
  product_id: number;

  @Column()
  name: string;

  @Column('numeric', { precision: 10, scale: 2 })
  price: number;

  @Column()
  thumbnail: string;

  @Column()
  size: string;

  @Column()
  quantity: number;
}
