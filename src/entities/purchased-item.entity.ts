import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './orders.enity';
import { User } from './users.enity';
import { Payment } from './payment.entity';
import { Product } from './product.enity';

@Entity('purchased_items')
export class PurchasedItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  order_id: number;

  @Column()
  user_id: number;

  @Column({ length: 255 })
  product_name: string;

  @Column('numeric', { precision: 10, scale: 2 })
  price: number;

  @Column()
  quantity: number;

  @Column({ length: 50, nullable: true })
  size: string;

  @Column({ length: 50, nullable: true })
  color: string;

  @Column('numeric', { precision: 10, scale: 2 })
  total_price: number;

  @Column({ type: 'text', nullable: true })
  thumbnail: string | null;

  @Column()
  product_id: number;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Payment, (payment) => payment.purchasedItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'payment_id' })
  payment: Payment;

  @ManyToOne(() => Order, (order) => order.purchased_items)
  @JoinColumn({ name: 'order_id' })
  order: Order;
  @ManyToOne(() => Product, (product) => product.purchased_items, {
    eager: true,
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
