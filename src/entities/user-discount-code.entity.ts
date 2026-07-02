import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { DiscountCode } from './discount-code.entity';
import { User } from '../entities/users.enity';

@Entity('user_discount_codes')
export class UserDiscountCode {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.userDiscountCodes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => DiscountCode, (code) => code.userDiscountCodes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'discount_code_id' })
  discountCode: DiscountCode;

  @Column({ default: false })
  is_used: boolean;

  @CreateDateColumn()
  assigned_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  used_at: Date;
}
