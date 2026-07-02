import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  BeforeInsert,
  BeforeUpdate,
  OneToOne,
  OneToMany,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Cart } from '../entities/cart.enity';
import { ProductReview } from './product-review.entity';
import { UserDiscountCode } from './user-discount-code.entity';
import { Message } from '../entities/messages.entity';

@Entity('users')
export class User {
  [x: string]: any;

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: 'user' })
  role: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  thumbnail: string;

   @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  gender: string;

  @Column({ name: 'birthdate' })
  birthDate: Date;


  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  district: string;

  @Column({ nullable: true })
  address: string;


  @OneToOne(() => Cart, (cart) => cart.user)
  cart: Cart;
  
  @OneToMany(() => ProductReview, (review) => review.user)
  reviews: ProductReview[];

  @OneToMany(() => UserDiscountCode, (udc) => udc.user)
  userDiscountCodes: UserDiscountCode[]; 

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Message, (message) => message.receiver)
  receivedMessages: Message[];
  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password && !this.password.startsWith('$2b$')) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  async checkPassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }
}
