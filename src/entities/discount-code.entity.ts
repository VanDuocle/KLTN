import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { UserDiscountCode } from '../entities/user-discount-code.entity';
import { User } from '../entities/users.enity';

@Entity('discount_codes')
export class DiscountCode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 10 })
  discount_type: string; // percent hoặc fixed

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  discount_value: number;

  @Column({ type: 'timestamp' })
  start_date: Date;

  @Column({ type: 'timestamp' })
  end_date: Date;

  @Column({ default: 1 })
  usage_limit: number; // số lần được dùng tối đa

  @Column({ nullable: true })
  created_by: number; // admin_id

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => UserDiscountCode, (udc) => udc.discountCode)
  userDiscountCodes: UserDiscountCode[];
}
