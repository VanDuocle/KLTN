import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../entities/users.enity';
import { OrderItem } from './order_items.enity';
import { Payment } from './payment.entity';
import { PurchasedItem } from './purchased-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  code: string;

  @Column({ type: 'varchar', length: 50 })
  status: string;

  @Column()
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];
  @OneToMany(() => OrderItem, (item) => item.order)
  order_items: OrderItem[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];

  @OneToMany(() => PurchasedItem, (item) => item.order, { cascade: true })
  purchased_items: PurchasedItem[];
}